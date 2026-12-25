// Lists the roundabouts and mini-roundabouts gone straight over by the FIRST way out (nothing leaves on the left before
// it): there a left signal on the approach misleads nobody, so it is no fault (src/decision/ownerRules.ts). Writes
// src/decision/firstExits.ts; run again after adding or moving a roundabout.
//
//   node tools/centres/first_exits.mjs [--show] [--only <route ids>]
//
// --only: shows those routes' alone, with FIRST where nothing leaves on the left before the car's way out; writes nothing.
import fs from 'node:fs';
import {engine,cumOf,project,dist} from './draft/lib.mjs';
const E=await engine();
const only=process.argv.includes('--only')?process.argv[process.argv.indexOf('--only')+1].split(','):null,routes=(await E.L('/src/decision/routes/index.ts')).asAuthored().filter(r=>!only||only.includes(r.id)),{joinsJunction}=await E.L('/src/world/miniRoundabout.ts'),{ringLanes}=await E.L('/src/world/roundaboutLanes.ts');
const {isLeftFault}=await E.L('/src/decision/ownerRules.ts');
const SHOW=process.argv.includes('--show')||!!only,found=[],odd=[];
let asked=0;
/** A set written as data has the marking for a first way out already. */
const marked=q=>q.id==='signal-left'&&q.fault.level==='feedback';
const turn=d=>((d%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
for(const r of routes){
  // (The words name a later exit: there is one before it.)
  const ask=r.challenges.filter(c=>!c.turn&&/roundabout/i.test(c.instruction)&&!/\b(second|third|fourth|fifth|sixth) exit/i.test(c.instruction)&&c.stages.some(s=>s.rules.some(q=>isLeftFault(q)||marked(q))));
  if(!ask.length)continue;
  const place=E.loadRoads(r),view=E.drivingView(place),path=E.decisionPath(place,r,[]);
  if(!path){odd.push(`${r.id}: no way planned`);continue}
  const cum=cumOf(path);let from=0;
  for(const c of r.challenges){
    const s0=project(path,cum,c.instructAt,from,from+1700)?.s??from;from=s0;
    if(!ask.includes(c))continue;
    asked++;
    // (From where the car stops for it, not from the words: said early, they can come before another roundabout.)
    const line=Math.max(...c.stages.map(st=>project(path,cum,c.place[st.id].pause.at,s0,s0+900)?.s??s0))-3,end=project(path,cum,c.endAt,line,line+600)?.s??line+200;
    // The junction gone through: the first the way comes into from there.
    let j=null,i0=0;
    for(let i=1;i<path.length&&!j&&cum[i]<end+20;i++)if(cum[i]>line){j=view.junctions.find(q=>dist(path[i],q.position)<q.radius+1.5);i0=i}
    if(!j){odd.push(`${r.id}/${c.id}: no roundabout on the way`);continue}
    let i1=i0;while(i1<path.length-1&&dist(path[i1],j.position)<j.radius+1.5)i1++;
    const ang=p=>Math.atan2(p.x-j.position.x,-(p.z-j.position.z));// (0 north, clockwise)
    const inAt=ang(path[Math.max(0,i0-2)]),out=turn(ang(path[Math.min(path.length-1,i1+2)])-inAt);
    // Each way out: a road joined to it that can be driven away from it, by how far round it is from the way in.
    const ways=view.roads.flatMap(q=>{
      const l=q.centreline,ends=[[l[0],l[1]],...(q.oneway?[]:[[l.at(-1),l.at(-2)]])];
      return ends.filter(([e])=>joinsJunction(j,e)).map(([e,n])=>({name:q.name??q.id,at:turn(ang(dist(e,j.position)>2?e:n)-inAt)}));
    }).filter(w=>w.at>.35&&w.at<2*Math.PI-.35).sort((a,b)=>a.at-b.at);
    // (The car's own way out: the road joined nearest to where it leaves.)
    const own=ways.reduce((b,w)=>!b||Math.abs(w.at-out)<Math.abs(b.at-out)?w:b,null),before=own?ways.filter(w=>w.at<own.at-.1):[];
    if(!before.length)found.push(`${r.id}/${c.id}`);
    if(SHOW)console.log(`${r.id}/${c.id}\t${before.length?'':'FIRST'}\t${c.stages.some(s=>s.rules.some(marked))?'marked first':''}\tout ${Math.round(out*57.3)}\t${ringLanes(j)?'ring':'mini'}\t${ways.map(w=>`${w.name}@${Math.round(w.at*57.3)}`).join(', ')}\t${c.instruction}`);
  }
}
found.sort();
if(!SHOW)fs.writeFileSync('src/decision/firstExits.ts',`/** Roundabouts gone straight over by the first way out (route/challenge): nothing leaves on the left before it. Written by
 * tools/centres/first_exits.mjs. */
export const FIRST_EXITS:ReadonlySet<string>=new Set([
${found.map(f=>`  '${f}'`).join(',\n')}
]);
`);
console.log(`${found.length} of ${asked} roundabouts gone straight over are left by the first way out`);
for(const o of odd)console.log('?',o);
await E.vite.close();process.exit(0);
