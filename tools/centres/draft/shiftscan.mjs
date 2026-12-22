// node shiftscan.mjs <plan.json> <fromS> <toS> [lefts, comma separated]  : for one stretch, which sideways shifts keep the car's box off fixed things and on the carriageway.
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),A=+process.argv[3],B=+process.argv[4],lefts=(process.argv[5]??'-1,-.7,-.4,0,.4,.6,.8,1,1.2,1.5').split(',').map(Number);
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const route={id:'c',scene:spec.scene,start:spec.start,through:spec.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,keepClear,obstacles}=await E.loadScene(route);
const base=E.decisionPath(place,route,keepClear),c0=cumOf(base),pt=s=>{const q=at(base,c0,s);return {x:q.x,z:q.z}};
const all=(spec.shifts??[]).map(h=>({from:pt(h.fromS),to:pt(h.toS),left:h.left}));
for(const left of lefts){
  const path=E.decisionPath(place,{...route,shifts:[...all,{from:pt(A),to:pt(B),left}]},keepClear),cum=cumOf(path);const out=new Set();
  for(let s=A-25;s<B+25;s+=.25){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz),p={position:{x:q.x,y:0,z:q.z},heading:h};
    const hit=obstacles.firstCollision(p,.9,2.15),near=obstacles.firstCollision(p,1.15,2.4);
    if(hit&&!hit.startsWith('edge-barrier'))out.add('HIT '+hit);else if(near&&!near.startsWith('edge-barrier'))out.add('near '+near);
    // the four wheels (as the drive checks the pavement)
    for(const [f,r] of [[1.3,.8],[1.3,-.8],[-1.3,.8],[-1.3,-.8]]){const x=q.x+q.dx*f-q.dz*r,z=q.z+q.dz*f+q.dx*r;const k=surfaceAt(place,x,z)?.kind;if(k!=='carriageway')out.add(`wheel on ${k} at ${Math.round(s)}`)}}
  console.log(left,out.size?[...out].join('; '):'clear')}
await E.vite.close();process.exit(0);
