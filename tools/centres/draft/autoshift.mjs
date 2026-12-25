// node autoshift.mjs <plan.json> : where the planned line leaves the carriageway (the drive test counts the car's middle), the smallest
// sideways shift that keeps it on and clear of fixed things. Writes the shifts into the plan.
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const f=process.argv[2],plan=JSON.parse(fs.readFileSync(f,'utf8'));if(plan.handShifts){console.log('shifts set by hand');process.exit(0)}
const E=await engine();const {shifted}=await E.L('/src/decision/shifts.ts');const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const base={id:'c',scene:plan.scene,start:plan.start,through:plan.through.map(([x,z])=>({x,z})),actors:[],challenges:[]};
const {place,keepClear,obstacles}=await E.loadScene({...base,shifts:[]});
const p0=E.decisionPath(place,{...base,shifts:[]},keepClear),c0=cumOf(p0);const pt=s=>{const q=at(p0,c0,s);return {x:q.x,z:q.z}};
const look=(shifts,a=0,b=1e9)=>{const p=shifted(p0,shifts.map(h=>({from:pt(h.fromS),to:pt(h.toS),left:h.left})));const c=cumOf(p),off=[],hit=new Set(),near=new Set();
  for(let s=Math.max(0,a);s<Math.min(b,c.at(-1));s+=.5){const q=at(p,c,s),u=at(p,c,s-8),v=at(p,c,s+8);
    // (On a sharp corner the car runs up to a metre inside or outside its line.)
    const m=u.dx*v.dx+u.dz*v.dz<.8?1.35:.45;if(surfaceAt(place,q.x,q.z)?.kind!=='carriageway'||[-m,.45].some(o=>surfaceAt(place,q.x-q.dz*o,q.z+q.dx*o)?.kind!=='carriageway'))off.push(s);const h=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:Math.atan2(q.dx,-q.dz)},.9,2.15);if(h&&!h.startsWith('edge-barrier')&&!h.startsWith('kerb-car'))hit.add(`${h}@${Math.round(s)}`);const n=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:Math.atan2(q.dx,-q.dz)},1.15,2.4);if(n&&!n.startsWith('edge-barrier')&&!n.startsWith('kerb-car'))near.add(`${n}@${Math.round(s)}`)}return {off,hit:[...hit],near:[...near]}};
const first=look([]);const runs=[];for(const s of [...first.off,...first.near.map(n=>+n.split('@')[1])].sort((a,b)=>a-b)){if(runs.length&&s-runs.at(-1)[1]<20)runs.at(-1)[1]=s;else runs.push([s,s])}
console.log('off the road:',runs.map(r=>`${r[0]}-${r[1]}`).join(', ')||'nowhere','| hits:',first.hit.join(' ')||'none','| near:',first.near.join(' ')||'none');
const out=[];for(const [a,b] of runs){let best=null;for(const v of [0,.2,-.2,.35,-.35,.5,-.5,.7,-.7,.9,-.9,1.2,-1.2,1.5,-1.5]){const h={fromS:a-1,toS:b+1,left:v},r=look([...out,h],a-18,b+18);if(!r)continue;const sc=r.off.length+r.hit.length*50+r.near.length*4;if(!best||sc<best.sc)best={sc,h};if(!sc)break}
  console.log(`  ${a}-${b}: ${best.sc?'NOT cleared ('+best.sc+')':'cleared'} with ${best.h.left}`);out.push(best.h)}
if(out.length){plan.shifts=[...(plan.shifts??[]).filter(h=>!h.auto),...out.map(h=>({...h,auto:true}))];fs.writeFileSync(f,JSON.stringify(plan))}
await E.vite.close();process.exit(0);
