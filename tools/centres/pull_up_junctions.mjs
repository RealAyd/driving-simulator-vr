// Lists the pull-ups that pass a side road on the left on the way to the stop (from the decision to 12 m beyond
// where the car stops): only there is "Stop past the junction" or "Stop at the junction" a real choice. Writes
// src/decision/pullUpJunctions.ts; run again after adding or moving a pull-up.
//
//   node tools/centres/pull_up_junctions.mjs [--only <route ids>]
//
// --only: says of those routes' pull-ups whether they pass one, and whether the choice is asked; writes nothing.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';

const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true},appType:'custom',logLevel:'error'});
const only=process.argv.includes('--only')?process.argv[process.argv.indexOf('--only')+1].split(','):null;
const DECISION_ROUTES=(await vite.ssrLoadModule('/src/decision/routes/index.ts')).asAuthored().filter(r=>!only||only.includes(r.id));
const {parseLocation}=await vite.ssrLoadModule('/src/contracts/index.ts');
const {PLACE_ACTIONS}=await vite.ssrLoadModule('/src/decision/pullUpJunctions.ts');
const segD=(p,a,b)=>{const ex=b.x-a.x,ez=b.z-a.z,l=ex*ex+ez*ez||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*ex+(p.z-a.z)*ez)/l));return Math.hypot(a.x+ex*t-p.x,a.z+ez*t-p.z)};
const scenes=new Map(),found=[];
let asked=0;
for(const r of DECISION_ROUTES){
  let loc=scenes.get(r.scene);
  if(!loc){loc=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${r.scene}.json.gz`)).toString()).location);scenes.set(r.scene,loc)}
  for(const c of r.challenges){
    // (Its stages as authored: the rule this list feeds has not taken the choice out yet.)
    const choice=c.stages.find(s=>s.buttons.some(b=>PLACE_ACTIONS.includes(b))),st=choice??(only&&c.stages.some(s=>s.id==='stopped')?c.stages[0]:undefined);
    if(!st||!c.place[st.id])continue;
    asked++;
    const stop=c.endAt,from=c.place[st.id].pause.at,dx=stop.x-from.x,dz=stop.z-from.z,L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L;
    // A side road: a road's end on another road of another name, leaving on the left of the car's way.
    const left=loc.roads.some(rd=>[[rd.centreline[0],rd.centreline[1]],[rd.centreline.at(-1),rd.centreline.at(-2)]].some(([e,n])=>{
      const ax=e.x-from.x,az=e.z-from.z,along=ax*fx+az*fz,across=ax*-fz+az*fx;
      if(!n||along<-5||along>L+12||Math.abs(across)>25)return false;
      if(!loc.roads.some(o=>o!==rd&&o.name!==rd.name&&o.centreline.some((q,i)=>i>0&&segD(e,o.centreline[i-1],q)<3)))return false;
      // (Not the car's own road going on, where the map splits it at a junction across the way: it runs along the way.)
      const nx=n.x-e.x,nz=n.z-e.z,nl=Math.hypot(nx,nz)||1;
      if(Math.abs((nx*fx+nz*fz)/nl)>.85)return false;
      return nx*-fz+nz*fx<0;
    }));
    if(only)console.log(`${r.id}/${c.id}\t${left?'passes a junction':'no junction'}\t${choice?'choice asked':'no choice'}`);
    if(left)found.push(`${r.id}/${c.id}`);
  }
}
found.sort();
if(only){await vite.close();process.exit(0)}
fs.writeFileSync('src/decision/pullUpJunctions.ts',`/** The choices of where to stop that name a junction. */
export const PLACE_ACTIONS:readonly string[]=['stop-at-junction','stop-past-junction'];

/** Pull-ups that pass a side road on the left on the way to the stop (route/challenge): only there is the choice of
 * stopping past it or at it asked. Written by tools/centres/pull_up_junctions.mjs. */
export const PULL_UP_JUNCTIONS:ReadonlySet<string>=new Set([
${found.map(f=>`  '${f}'`).join(',\n')}
]);
`);
console.log(`${found.length} of ${asked} pull-ups pass a junction on the left`);
await vite.close();process.exit(0);
