// Road users who come into being in plain view: each route driven as the app drives it, with the right answers and no other
// traffic, and where everyone a question is about, on wheels or on foot, is first shown, as seen from the learner's car then.
//   node tools/centres/appear.mjs <route ids|all> [--part=1/4] [--only=scenario,scenario] [--all] [--json=file]
// In plain view: ahead of the car (within ACROSS of straight on), nearer than FAR, and no building between (a tree or a hedge hides nobody: those are marked GREEN); not one
// there from the drive's first moment. --only: just those
// scenarios, each practised on its own (seconds, not a minute; the car comes to them from nearer). --all: everyone, not only those
// in view. Each line ends with how the question came out: how long the car stood for it (s), and how far they were from their point (m).
import fs from 'node:fs';import {engine} from './draft/lib.mjs';
const FAR=110,ACROSS=60*Math.PI/180,BESIDE=41,CELL=40;
const args=process.argv.slice(2),opt=k=>args.find(a=>a.startsWith(`--${k}=`))?.split('=')[1],ids=args.filter(a=>!a.startsWith('--')).flatMap(a=>a.split(',')),only=opt('only')?.split(','),[part,of]=(opt('part')??'1/1').split('/').map(Number);
if(!ids.length){console.log('node tools/centres/appear.mjs <route ids|all> [--part=1/4] [--only=scenario] [--all] [--json=file]');process.exit(1)}
const E=await engine(),L=E.L,{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),{withPassedTraffic}=await L('/src/decision/passing.ts'),{withStops}=await L('/src/decision/stopLines.ts'),{drive,loadScene}=await L('/tests/unit/decisionDrive.ts');
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x),meet=(a,b,p,q)=>cross(a,b,p)*cross(a,b,q)<0&&cross(p,q,a)*cross(p,q,b)<0;
/** Whether a building stands between two places. */
function walls(place){
  const cells=new Map();
  for(const b of place.buildings)b.footprint.forEach((p,i)=>{const q=b.footprint[(i+1)%b.footprint.length];for(let i=Math.floor(Math.min(p.x,q.x)/CELL);i<=Math.floor(Math.max(p.x,q.x)/CELL);i++)for(let j=Math.floor(Math.min(p.z,q.z)/CELL);j<=Math.floor(Math.max(p.z,q.z)/CELL);j++){const k=`${i},${j}`;(cells.get(k)??cells.set(k,[]).get(k)).push([p,q])}});
  return (a,b)=>{const seen=new Set(),n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/10);for(let k=0;k<=n;k++)for(const d of [-1,0,1])for(const e of [-1,0,1])seen.add(`${Math.floor((a.x+(b.x-a.x)*k/n)/CELL)+d},${Math.floor((a.z+(b.z-a.z)*k/n)/CELL)+e}`);return [...seen].some(k=>(cells.get(k)??[]).some(([p,q])=>meet(a,b,p,q)))};
}
const out=[];
for(const [i,r] of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).entries()){
  if(i%of!==part-1)continue;
  const {place,keepClear,layout}=await loadScene(r),way=E.decisionPath(place,r,keepClear),route=withPassedTraffic(withStops(place,r,way),()=>1,way),hidden=walls(place);
  // (Hedges as high as a car, and trees: what lies between, seen from above.)
  const hedges=(layout?.strips??[]).filter(s=>s.kind==='hedge'&&s.height>1.2),trees=[...layout?.trees??[],...layout?.town?.trees??[]].filter(t=>t.x!==undefined);
  const green=(a,b)=>hedges.some(h=>meet(a,b,h.a,h.b))||trees.some(t=>{const l=Math.hypot(b.x-a.x,b.z-a.z)||1,u=((t.x-a.x)*(b.x-a.x)+(t.z-a.z)*(b.z-a.z))/l;return u>1&&u<l-1&&Math.abs((t.x-a.x)*(b.z-a.z)-(t.z-a.z)*(b.x-a.x))/l<1});
  const asked=new Set(route.challenges.flatMap(c=>Object.values(c.place).map(p=>p.when?.actor))),kind=new Map(route.actors.map(a=>[a.id,a.kind??'car'])),begin=new Map(route.actors.map(a=>[a.id,a.path[0]]));
  const runs=only?route.challenges.map((c,k)=>only.includes(c.id)?k:-1).filter(k=>k>=0):[null];
  for(const run of runs){
    const first=new Map(),stands=[];let since=0,was=0;
    globalThis.__driveTrace=s=>{
      const on=new Map(s.actors.map(a=>[a.id,a]));
      for(const id of s.shown)if(!first.has(id)){const a=on.get(id)??{id,...begin.get(id),travelled:0},c=s.car,dx=a.x-c.position.x,dz=a.z-c.position.z,fx=Math.sin(c.heading),fz=-Math.cos(c.heading);first.set(id,{t:s.t,moving:on.has(id),travelled:a.travelled,x:a.x,z:a.z,car:{x:c.position.x,z:c.position.z,v:c.speed},ahead:dx*fx+dz*fz,right:-dx*fz+dz*fx,d:Math.hypot(dx,dz)})}
      since=s.car.speed<.1?since+s.t-was:0;was=s.t;stands.push([s.t,since]);
    };
    const got=await drive({},run,0,undefined,route);delete globalThis.__driveTrace;
    for(const [id,f] of first){
      if(!asked.has(id))continue;
      const clear=!hidden(f.car,f),plain=clear&&f.t>.5&&(f.d<FAR&&f.ahead>f.d*Math.cos(ACROSS)||f.d<BESIDE&&f.ahead>-3);
      const pauses=got.pauses.filter(p=>p.at.place.when?.actor===id).map(p=>{let k=stands.findIndex(q=>q[0]>=p.t);const s=stands[Math.max(0,k-1)];return {stage:`${p.at.challenge.id}/${p.at.stage.id}`,stood:+(s?.[1]??0).toFixed(1),off:p.user?+p.user.off.toFixed(1):null}});
      const o={route:r.id,actor:id,kind:kind.get(id),plain,green:plain&&green(f.car,f),moving:f.moving,d:Math.round(f.d),ahead:Math.round(f.ahead),right:Math.round(f.right),clear,travelled:Math.round(f.travelled),x:+f.x.toFixed(1),z:+f.z.toFixed(1),car:{x:+f.car.x.toFixed(1),z:+f.car.z.toFixed(1)},pauses};
      out.push(o);
      if(plain||args.includes('--all'))console.log(`${r.id} ${id} ${kind.get(id)} ${plain?`IN VIEW${o.green?' GREEN':''}`:clear?'clear':'hidden'} ${o.d} m (${o.ahead}, ${o.right}), ${f.moving?`${o.travelled} m along its way`:'standing'}; ${pauses.map(p=>`${p.stage} stood ${p.stood} off ${p.off}`).join(', ')}`);
    }
    if(!got.result?.passed)console.log(r.id,run===null?'':route.challenges[run].id,'NO PASS');
  }
}
if(opt('json'))fs.writeFileSync(opt('json'),JSON.stringify(out));
const seen=out.filter(o=>o.plain),n=k=>`${seen.filter(o=>o.kind===k).length} of ${out.filter(o=>o.kind===k).length}`;
console.log(`come into being in plain view: cars ${n('car')}, cyclists ${n('cyclist')}, on foot ${n('pedestrian')}; ${seen.filter(o=>o.green).length} of them behind a tree or hedge`);
process.exit(0);
