// Stop lines at traffic lights in every scene, as the map gives them and as the app has them (src/world/signalLines.ts): approaches
// with two lines within 12 m, stops standing on a crossing or beyond one with no room for a car between, lines closer to the studs
// than 1.7 m, and how far the stops moved; and the lights themselves: people crossing a street away from any junction with a light one
// way only, a light on traffic that leaves a junction (its back to the learner before their own), and two ways in side by side,
// parting by less than 34 degrees, one red beside the other's green. Changes nothing.
//
//   node tools/centres/light_lines.mjs [folder of scenes] [--part 1/4] [--list]
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),LIST=process.argv.includes('--list');
const dir=process.argv.slice(2).find(a=>!a.startsWith('--')&&a!==arg('--part'))??'public/scenes';
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'});
const {oneStopLine}=await vite.ssrLoadModule('/src/world/signalLines.ts'),{pointAtAlong,roadsNear,sampleRoad}=await vite.ssrLoadModule('/src/world/roadGeometry.ts'),{TrafficSignals}=await vite.ssrLoadModule('/src/world/trafficSignals.ts');
const count={places:0,sets:0,ways:0},moved={},add=(k,n=1)=>{count[k]=(count[k]??0)+n};
/** The lines painted: each stop's, and each crossing's own. */
const lines=L=>{
  const roads=new Map(L.roads.map(r=>[r.id,r])),spot=(id,along,dir,what)=>{const r=roads.get(id);if(!r)return null;const p=pointAtAlong(r,along);return {x:p.x,z:p.z,dx:p.direction.x*dir,dz:p.direction.z*dir,road:r,level:r.level,what}};
  const own=new Set(L.signals.flatMap(g=>g.crossings));
  return {stops:L.signals.flatMap(g=>g.stops.map((s,i)=>({...spot(s.roadId,s.along,s.dir,`${g.id}-${i}`),painted:s.line,s,kind:g.kind}))).filter(s=>s.road),
    own:L.crossings.filter(c=>c.kind==='signal'&&c.line!==false&&own.has(c.id)).flatMap(c=>[1,-1].filter(d=>!(roads.get(c.roadId)?.oneway&&d<0)).map(d=>spot(c.roadId,c.along-d*(c.width/2+c.giveWayOffset),d,c.id))).filter(Boolean),
    crossings:L.crossings.filter(c=>c.kind==='signal').map(c=>({...spot(c.roadId,c.along,1,c.id),half:c.width/2})).filter(c=>c.road)};
};
const rel=(a,b)=>{const x=b.x-a.x,z=b.z-a.z;return {on:x*a.dx+z*a.dz,off:Math.abs(x*a.dz-z*a.dx),same:a.dx*b.dx+a.dz*b.dz}};
/** Where roads meet: three ends or more, or an end on the way of another road; not one road parting into its two carriageways. */
const meetings=L=>{
  const ends=L.roads.flatMap(r=>[r.centreline[0],r.centreline.at(-1)].map(p=>({r,p}))),key=p=>`${Math.round(p.x*2)}|${Math.round(p.z*2)}`,at=new Map();
  for(const e of ends)(at.get(key(e.p))??at.set(key(e.p),[]).get(key(e.p))).push(e.r);
  const long=r=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i].x,p.z-r.centreline[i].z),0);
  return ends.filter(({r,p})=>{
    const all=at.get(key(p));
    if(all.length>2)return !(all.length===3&&all.filter(o=>o.oneway).length===2&&all.every(o=>o.name===all[0].name));
    return roadsNear(L.roads,p.x,p.z).some(o=>{if(o===r||o.level!==r.level)return false;const q=sampleRoad(o,p.x,p.z);return q.distance<.5&&q.along>3&&q.along<long(o)-3});
  }).map(e=>e.p);
};
const lights=(L,name)=>{
  const meet=meetings(L),say=(k,s,more='')=>{add(`now: ${k}`);if(LIST)console.log(`${name} ${k}: ${s.id} p(${s.x.toFixed(1)},${s.z.toFixed(1)}) ${more}`)};
  for(const set of new TrafficSignals(L).sets)for(const [i,s] of set.stops.entries()){
    const f={x:Math.sin(s.heading),z:-Math.cos(s.heading)},other=set.stops.find(o=>Math.cos(o.heading-s.heading)<-.8&&Math.hypot(o.x-s.x,o.z-s.z)<40),
      next=way=>Math.min(99,...meet.map(m=>{const x=m.x-s.x,z=m.z-s.z,on=(x*f.x+z*f.z)*way;return on>0&&Math.abs(x*f.z-z*f.x)<4+on*.3?Math.hypot(x,z):99}));
    if(set.group.kind==='crossing'&&!s.road.oneway&&!other&&next(1)>=30&&next(-1)>=30)say('people cross, a light one way only',s);
    const crossed=()=>L.crossings.some(c=>{if(c.kind!=='signal')return false;const r=L.roads.find(r=>r.id===c.roadId),p=r&&pointAtAlong(r,c.along);return p&&Math.hypot(p.x-s.x,p.z-s.z)<9});
    if(set.group.kind==='junction'&&!s.road.oneway&&(set.group.position.x-s.x)*f.x+(set.group.position.z-s.z)*f.z<-3&&next(1)>next(-1)+3&&set.stops.some(o=>Math.cos(o.heading-s.heading)<-.9&&Math.hypot(o.x-s.x,o.z-s.z)<1.5)&&next(-1)<(crossed()?20:30))say('a light on traffic leaving a junction',s);
    for(const [j,o] of set.stops.entries()){
      const x=o.lane.x-s.lane.x,z=o.lane.z-s.lane.z,left=x*f.z-z*f.x,off=Math.atan2(Math.sin(o.heading-s.heading),Math.cos(o.heading-s.heading));
      if(left>1.5&&left<12&&Math.abs(x*f.x+z*f.z)<8&&off<0&&off>-.6&&set.stages[i]!==set.stages[j])say('red beside the green of the way next to it',s,o.id);
    }
  }
};
const look=(L,when,name)=>{
  const {stops,own,crossings}=lines(L),painted=[...stops.filter(s=>s.painted),...own],say=(k,s,more='')=>{add(`${when}: ${k}`);if(LIST&&when==='now')console.log(`${name} ${k}: ${s.what} p(${s.x.toFixed(1)},${s.z.toFixed(1)}) ${more}`)};
  add(`${when}: lines`,painted.length);
  painted.forEach((a,i)=>{const b=painted.slice(i+1).find(b=>{const r=rel(a,b);return a.level===b.level&&r.same>.8&&r.off<3&&Math.abs(r.on)<12});if(b)say('two lines on one way in',a,`${b.what} ${rel(a,b).on.toFixed(1)} m on`)});
  for(const s of stops)for(const c of crossings){
    const r=rel(s,c);if(Math.abs(r.same)<.8||r.off>3||c.level!==s.level)continue;
    // (Metres from the line's near edge: the car's front stands half a metre behind that, its back 4.6 m.)
    const from=r.on-c.half+.15,to=r.on+c.half+.15;
    if(from<-.5-.1&&to>-4.6+.1)say('a car at the line is on a crossing',s,`${c.what} ${r.on.toFixed(1)} m on`);
    else if(from-.3>=-1&&from-.3<1.69)say('line under 1.7 m from the studs',s,`${c.what} ${(from-.3).toFixed(2)} m`);
  }
  return stops;
};
for(const f of fs.readdirSync(dir).filter(f=>/\.json(\.gz)?$/.test(f)).filter((_,i)=>i%of===part-1)){
  const raw=fs.readFileSync(`${dir}/${f}`),j=JSON.parse(f.endsWith('.gz')?gunzipSync(raw).toString():raw.toString()),L=j.location??j,name=f.replace(/\.json(\.gz)?$/,'');
  if(!L.signals?.length)continue;
  count.places++;count.sets+=L.signals.length;
  const was=look(L,'map',name);oneStopLine(L);const now=look(L,'now',name);
  lights(L,name);
  add('ways',now.length);add('stops the map gives',was.length);
  for(const s of now){
    const a=s.s.mapped?.[0],r=a&&L.roads.find(q=>q.id===a.roadId);
    if(!a){add('stops not moved');continue}
    const p=pointAtAlong(r,a.along),d=Math.hypot(p.x-s.x,p.z-s.z);add(d>1?'stops moved over 1 m':'stops moved up to 1 m');moved[Math.round(d)]=(moved[Math.round(d)]??0)+1;
  }
}
console.log(count,'moved by (m):',JSON.stringify(moved));
await vite.close();process.exit(0);
