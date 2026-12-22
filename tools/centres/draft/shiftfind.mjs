// node shiftfind.mjs <plan.json> <fromS> <toS> [tries=1500] [seed=7]  : a random search for one to four small shifts that keep the car's box off fixed things and its wheels on the carriageway over one stretch. The spec's own shifts are left out.
import fs from 'node:fs';
import {engine,cumOf,at} from './lib.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),A=+process.argv[3],B=+process.argv[4],N=+(process.argv[5]??1500);
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');const {shifted}=await E.L('/src/decision/plan.ts');
const route={id:'c',scene:spec.scene,start:spec.start,through:spec.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,keepClear,obstacles}=await E.loadScene(route);
const whole=E.decisionPath(place,route,keepClear),cw=cumOf(whole),i0=cw.findIndex(s=>s>=A-60),i1=cw.findIndex(s=>s>=B+60);
const base=whole.slice(i0,i1<0?undefined:i1+1),off=cw[i0],c0=cumOf(base),pt=s=>{const q=at(base,c0,s-off);return {x:q.x,z:q.z}};
function cost(sh){const path=shifted(base,sh.map(h=>({from:pt(h.fromS),to:pt(h.toS),left:h.left}))),cum=cumOf(path);let hit=0,near=0,wheel=0;
  for(let s=A-20-off;s<B+20-off;s+=.5){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz),p={position:{x:q.x,y:0,z:q.z},heading:h};
    const a=obstacles.firstCollision(p,.9,2.15),b=a?null:obstacles.firstCollision(p,1.1,2.35);if(a&&!a.startsWith('edge-'))hit++;else if(b&&!b.startsWith('edge-'))near++;
    for(const [f,r] of [[1.3,.8],[1.3,-.8],[-1.3,.8],[-1.3,-.8]])if(surfaceAt(place,q.x+q.dx*f-q.dz*r,q.z+q.dz*f+q.dx*r)?.kind!=='carriageway')wheel++}
  return {hit,near,wheel,c:hit*20+near*2+wheel*3+sh.reduce((t,h)=>t+Math.abs(h.left),0)}}
let seed=+(process.argv[6]??7);const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
let best={sh:[],...cost([])};console.log('as planned',JSON.stringify(best));
for(let n=0;n<N;n++){
  const local=n>N/3&&rnd()<.8&&best.sh.length;
  const sh=local?best.sh.map(h=>({fromS:Math.round(h.fromS+(rnd()-.5)*8),toS:Math.round(h.toS+(rnd()-.5)*8),left:Math.round((h.left+(rnd()-.5)*.5)*100)/100})).map(h=>h.toS<h.fromS?{...h,toS:h.fromS}:h)
    :Array.from({length:1+Math.floor(rnd()*4)},()=>{const a=Math.round(A-15+rnd()*(B-A+30));return {fromS:a,toS:Math.round(a+rnd()*15),left:Math.round((rnd()*2.4-1.2)*100)/100}});
  const r=cost(sh);if(r.c<best.c){best={sh,...r}}}
console.log('best',JSON.stringify(best));
await E.vite.close();process.exit(0);
