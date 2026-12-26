// How a route's people go over the road, as the learner sees them: those who begin or end in the road, come back to the side they left,
// or go over it aslant (more than SLANT degrees from straight across, or in the road SPARE metres longer than it is wide).
//
//   node tools/centres/crossing_way.mjs <route ids|all> [--part 1/3]
import {engine,cumOf,at,r1} from './draft/lib.mjs';
const arg=n=>{const i=process.argv.indexOf(n);return i<0?null:process.argv[i+1]},[part,of]=(arg('--part')??'1/1').split('/').map(Number);
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==arg('--part'));
if(!ids.length){console.log('node tools/centres/crossing_way.mjs <route ids|all> [--part 1/3]');process.exit(1)}
const SLANT=35,SPARE=3;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{withStepsOff}=await E.L('/src/decision/onFootAt.ts');
let people=0,found=0;
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  if(!written.actors.some(a=>a.kind==='pedestrian'))continue;
  const place=E.loadRoads(written),r=withStepsOff(place,written);
  for(const a of r.actors.filter(a=>a.kind==='pedestrian')){
    people++;
    const cum=cumOf(a.path),L=cum.at(-1),on=[];
    for(let s=0;s<=L;s+=.1){const p=at(a.path,cum,s),f=G.surfaceAt(place,p.x,p.z);if(f?.kind==='carriageway')on.push({s,p,road:place.roads.find(q=>q.id===f.roadId)})}
    const say=[];
    if(!on.length)say.push('comes to no road');
    else{
      const first=on[0],last=on.at(-1);
      if(first.s<.05)say.push('begins in the road');
      if(last.s>L-.15)say.push('ends in the road');
      // (The road most of the way is on: at a mouth the ground is two roads'.)
      const count=new Map();for(const o of on)count.set(o.road,(count.get(o.road)??0)+1);
      const road=[...count].sort((p,q)=>q[1]-p[1])[0][0],A=G.sampleRoad(road,first.p.x,first.p.z),B=G.sampleRoad(road,last.p.x,last.p.z);
      const dx=last.p.x-first.p.x,dz=last.p.z-first.p.z,l=Math.hypot(dx,dz)||1,off=Math.asin(Math.min(1,Math.abs(dx*A.direction.x+dz*A.direction.z)/l))*180/Math.PI,wide=2*G.roadHalfWidth(road);
      if(last.s-first.s>1&&Math.sign(A.lateral)===Math.sign(B.lateral)&&last.s<=L-.15)say.push('comes back to the side they left');
      else if(l>2&&off>SLANT)say.push(`${off.toFixed(0)} degrees from straight across`);
      if(on.length*.1>wide+SPARE&&off<=SLANT)say.push(`${(on.length*.1).toFixed(0)} m in a road ${wide.toFixed(0)} m wide`);
    }
    if(!say.length)continue;
    found++;const c=r.challenges.find(c=>Object.values(c.place).some(p=>p.when?.actor===a.id))??r.challenges.find(c=>c.starts.some(s=>s.actor===a.id));
    console.log(r.id,c?.id,a.id,say.join(', '),`(${r1((on[0]?.p??a.path[0]).x)}, ${r1((on[0]?.p??a.path[0]).z)})`,'|',c?.title);
  }
}
console.log(`${people} people, ${found} found`);
await E.vite.close();process.exit(0);
