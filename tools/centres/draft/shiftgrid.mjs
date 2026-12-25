// node shiftgrid.mjs <plan.json> <from s> <to s> : which single shift between two places keeps the car's middle on the road and its box off fixed things. Prints the best.
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const [f,A,B]=process.argv.slice(2);const plan=JSON.parse(fs.readFileSync(f,'utf8'));const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');const {shifted}=await E.L('/src/decision/shifts.ts');
const b={id:'c',scene:plan.scene,start:plan.start,through:plan.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};const {place,keepClear,obstacles}=await E.loadScene(b);const p0=E.decisionPath(place,b,keepClear),c0=cumOf(p0);const pt=s=>{const q=at(p0,c0,s);return {x:q.x,z:q.z}};
const res=[];for(let a=+A-12;a<=+B;a+=3)for(let e=a+1;e<=+B+12;e+=3)for(const v of (process.argv[5]?process.argv[5].split(",").map(Number):[-1.2,-.9,-.7,-.5,-.3,.3,.5,.7,.9,1.2,1.5])){const p=shifted(p0,[{from:pt(a),to:pt(e),left:v}]),c=cumOf(p);let off=0,hit=0,room=9;
  for(let s=+A-25;s<+B+25;s+=.5){const q=at(p,c,s);for(const o of [-.9,-.6,-.3,0,.3])if(surfaceAt(place,q.x-q.dz*o,q.z+q.dx*o)?.kind!=='carriageway'){off+=o===0?20:1;}
    for(const w of [.9,1,1.1,1.2]){const h=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:Math.atan2(q.dx,-q.dz)},w,2.15+(w-.9));if(h&&!h.startsWith('edge')&&!h.startsWith('kerb')){hit+=w<.95?40:w<1.05?6:1;break}}}
  res.push([off+hit,off,hit,a,e,v])}
res.sort((x,y)=>x[0]-y[0]);console.log('score off hit from to left');for(const r of res.slice(0,6))console.log(r.join(' '));await E.vite.close();process.exit(0);
