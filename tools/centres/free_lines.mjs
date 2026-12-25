// The lines a learner meets in a free drive, a lesson or a mock test, over the test centres' own places (public/centres): what is
// painted (src/world/roadPaint.ts) and put up beside it (signage.ts, signalLights.ts). Counted: lines partly off the road, or on the
// half of the road that others use; two lines on one way in; a car at its line standing on a crossing; a sign or a light that is
// not beside its line, or is missing; lights with no line. Changes nothing.
//
//   node tools/centres/free_lines.mjs [centre,centre] [--part 1/4] [--list] [--json file]     (--count file file …: together)
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
const args=process.argv.slice(2),arg=(n,d)=>{const i=args.indexOf(n);return i<0?d:args[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),LIST=args.includes('--list'),out=arg('--json');
const show=n=>{for(const [k,v] of Object.entries(n).sort())console.log(k.padEnd(62),v)};
if(args.includes('--count')){const n={};for(const f of args.slice(args.indexOf('--count')+1))for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync(f)).count))n[k]=(n[k]??0)+v;show(n);process.exit(0)}
const only=args.find(a=>!a.startsWith('--')&&a!==arg('--part')&&a!==out)?.split(',');
const {createServer}=await import('vite'),vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'}),L=f=>vite.ssrLoadModule(f);
const {parseLocation}=await L('/src/contracts/index.ts'),{prepareRoundabouts}=await L('/src/world/roundabouts.ts'),{centralReservations}=await L('/src/world/dualCarriageway.ts'),{oneStopLine}=await L('/src/world/signalLines.ts'),{closeRoadEnds}=await L('/src/world/roadEnds.ts'),
  {junctionMouths,mouthLine,mouthLinePoint,mouthLane}=await L('/src/world/junctionControls.ts'),{RoadPaint}=await L('/src/world/roadPaint.ts'),{layoutSignage}=await L('/src/world/signage.ts'),{layoutTownscape}=await L('/src/world/townscape.ts'),{TrafficSignals}=await L('/src/world/trafficSignals.ts'),
  {planSignalPoles}=await L('/src/world/signalLights.ts'),{pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt,roadsNear}=await L('/src/world/roadGeometry.ts');
