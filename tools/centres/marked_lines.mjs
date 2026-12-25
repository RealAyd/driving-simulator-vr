// What a mock test or a lesson marks at the lines painted on the road (src/assessment/mockTest.ts), at real places of public/centres:
// traffic lights at red, STOP lines, give way lines, mini-roundabouts and roundabouts with someone coming who must be given way to,
// and zebras with someone on them. At each the car comes up its own lane and stops half a metre before the line, with its front on
// it, or a metre past it, stands two seconds, and stays there; or drives over without stopping, and the same with nobody coming.
// Every place is one row: what was marked. Changes nothing.
//
//   node tools/centres/marked_lines.mjs [--each 20] [--list]
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';
const args=process.argv.slice(2),EACH=+(args[args.indexOf('--each')+1]||20)||20,LIST=args.includes('--list');
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'}),L=f=>vite.ssrLoadModule(f);
const {parseLocation}=await L('/src/contracts/index.ts'),{prepareRoundabouts,drivingView}=await L('/src/world/roundabouts.ts'),{centralReservations}=await L('/src/world/dualCarriageway.ts'),{oneStopLine}=await L('/src/world/signalLines.ts'),
  {junctionMouths,mouthLinePoint,mouthLanes}=await L('/src/world/junctionControls.ts'),{TrafficSignals}=await L('/src/world/trafficSignals.ts'),{MockTestAssessor}=await L('/src/assessment/mockTest.ts'),{EventLog}=await L('/src/app/eventLog.ts'),
  {pointAtAlong,roadHalfWidth,sampleRoad,waysIn}=await L('/src/world/roadGeometry.ts');
