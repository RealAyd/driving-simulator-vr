// node find.mjs <plan.json> <x> <z> : the distances along the way nearest to a point (each pass within 8 m), and the room either side there
import fs from 'node:fs';import {engine,cumOf,at,dist} from './lib.mjs';const sp=JSON.parse(fs.readFileSync(process.argv[2])),q={x:+process.argv[3],z:+process.argv[4]};
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');const {place,keepClear,obstacles}=await E.loadScene({id:'x',scene:sp.scene,start:sp.start,through:[],actors:[],challenges:[]});
const p=E.decisionPath(place,{id:'x',scene:sp.scene,start:sp.start,through:sp.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]},keepClear),c=cumOf(p);
let best=null;const out=[];for(let s=0;s<=c.at(-1);s+=1){const d=dist(at(p,c,s),q);if(d<8){if(!best||d<best.d)best={s,d}}else if(best){out.push(best);best=null}}if(best)out.push(best);
for(const b of out){console.log('s',b.s,'d',b.d.toFixed(1));for(let s=b.s-9;s<=b.s+9;s+=3){const a=at(p,c,s),h=Math.atan2(a.dx,-a.dz);console.log('  ',s,[1.8,1.5,1.2,.9,.6,.3,0,-.3,-.6,-.9,-1.2,-1.5,-1.8].map(o=>{const x=a.x+a.dz*o,z=a.z-a.dx*o,hit=obstacles.firstCollision({position:{x,y:0,z},heading:h},.9,2.15);return hit&&!hit.startsWith('edge')?'X':surfaceAt(place,x,z)?.kind==='carriageway'?'.':'#'}).join(' '))}}
await E.vite.close();process.exit(0);
