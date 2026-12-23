// node loops.mjs <plan.json> [variant] : {scene,start:{x,z,headingDeg},traced:[names],variants:{name:[[x,z],...]},shifts:[{fromS,toS,left}]}
import fs from 'node:fs';
import {engine,dist,cumOf,at,project,roadAt,hdg,r1,sceneFeatures} from './lib.mjs';
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),only=process.argv[3],full=process.argv.includes('-v');
const E=await engine();const {surfaceAt}=await E.L('/src/world/roadGeometry.ts');const {shifted}=await E.L('/src/decision/plan.ts');
const variants=spec.variants??{main:spec.through};const tr=new Set((spec.traced??[]).map(s=>s.toLowerCase()));
let base=null;
for(const [name,thr] of Object.entries(variants)){
  if(only&&only!=='-v'&&only!==name)continue;
  const mk=n=>({id:'c',scene:spec.scene,start:spec.start,through:thr.slice(0,n).map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]});
  base??=await E.loadScene(mk(thr.length));const {place,keepClear,obstacles,kerb}=base;
  let path=E.decisionPath(place,mk(thr.length),keepClear);
  if(!path){let n=1;while(n<=thr.length&&E.decisionPath(place,mk(n),keepClear))n++;console.log(`## ${name}: CANNOT PLAN at point ${n} ${thr[n-1]}`);continue}
  let cum=cumOf(path);
  if(spec.shifts?.length){const sh=spec.shifts.map(h=>({from:at(path,cum,h.fromS),to:at(path,cum,h.toS),left:h.left}));path=shifted(path,sh);cum=cumOf(path)}
  const F=sceneFeatures(E,place,kerb);
  let on=0;for(let i=1;i<path.length;i++){const r=roadAt(place.roads,{x:(path[i].x+path[i-1].x)/2,z:(path[i].z+path[i-1].z)/2})?.road;if(r?.name&&tr.has(r.name.toLowerCase()))on+=cum[i]-cum[i-1]}
  console.log(`## ${name}: ${Math.round(cum.at(-1))} m, traced ${Math.round(on/cum.at(-1)*100)}%, end (${r1(path.at(-1).x)}, ${r1(path.at(-1).z)})`);
  // detours
  let s=0,prev=spec.start;const det=[];for(const [x,z] of thr){const o=project(path,cum,{x,z},s,Infinity);let k=s;while(k<cum.at(-1)&&dist(at(path,cum,k),{x,z})>8)k+=2;const d=k-s,st=dist({x,z},{x:prev.x,z:prev.z});if(d>1.6*st+60)det.push(`(${x},${z}) ${Math.round(d)} m for ${Math.round(st)} at s=${Math.round(k)}`);s=Math.min(k,cum.at(-1));prev={x,z}}
  if(det.length)console.log('  DETOUR',det.join('; '));
  const legs=[];let cur=null,from=0;path.forEach((p,i)=>{const r=roadAt(place.roads,p)?.road,n=r?.name??r?.id??'?';if(n!==cur){if(cur!==null)legs.push({n:cur,from,to:cum[i]});cur=n;from=cum[i]}});legs.push({n:cur,from,to:cum.at(-1)});
  const m=[];for(const l of legs){if(m.length&&(l.to-l.from<12||m.at(-1).n===l.n))m.at(-1).to=l.to;else m.push({...l})}
  const ev=m.map((l,i)=>{const a=at(path,cum,Math.max(0,l.from-18)),b=at(path,cum,Math.min(cum.at(-1),l.from+18));const t=((hdg(b.dx,b.dz)-hdg(a.dx,a.dz)+540)%360)-180,q=at(path,cum,l.from);const rd=place.roads.find(r=>(r.name??r.id)===l.n);return {s:l.from,t:`${i?(t>25?'RIGHT ':t<-25?'LEFT ':'ahead '):''}${l.n} ${Math.round(l.to-l.from)}m (${Math.round(q.x)},${Math.round(q.z)}) ${rd?.speedLimitMph??'-'}mph ${rd?.lanes.count}x${rd?.lanes.width}`}});
  for(const j of F.minis){const q=project(path,cum,j);if(q.d<12)ev.push({s:q.s,t:`  MINI (${r1(j.x)},${r1(j.z)})`})}
  for(const j of F.rings){for(let i=1,inn=false;i<path.length;i++){const d=dist(path[i],j)<j.r+2;if(d&&!inn)ev.push({s:cum[i],t:`  RING (${r1(j.x)},${r1(j.z)}) r${r1(j.r)}`});inn=d}}
  for(const st of F.stops)for(let i=1;i<path.length-1;i++){const d=dist(path[i],st);if(d<3.5&&dist(path[i-1],st)>=d&&dist(path[i+1],st)>d){const q=at(path,cum,cum[i]);let dh=Math.abs(hdg(q.dx,q.dz)-((st.heading+360)%360));dh=Math.min(dh,360-dh);if(dh<50)ev.push({s:cum[i],t:`  STOP ${st.group} ${F.groups.find(g=>g.id===st.group)?.kind}`})}}
  for(const c of F.cross)for(let i=1;i<path.length-1;i++){const d=dist(path[i],c);if(d<c.half+1&&dist(path[i-1],c)>=d&&dist(path[i+1],c)>d)ev.push({s:cum[i],t:`  XING ${c.kind}`})}
  for(const r of place.roads)for(const [e,n] of [[r.centreline[0],r.centreline[1]],[r.centreline.at(-1),r.centreline.at(-2)]]){const q=project(path,cum,e);if(!q||q.d>9)continue;const here=roadAt(place.roads,at(path,cum,q.s))?.road;if(!here||(here.name??here.id)===(r.name??r.id))continue;const p=at(path,cum,q.s),off=(n.x-e.x)*-p.dz+(n.z-e.z)*p.dx;ev.push({s:q.s,t:`  ${off>0?'R':'L'}: ${r.name??r.id}${r.oneway?' 1w':''}`})}
  ev.sort((a,b)=>a.s-b.s);
  if(full||Object.keys(variants).length<3){let last='';console.log(ev.map(e=>`${Math.round(e.s)}${e.t.startsWith('  ')?e.t.slice(1):' > '+e.t}`).filter(l=>{const k=l!==last;last=l;return k}).join('\n'))}
  else console.log('  '+m.map(l=>`${l.n} ${Math.round(l.to-l.from)}`).join(' > ')+'\n  '+ev.filter(e=>/MINI|RING|STOP|XING/.test(e.t)).map(e=>`${Math.round(e.s)}${e.t.slice(1)}`).join('; '));
  const seen=new Set(),off=[];const hits=[],near=[];
  for(let s=0;s<cum.at(-1);s+=.5){const q=at(path,cum,s),h=Math.atan2(q.dx,-q.dz);
    const hit=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:h},.9,2.15);
    if(hit&&!hit.startsWith('edge-barrier')&&!seen.has(hit)){seen.add(hit);hits.push(`${hit} s=${Math.round(s)}`)}
    else{const nr=obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:h},1.15,2.4);if(nr&&!nr.startsWith('edge-barrier')&&!seen.has(nr)){seen.add(nr);near.push(`${nr} s=${Math.round(s)}`)}}
    if(surfaceAt(place,q.x,q.z)?.kind!=='carriageway'&&(!off.length||s-off.at(-1)>10))off.push(s)}
  console.log(`  HITS ${hits.join('; ')||'none'} | near ${near.join('; ')||'none'} | off road ${off.map(Math.round).join(',')||'none'}`);
  if(full){const R=(lim,f)=>{const b=new Array(Math.ceil(cum.at(-1)/5)).fill(false);for(const k of kerb){const q=project(path,cum,k);if(f(q))b[Math.floor(q.s/5)]=true}const o=[];let st=null;b.forEach((v,i)=>{if(!v&&st===null)st=i;if((v||i===b.length-1)&&st!==null){if((i-st)*5>=lim)o.push(`${st*5}-${i*5}`);st=null}});return o.join(' ')};
    console.log('  both kerbs clear >=70:',R(70,q=>q.d<11));
    const bus=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>project(path,cum,f.position)).filter(q=>q.d<12).map(q=>`${Math.round(q.s)}${q.across<0?'L':'R'}`);console.log('  bus stops',bus.join(' '))}
}
await E.vite.close();process.exit(0);
