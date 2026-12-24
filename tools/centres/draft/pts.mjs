// node pts.mjs <plan.json> <s,s,...> ["Road A,Road B"] [x,z,r] : the point and heading at each distance along the way; named roads' centrelines; every road with an end within r of x,z (bearing out from it)
import fs from 'node:fs';import {engine,cumOf,at,hdg,r1} from './lib.mjs';
const [f,ss,names,near]=process.argv.slice(2),sp=JSON.parse(fs.readFileSync(f)),E=await engine();
const {place,keepClear}=await E.loadScene({id:'x',scene:sp.scene,start:sp.start,through:[],actors:[],challenges:[]});
const p=E.decisionPath(place,{id:'x',scene:sp.scene,start:sp.start,through:sp.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]},keepClear),c=cumOf(p);
for(const s of ss.split(',').filter(Boolean)){const q=at(p,c,+s);console.log(s,`[${r1(q.x)},${r1(q.z)},${Math.round(hdg(q.dx,q.dz))}]`)}
const show=r=>`${r.name??r.id}${r.oneway?' 1w':''} ${r.lanes.count}x${r.lanes.width} `+r.centreline.filter((_,i,a)=>i%Math.ceil(a.length/6)===0||i===a.length-1).map(q=>`(${Math.round(q.x)},${Math.round(q.z)})`).join('');
if(names)for(const r of place.roads)if(names.toLowerCase().split(',').includes((r.name??r.id).toLowerCase()))console.log(show(r));
if(near){const [x,z,R]=near.split(',').map(Number);for(const r of place.roads){const cl=r.centreline;for(const [e,n,io] of [[cl[0],cl[Math.min(2,cl.length-1)],'out'],[cl.at(-1),cl.at(-Math.min(3,cl.length)),'in']])if(Math.hypot(e.x-x,e.z-z)<R)console.log(`bearing ${Math.round(hdg(n.x-x,n.z-z))} ${r.oneway?io:'both'}  ${show(r)}`)}}
await E.vite.close();process.exit(0);
