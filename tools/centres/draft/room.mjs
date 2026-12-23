// node room.mjs <spec.json> s0 s1 [step] : cross-section: for each lateral offset (left +) of the planned way (no shifts): '.' carriageway, '#' other, 'X' the car's box hits
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const sp=JSON.parse(fs.readFileSync(process.argv[2]));const [a,b,st=2]=process.argv.slice(3).map(Number);
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const {place,keepClear,obstacles}=await E.loadScene({id:'x',scene:sp.scene,start:sp.start,through:[],actors:[],challenges:[]});
const path=E.decisionPath(place,{id:'x',scene:sp.scene,start:sp.start,through:sp.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]},keepClear),cum=cumOf(path);
const O=[];for(let o=2.4;o>=-2.41;o-=.3)O.push(o);console.log('left offset:',O.map(o=>o.toFixed(1)).join(' '));
for(let s=a;s<=b;s+=st){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz);console.log(s,`(${q.x.toFixed(1)},${q.z.toFixed(1)})`,O.map(o=>{const x=q.x+q.dz*o,z=q.z-q.dx*o;const hit=obstacles.firstCollision({position:{x,y:0,z},heading:h},.9,2.15);return hit&&!hit.startsWith('edge')?'X':surfaceAt(place,x,z)?.kind==='carriageway'?'.':'#'}).join('   '))}
process.exit(0)