/** The learner's car: from its middle to its front (metres). */
const FRONT=2.05,KINDS=['lights','stop','give-way','mini','roundabout','zebra'],spots=Object.fromEntries(KINDS.map(k=>[k,[]]));
const files=fs.readdirSync('public/centres').filter(f=>f.endsWith('.json.gz'));
// (The same places each time, spread over the country: every so many in the list; one of each kind from a place.)
for(let i=0;i<files.length&&KINDS.some(k=>spots[k].length<EACH);i++){
  const id=files[(i*37)%files.length].slice(0,-8),l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/centres/${id}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);oneStopLine(l);
  const put=(kind,what,at,main)=>{if(spots[kind].length<EACH)spots[kind].push({id,l,what,at,...main})},mouths=junctionMouths(l).filter(m=>m.edge?.length!==0),mid=m=>{const s=mouthLanes(m);return s[0]};
  const room=m=>{const e=m.road.centreline.at(-1),long=sampleRoad(m.road,e.x,e.z).along;return (m.dir>0?m.lineAlong:long-m.lineAlong)>16};
  const rings=drivingView(l).junctions.filter(j=>j.id.startsWith('ring-')&&j.radius>=12),ringOf=m=>rings.find(j=>{const p=mouthLinePoint(m,0,mid(m));return Math.hypot(p.x-j.position.x,p.z-j.position.z)<j.radius+8});
  const light=new TrafficSignals(l).stops.find(s=>s.line&&(s.dir>0?s.along:sampleRoad(s.road,s.road.centreline.at(-1).x,s.road.centreline.at(-1).z).along-s.along)>16);
  if(light)put('lights',light.id,back=>{const p=pointAtAlong(light.road,light.along-light.dir*back),d={x:p.direction.x*light.dir,z:p.direction.z*light.dir},half=roadHalfWidth(light.road),v=light.road.oneway?half-1.5:half/2;return {x:p.x+d.z*v,z:p.z-d.x*v,dir:d}},{light});
  const stop=mouths.find(m=>m.kind==='stop'&&room(m)),give=mouths.find(m=>m.kind==='give-way'&&room(m)&&!ringOf(m)&&!m.main.oneway),on=mouths.find(m=>room(m)&&ringOf(m));
  if(stop)put('stop',stop.id,back=>mouthLinePoint(stop,back,mid(stop)));
  if(give)put('give-way',give.id,back=>mouthLinePoint(give,back,mid(give)),{main:give.main});
  if(on)put('roundabout',on.id,back=>mouthLinePoint(on,back,mid(on)),{ring:ringOf(on),road:on.road});
  const mini=l.junctions.find(j=>j.kind==='mini-roundabout'),way=mini&&waysIn(l,mini).find(w=>{const e=w.road.centreline.at(-1);return sampleRoad(w.road,e.x,e.z).along>25});
  if(way)put('mini',`${mini.id}-${way.road.id}`,back=>{const d=way.direction,half=roadHalfWidth(way.road),v=way.road.oneway?0:half/2;return {x:way.x-d.x*(back+.55)+d.z*v,z:way.z-d.z*(back+.55)-d.x*v,dir:d}},{mini});
  const zebra=l.crossings.find(c=>c.kind==='zebra'&&c.along>20);
  if(zebra){const road=l.roads.find(r=>r.id===zebra.roadId),half=roadHalfWidth(road);put('zebra',zebra.id,back=>{const p=pointAtAlong(road,zebra.along-zebra.width/2-zebra.giveWayOffset-back),d=p.direction,v=road.oneway?0:half/2;return {x:p.x+d.z*v,z:p.z-d.x*v,dir:d}},{zebra})}
}
/** Someone who must be given way to, 1.5 s from where the car would come out, or going round to it from its right. */
function coming(s){
  const c=s.at(-2);
  if(s.main){
    const q=sampleRoad(s.main,c.x,c.z),right={x:-c.dir.z,z:c.dir.x},dir=q.direction.x*right.x+q.direction.z*right.z>0?-1:1,p=pointAtAlong(s.main,q.along-dir*13),d={x:p.direction.x*dir,z:p.direction.z*dir},v=roadHalfWidth(s.main)/2;
    return {x:p.x+d.z*v,z:p.z-d.x*v,heading:Math.atan2(d.x,-d.z),speed:9};
  }
  const j=s.ring??s.mini,r=s.ring?j.radius-2:Math.max(2.5,j.radius-1),a=Math.atan2(c.z-j.position.z,c.x-j.position.x)-(s.ring?9/r:1.2);
  // (Clockwise, as z is south: the angle grows.)
  return {x:j.position.x+Math.cos(a)*r,z:j.position.z+Math.sin(a)*r,heading:Math.atan2(-Math.sin(a),-Math.cos(a)),speed:5};
}
function drive(s,past,other){
  let time=0;const events=new EventLog(()=>time),car={x:0,z:0,heading:0,speed:0},them=other&&!s.light&&!s.zebra&&(s.main||s.ring||s.mini)?[coming(s)]:[];
  if(s.light)s.light.state=other?'red':'green';
  const marks=new MockTestAssessor({location:s.l,events,now:()=>time,learner:()=>({pose:{position:{x:car.x,y:0,z:car.z},heading:car.heading},speed:car.speed,indicator:'off',surface:'carriageway'}),traffic:()=>them,parked:[],signals:()=>s.light?[s.light]:[]});
  marks.reset();
  if(s.ring)marks.direction({kind:'roundabout',turn:'ahead',at:s.ring.position,distance:0,exit:2,exits:4,from:{road:s.road},to:{road:s.road}});
  const put=(back,speed,dt)=>{const p=s.at(back+FRONT);Object.assign(car,{x:p.x,z:p.z,heading:Math.atan2(p.dir.x,-p.dir.z),speed});time+=dt;marks.fixedUpdate(dt)};
  const until=past===null?-9:-past;
  for(let b=14;b>until;b-=.1)put(b,past===null?5:Math.max(.6,Math.min(5,Math.sqrt(2*2*(b-until)))),.02);
  if(past!==null)for(let t=0;t<2;t+=.05)put(until,0,.05);
  return marks.current.filter(f=>/lights|signs|junctions-observation|junctions-give-way|crossing/.test(f.ruleId)&&f.ruleId!=='junctions-approach-speed').map(f=>f.severity);
}
const CASES=[['0.5 m before',-.5,true],['front on it',.1,true],['1 m past',1,true],['not stopped',null,true],['not stopped, nobody there',null,false]];
console.log('kind'.padEnd(12),CASES.map(c=>c[0].padStart(26)).join(''));
for(const k of KINDS){
  const cells=CASES.map(([,past,other])=>spots[k].map(s=>({s,m:drive(s,past,other)})));
  console.log(`${k} (${spots[k].length})`.padEnd(12),cells.map(c=>`${c.filter(r=>r.m.length).length} marked`.padStart(26)).join(''));
  if(LIST)spots[k].forEach((s,i)=>console.log('   ',s.id,s.what,cells.map(c=>c[i].m.join('+')||'-').join(' | ')));
}
await vite.close();process.exit(0);