const count={},found=[],add=(k,n=1)=>{count[k]=(count[k]??0)+n};
/** The car at its line: its front this far behind it, and its length (metres). */
const BEHIND=.5,LONG=4.1;
for(const id of fs.readdirSync('public/centres').filter(f=>f.endsWith('.json.gz')).map(f=>f.slice(0,-8)).filter((f,i)=>only?only.includes(f):i%of===part-1)){
  const l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/centres/${id}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);oneStopLine(l);closeRoadEnds(l);
  const say=(k,at,what)=>{add(`! ${k}`);found.push({id,k,what,x:+at.x.toFixed(1),z:+at.z.toFixed(1)});if(LIST)console.log(`${id} | ${k} | ${what} p(${at.x.toFixed(1)},${at.z.toFixed(1)})`)};
  const mouths=junctionMouths(l),paint=new Map(new RoadPaint(l).markings.map(m=>[m.id,m])),signs=layoutSignage(l,layoutTownscape(l)).panels,signals=new TrafficSignals(l),roads=new Map(l.roads.map(r=>[r.id,r]));
  const poles=planSignalPoles(signals.stops,(x,z)=>surfaceAt(l,x,z)?.kind==='carriageway');
  add('places');
  // Every line across a lane: where, which way its traffic goes, how wide, and what is painted.
  const lines=[];
  for(const m of mouths){
    if(m.edge?.length===0)continue;
    const [a,b]=mouthLane(m),p=mouthLinePoint(m,0,(a+b)/2),mark=paint.get(`${m.id}-line`);
    add(`${m.kind} lines`);
    if(!mark){say(`${m.kind} line not painted`,p,m.id);continue}
    lines.push({id:m.id,kind:m.kind,at:p,dir:p.dir,road:m.road,half:(b-a)/2,strokes:mark.strokes,whole:mouthLine(m,m.kind==='stop'?.15:.1,1,0)});
    if(m.signed){
      const s=signs.find(s=>s.id===`${m.id}-sign`);add(`${m.kind} signs mapped`);
      if(!s)say(`${m.kind} sign mapped, none put up`,p,m.id);
      else if(Math.hypot(s.x-p.x,s.z-p.z)>m.road.lanes.count*m.road.lanes.width/2+9)say(`${m.kind} sign far from its line`,s,m.id);
    }else if(m.kind==='stop')say('stop line with no sign',p,m.id);
  }
  for(const s of signals.stops){
    const half=roadHalfWidth(s.road),mark=paint.get(`${s.id}-line`)??paint.get(s.id),dir={x:Math.sin(s.heading),z:-Math.cos(s.heading)};
    add('lights');
    const pole=poles.primaries.find(p=>p.stop===s),left=(pole.x-s.x)*dir.z-(pole.z-s.z)*dir.x,on=(pole.x-s.x)*dir.x+(pole.z-s.z)*dir.z;
    if(!pole.pole)say('light with nowhere for its post',s,s.id);else if(left<0)say('light on the far side of the road',pole,s.id);else if(on<-4)say('light more than 4 m before its line',pole,`${s.id} ${on.toFixed(0)} m`);
    if(!s.line){
      // (Or the crossing's own line, where the map has the lights on it.)
      const own=l.crossings.find(c=>c.roadId===s.road.id&&c.kind==='signal'&&c.line!==false&&Math.abs(c.along-s.along)<8);
      if(!own)say('light with no line',s,s.id);
      else{const at=own.along-s.dir*(own.width/2+own.giveWayOffset),d=(at-s.along)*s.dir;if(Math.abs(d)>.3)say('light judged away from the line painted',s,`${s.id} ${d.toFixed(1)} m`)}
      continue;
    }
    lines.push({id:s.id,kind:'lights',at:{x:s.x+dir.z*(s.road.oneway?0:half/2),z:s.z-dir.x*(s.road.oneway?0:half/2)},dir,road:s.road,half:s.road.oneway?half:half/2,strokes:mark?.strokes??[],
      whole:[[{x:s.x+dir.z*(s.road.oneway?-half:0),z:s.z-dir.x*(s.road.oneway?-half:0)},{x:s.x+dir.z*half,z:s.z-dir.x*half}]]});
  }
  const lit=new Set(l.signals.flatMap(g=>g.crossings));
  for(const c of l.crossings)if(c.kind==='signal'&&c.line!==false&&!lit.has(c.id))say('crossing with lights drawn, but no lights that run',pointAtAlong(roads.get(c.roadId),c.along),c.id);
  for(const n of lines){
    let off=0,over=0,out=0,all=0;
    for(const {a,b} of n.strokes){
      const len=Math.hypot(b.x-a.x,b.z-a.z),k=Math.max(1,Math.round(len/.2));
      for(let i=0;i<k;i++){
        const p={x:a.x+(b.x-a.x)*(i+.5)/k,z:a.z+(b.z-a.z)*(i+.5)/k},q=sampleRoad(n.road,p.x,p.z),d=len/k;
        all+=d;
        if(surfaceAt(l,p.x,p.z)?.kind!=='carriageway')off+=d;
        const left=(p.x-n.at.x)*n.dir.z-(p.z-n.at.z)*n.dir.x;
        if(!n.road.oneway&&left<-n.half-.3)over+=d;
        // (Out in the lane of a road it gives way to.)
        if(n.kind!=='lights'&&roadsNear(l.roads,p.x,p.z).some(o=>{if(o===n.road||o.level!==n.road.level)return false;const s=sampleRoad(o,p.x,p.z);return s.distance<roadHalfWidth(o)-.3&&Math.abs(s.direction.x*n.dir.x+s.direction.z*n.dir.z)<.5&&s.along>.5&&q.distance<9}))out+=d;
      }
    }
    // (The last dash at a kerb runs under it a little, unseen.)
    if(off>1)say(`${n.kind} line partly off the road`,n.at,`${n.id} ${off.toFixed(1)} of ${all.toFixed(1)} m`);
    if(over>.4)say(`${n.kind} line across the other half`,n.at,`${n.id} ${over.toFixed(1)} m`);
    if(out>.4)say(`${n.kind} line out in the road it gives way to`,n.at,`${n.id} ${out.toFixed(1)} of ${all.toFixed(1)} m`);
    if(n.kind!=='lights'&&all<n.half*.5)say(`${n.kind} line mostly cut away`,n.at,`${n.id} ${all.toFixed(1)} m left`);
    for(const c of l.crossings){
      const r=roads.get(c.roadId);if(r.level!==n.road.level)continue;
      const p=pointAtAlong(r,c.along),x=p.x-n.at.x,z=p.z-n.at.z,on=x*n.dir.x+z*n.dir.z,aside=Math.abs(x*n.dir.z-z*n.dir.x);
      if(Math.abs(p.direction.x*n.dir.x+p.direction.z*n.dir.z)<.8||aside>roadHalfWidth(r))continue;
      if(on-c.width/2<-BEHIND&&on+c.width/2>-BEHIND-LONG)say(`a car at a ${n.kind} line is on a ${c.kind} crossing`,n.at,`${n.id} ${c.id} ${on.toFixed(1)} m on`);
    }
  }
  lines.forEach((a,i)=>{for(const b of lines.slice(i+1)){
    const x=b.at.x-a.at.x,z=b.at.z-a.at.z,on=x*a.dir.x+z*a.dir.z;
    if(a.road.level!==b.road.level||a.dir.x*b.dir.x+a.dir.z*b.dir.z<.8||Math.abs(on)>12||Math.abs(x*a.dir.z-z*a.dir.x)>Math.min(a.half,b.half)*1.2)continue;
    say(`two lines on one way in: ${[a.kind,b.kind].sort().join(' and ')}`,a.at,`${a.id} ${b.id} ${on.toFixed(1)} m on`);
  }});
}
if(out)fs.writeFileSync(out,JSON.stringify({count,found}));else show(count);
await vite.close();process.exit(0);
