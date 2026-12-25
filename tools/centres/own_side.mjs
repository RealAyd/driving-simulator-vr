// Where a route's own cars run over the middle of a two-way road with nothing there to pass, near the scenario they are in.
//
//   node tools/centres/own_side.mjs <route ids> [--mend file]
//
// --mend: writes each such way brought back to its own side, for `python3 -I tools/centres/finish/putways.py <file>` to put in.
// Drive the scenario again after that, and look at it: the car comes a little nearer to a learner waiting on that side.
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const at=process.argv.indexOf('--mend'),out=at<0?null:process.argv[at+1],ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==out);
if(!ids.length){console.log('node tools/centres/own_side.mjs <route ids> [--mend file]');process.exit(1)}
/** Half a car across, the room it keeps to the middle line, how far over it is worth a word, how near a stop, how
 * gently it is moved (metres; a metre), and for how long it is over before it is worth one. */
const HALF=.9,CLEAR=.2,OVER=.5,NEAR=70,EASE=.06,LONG=8;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts'),{routeParking}=await E.L('/src/decision/plan.ts');
const lines=[];
for(const id of ids){
  const def=ALL_ROUTES.find(r=>r.id===id);
  if(!def){console.log('no route',id);continue}
  const S=await E.loadScene(def),P=S.place,roads=new Map(P.roads.map(r=>[r.id,r])),parked=[...S.kerb,...routeParking(def)];
  // (One that goes out past the learner's car at the kerb is where it should be.)
  const passes=new Set(def.challenges.filter(c=>c.id.endsWith('-move-off')).flatMap(c=>Object.values(c.place).map(p=>p.when?.actor)));
  for(const a of def.actors.filter(a=>(a.kind??'car')==='car'&&!passes.has(a.id))){
    const stops=def.challenges.filter(c=>c.starts.some(s=>s.actor===a.id)).flatMap(c=>Object.values(c.place).map(p=>p.pause.at));
    // (A point a metre, so that it can be moved over smoothly.)
    const path=[a.path[0]];
    for(let i=1;i<a.path.length;i++){const p=a.path[i-1],q=a.path[i],l=Math.hypot(q.x-p.x,q.z-p.z),n=Math.max(1,Math.round(l/1.3));for(let k=1;k<=n;k++)path.push({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n})}
    const dir=path.map((_,i)=>{const p=path[Math.max(0,i-1)],q=path[Math.min(path.length-1,i+1)],l=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:(q.x-p.x)/l,z:(q.z-p.z)/l}});
    // (Out past something parked it stays where it is, and so eases back only once by.)
    const by=path.map((p,i)=>{const d=dir[i];return parked.some(b=>{const dx=b.x-p.x,dz=b.z-p.z,v=-dx*d.z+dz*d.x;return Math.abs(dx*d.x+dz*d.z)<9&&Math.abs(v)<5})});
    const over=path.map((p,i)=>{
      if(!stops.some(s=>Math.hypot(s.x-p.x,s.z-p.z)<NEAR))return 0;
      const r=roads.get(G.surfaceAt(P,p.x,p.z)?.roadId);
      if(!r||r.oneway||r.lanes.count!==2||P.junctions.some(j=>Math.hypot(j.position.x-p.x,j.position.z-p.z)<j.radius+12))return 0;
      const d=dir[i],k=G.sampleRoad(r,p.x,p.z),same=k.direction.x*d.x+k.direction.z*d.z;
      if(Math.abs(same)<.97||parked.some(b=>{const dx=b.x-p.x,dz=b.z-p.z,v=-dx*d.z+dz*d.x;return Math.abs(dx*d.x+dz*d.z)<16&&v<0&&v>-5}))return 0;
      // (A narrow road: to the middle of its own half, no nearer the kerb.)
      return Math.max(0,Math.sign(same)*k.lateral+Math.min(HALF+CLEAR,G.roadHalfWidth(r)/2));
    });
    const most=Math.max(...over);
    const i=over.indexOf(most),long=over.filter(o=>o>OVER+CLEAR).length*1.3;
    if(long<LONG)continue;
    console.log(id,a.id,`${(most-CLEAR).toFixed(1)} m over, ${long.toFixed(0)} m long, at p(${path[i].x.toFixed(1)},${path[i].z.toFixed(1)})`);
    const move=over.slice(),step=i=>Math.hypot(path[i].x-path[i-1].x,path[i].z-path[i-1].z)*EASE;
    for(let i=1;i<move.length;i++)move[i]=Math.max(move[i],move[i-1]-step(i));
    for(let i=move.length-1;i>0;i--)move[i-1]=Math.max(move[i-1],move[i]-step(i));
    const room=move.map((_,i)=>by[i]?0:Infinity);
    for(let i=1;i<move.length;i++)room[i]=Math.min(room[i],room[i-1]+step(i));
    for(let i=move.length-1;i>0;i--)room[i-1]=Math.min(room[i-1],room[i]+step(i));
    move.forEach((m,i)=>{move[i]=Math.min(m,room[i])});
    lines.push(JSON.stringify({route:id,actor:a.id,path:path.map((p,i)=>[p.x+dir[i].z*move[i],p.z-dir[i].x*move[i]].map(v=>Math.round(v*10)/10))}));
  }
}
if(out)fs.writeFileSync(out,lines.join('\n')+(lines.length?'\n':''));
await E.vite.close();
process.exit(0);
