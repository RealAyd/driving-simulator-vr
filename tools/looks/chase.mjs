// The camera behind the car while it moves (main.ts, straight behind, not at a question): what it goes into, and what stands between
// it and the car, metre by metre along each route's way.
//   node tools/looks/chase.mjs <route ids|all> [--part 1/4] [--json file] [--turned 90] [--fixed]
// --turned: the view dragged so far round the car (degrees). --fixed: always as far behind (without src/decision/roomBehind.ts).
import fs from 'node:fs';
import {engine} from '../centres/draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),out=arg('--json'),fixed=process.argv.includes('--fixed'),yaw=+arg('--turned',0)*Math.PI/180;
const values=new Set([arg('--part'),out,arg('--turned')]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!values.has(a)).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/looks/chase.mjs <route ids|all> [--part 1/4] [--json file] [--turned 90] [--fixed]');process.exit(1)}
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{tallThings,standsBetween}=await E.L('/src/decision/framing.ts'),{RoomBehind}=await E.L('/src/decision/roomBehind.ts');
const BACK=Math.hypot(3.2,7.5),PITCH=Math.atan2(3.2,7.5),rows=[],kind=t=>t.leaves?'tree':t.low?'fence':t.thin?'post':t.small?'sign':'building';
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  const S=await E.loadScene(written),path=E.decisionPath(S.place,written,S.keepClear);if(!path)continue;
  const tall=tallThings(S.place,S.layout,S.signs),cells=new Map(),CELL=20,room=new RoomBehind(tall);
  for(const t of tall){const r=Math.hypot(t.halfWidth,t.halfDepth);for(let i=Math.floor((t.x-r)/CELL);i<=Math.floor((t.x+r)/CELL);i++)for(let j=Math.floor((t.z-r)/CELL);j<=Math.floor((t.z+r)/CELL);j++){const k=`${i},${j}`;(cells.get(k)??cells.set(k,[]).get(k)).push(t)}}
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z));
  const pose=s=>{let i=1;while(i<path.length-1&&cum[i]<s)i++;const a=path[i-1],b=path[i],l=cum[i]-cum[i-1]||1e-9,k=(s-cum[i-1])/l;return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}};
  const n={route:written.id,metres:0,nearer:0,inside:{},between:{},at:[]};
  for(let s=2;s<cum.at(-1);s++){
    // (Heading: from the back axle's place to the front one's.)
    const c=pose(s),b=pose(s-1.4),h=Math.hypot(c.x-b.x,c.z-b.z)||1,f={x:(c.x-b.x)/h,z:(c.z-b.z)/h};
    // (A metre: an eighth of a second at 8 m/s.)
    const at=fixed?{back:BACK,pitch:PITCH}:room.update(1/8,{position:{x:c.x,y:0,z:c.z},heading:Math.atan2(f.x,-f.z)},8,yaw,PITCH,BACK),off=at.back*Math.cos(at.pitch),u0=off*Math.sin(yaw),v0=off*Math.cos(yaw);
    const e={x:c.x-f.z*u0-f.x*v0,y:at.back*Math.sin(at.pitch),z:c.z+f.x*u0-f.z*v0};if(at.back<BACK-.3)n.nearer++;
    const by=new Set([c,e].flatMap(p=>cells.get(`${Math.floor(p.x/CELL)},${Math.floor(p.z/CELL)}`)??[]));n.metres++;
    const inn=new Set(),btw=new Set();
    for(const t of by){
      const u=Math.cos(t.heading),v=Math.sin(t.heading),dx=e.x-t.x,dz=e.z-t.z;
      if(Math.abs(dx*u+dz*v)<t.halfWidth+.3&&Math.abs(-dx*v+dz*u)<t.halfDepth+.3&&e.y<t.height+.3&&e.y>t.from-.3&&!t.ring)inn.add(kind(t));
      else if(standsBetween(e,{x:c.x,y:1.2,z:c.z},[t]))btw.add(kind(t));
    }
    for(const k of inn)n.inside[k]=(n.inside[k]??0)+1;for(const k of btw)n.between[k]=(n.between[k]??0)+1;
    if(inn.size||btw.has('building')||btw.has('tree')||btw.has('fence'))n.at.push([s,[...inn].join('+'),[...btw].join('+')]);
  }
  rows.push(n);if(Object.keys(n.inside).length+Object.keys(n.between).length)console.log(n.route,n.metres,'m in',JSON.stringify(n.inside),'between',JSON.stringify(n.between));
}
if(out)fs.writeFileSync(out,rows.map(r=>JSON.stringify(r)+'\n').join(''));
const sum=k=>rows.reduce((o,r)=>{for(const [a,b] of Object.entries(r[k]))o[a]=(o[a]??0)+b;return o},{});
console.log('all',rows.length,'routes',rows.reduce((s,r)=>s+r.metres,0),'m, nearer for',rows.reduce((s,r)=>s+r.nearer,0),'m; inside',JSON.stringify(sum('inside')),'between',JSON.stringify(sum('between')));
await E.vite.close();
