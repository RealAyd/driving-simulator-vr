// node clear.mjs <spec.json>  : the planned way checked for touching fixed things and leaving the carriageway (the car's box on the line).
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const route={id:'c',scene:spec.scene,start:spec.start,through:spec.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,keepClear,obstacles}=await E.loadScene(route);
let path=E.decisionPath(place,route,keepClear);if(!path){console.log('CANNOT PLAN');process.exit(1)}
// (The spec's shifts, as the route has them.)
if(spec.shifts?.length){const c0=cumOf(path),{shifted}=await E.L('/src/decision/plan.ts');path=shifted(path,spec.shifts.map(h=>({from:at(path,c0,h.fromS),to:at(path,c0,h.toS),left:h.left})))}
const cum=cumOf(path);const seen=new Set();let off=0,offAt=[];
for(let s=0;s<cum.at(-1);s+=.5){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz);
  const hit=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:h},.9,2.15);
  if(hit&&!hit.startsWith('edge-barrier')&&!seen.has(hit)){seen.add(hit);console.log(`HIT ${hit} at s=${Math.round(s)} (${q.x.toFixed(1)}, ${q.z.toFixed(1)})`)}
  if(surfaceAt(place,q.x,q.z)?.kind!=='carriageway'){off++;if(!offAt.length||s-offAt.at(-1)[0]>10)offAt.push([s,`${Math.round(s)} (${q.x.toFixed(1)}, ${q.z.toFixed(1)}) ${surfaceAt(place,q.x,q.z)?.kind}`])}}
// closest fixed thing with a wider box (0.25 m margin)
const near=new Set();for(let s=0;s<cum.at(-1);s+=.5){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz);const hit=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:h},1.15,2.4);if(hit&&!hit.startsWith('edge-barrier')&&!seen.has(hit)&&!near.has(hit)){near.add(hit);console.log(`near (<0.25 m) ${hit} at s=${Math.round(s)} (${q.x.toFixed(1)}, ${q.z.toFixed(1)})`)}}
console.log(`length ${Math.round(cum.at(-1))}; start on path (${path[0].x.toFixed(1)}, ${path[0].z.toFixed(1)}) hdg ${Math.round((Math.atan2(path[3].x-path[0].x,-(path[3].z-path[0].z))*180/Math.PI+360)%360)}; off carriageway ${off} samples: ${offAt.map(x=>x[1]).join('; ')}`);
// Where a wheel (0.8 m out, 1.3 m fore and aft) leaves the carriageway: which side, over which metres.
{const runs=[];for(let s=0;s<cum.at(-1);s+=.5){const q=at(path,cum,s);for(const [side,o] of [['left',.8],['right',-.8]]){const bad=[1.3,-1.3].some(l=>surfaceAt(place,q.x+q.dx*l+q.dz*o,q.z+q.dz*l-q.dx*o)?.kind!=='carriageway');if(!bad)continue;
  const last=runs.find(r=>r.side===side&&s-r.to<3);if(last)last.to=s;else runs.push({side,from:s,to:s})}}
 console.log('wheels off:',runs.filter(r=>r.to>r.from).map(r=>`${r.side} ${r.from}-${r.to}`).join('; ')||'none')}
await E.vite.close();process.exit(0);
