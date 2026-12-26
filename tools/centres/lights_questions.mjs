// Which question each scenario at lights would become, by rule, and why: of the kinds in src/decision/lightQuestions.ts, tried in Cambridge
// (Brookmount Court) 1. Changes nothing: it is what a change to all the sets would go by.
//
//   node tools/centres/lights_questions.mjs [route ids|all] [--part k/n] [--out file.jsonl]     a line a scenario; three parts side by side: 2 minutes
//   node tools/centres/lights_questions.mjs --sum file.jsonl [file.jsonl ...]                   how many of each
//
// The rule, first that fits:
//   done            asked in the new way already
//   leave           not about the lights: whom it is about comes on another road, or its one question is a decision already
//   gap             turning right at green with someone coming: whether the gap will do. Asked again only where another comes after the first
//   green-crossing  someone crosses at the car's own line: the lights turn green with them still on the crossing
//   turn-crossing   someone crosses the road it turns into: green, the car in its turn, and it waits for them. Asked once
//   amber-then      red first, then somebody to wait for: the first question becomes amber, the other stays
//   amber           nobody: the lights change with room to stop gently
//   late-amber      nobody, a set's second (fourth, ...) such lights, come to at LATE_FAST or more: they change too late to stop
//   by-itself       nobody, and too short a way to the line to be driving at it when they change: no question; the car waits and goes
import fs from 'node:fs';
import {engine} from './draft/lib.mjs';
const args=process.argv.slice(2),take=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]};
const KINDS=['amber','late-amber','green-crossing','turn-crossing','amber-then','gap','by-itself','leave','done'];
if(args[0]==='--sum'){
  const rows=args.slice(1).flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l))),of=(k,w)=>rows.filter(r=>r.kind===k&&(!w||r.why===w));
  console.log(`${rows.length} scenarios at lights in ${new Set(rows.map(r=>r.route)).size} sets; questions now ${rows.reduce((n,r)=>n+r.now,0)}, then ${rows.reduce((n,r)=>n+r.then,0)}`);
  for(const k of KINDS){const all=of(k);if(!all.length)continue;console.log(`${String(all.length).padStart(4)} ${k}`);for(const w of [...new Set(all.map(r=>r.why))].sort((a,b)=>of(k,b).length-of(k,a).length))console.log(`       ${String(of(k,w).length).padStart(4)} ${w}`)}
  process.exit(0);
}
const [part,parts]=take('--part','1/1').split('/').map(Number),out=take('--out','');
/** Coming to the line at this or more (m/s), a late amber can be judged; crossing this near past the line (metres) is at the car's own; the
 * car has this much way at least from where it is told, or starts, to where the lights change (metres); and speeds up so (m/s²). */
const LATE_FAST=7.5,AT_LINE=14,ROOM=10,SPEEDS_UP=2.2;
const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{Way,speedAt,withStops}=await E.L('/src/decision/stopLines.ts'),{amberRoom,isAmber}=await E.L('/src/decision/amber.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts'),{samples}=await E.L('/src/decision/gap.ts');
const list=(args.length&&!args.includes('all')?args.map(id=>ALL_ROUTES.find(r=>r.id===id)).filter(Boolean):ALL_ROUTES).filter(r=>r.challenges.some(c=>c.lights)).filter((_,i)=>i%parts===part-1);
for(const written of list){
  const place=E.loadRoads(written),path=E.decisionPath(place,written);
  if(!path){console.log(`${written.id}: no way`);continue}
  const route=withStops(place,written,path),way=new Way(path),at=placeRoutePoints(route,path);
  let nobody=0;
  route.challenges.forEach((c,n)=>{
    if(!c.lights)return;
    const line=at.get(c.lights),places=c.stages.map(s=>({s,p:c.place[s.id]})),who=id=>route.actors.find(a=>a.id===id),kinds=places.map(q=>q.p.when?who(q.p.when.actor)?.kind??'car':null);
    const say=(kind,why,then)=>{
      const row={route:route.id,scenario:c.id,turn:c.turn??'ahead',kind,why,now:c.stages.length,then,line:Math.round(line)};
      console.log(`${row.route}/${row.scenario} ${row.turn}: ${kind}: ${why}`);if(out)fs.appendFileSync(out,JSON.stringify(row)+'\n');
    };
    if(places.some(q=>isAmber(q.p.lights)||q.p.lights==='green'))return say('done','asked in the new way already',c.stages.length);
    const waits=places.filter(q=>q.s.safe==='wait'),red=places.some(q=>q.p.lights==='red'),first=places[0];
    // Nobody at all: what the lights alone ask.
    const alone=()=>{
      // (How fast the car comes at the line: from where it was last let go, or starts, or is slowed by a bend.)
      const from=n?Math.max(...Object.values(route.challenges[n-1].place).map(p=>at.get(p.pause.at))):0,told=at.get(c.instructAt)-(c.sayEarlier??0);
      const speed=s=>Math.min(speedAt(way,s),Math.sqrt(2*SPEEDS_UP*Math.max(1,s-from)));
      const point=kind=>{let s=line-2.05;while(s>from&&line-2.05-s<amberRoom(kind,speed(s)))s-=.5;return s};
      const early=point('amber'),late=point('late-amber'),fast=speed(late);
      if(early<Math.max(from,told)+ROOM)return say('by-itself',early<from+ROOM?'the car sets off too near the line to be driving at it':'the direction is given too near the line to be heard before they change',0);
      nobody++;
      if(nobody%2===0&&fast>=LATE_FAST)return say('late-amber','nobody there, the set\'s next lights after an amber in time, come to fast enough',1);
      return say('amber',nobody%2===0?'nobody there; come to too slowly for a late one':'nobody there',1);
    };
    if(!waits.length)return kinds.some(Boolean)?say('leave','one question already, about somebody',c.stages.length):alone();
    const about=waits.map(q=>kinds[places.indexOf(q)]);
    if(!about.some(Boolean)){
      if(places.length===2&&kinds.every(k=>!k))return alone();
      return say('amber-then','red with nobody, then somebody to look for at green',c.stages.length);
    }
    if(!about[0])return say('amber-then','red with nobody, then somebody to wait for',c.stages.length);
    if(about[0]==='pedestrian'){
      // Where they cross the car's way, past the line.
      const w=waits[0].p.when,walk=samples(who(w.actor).path,0,Infinity);let cross=Infinity;
      for(let s=line-6;s<line+70&&cross===Infinity;s+=.5){const p=way.at(s);if(walk.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.8))cross=s-line}
      if(cross===Infinity)return say('leave','whoever is on foot does not cross the car\'s way near its lights',c.stages.length);
      if(cross<AT_LINE)return say('green-crossing',red?'someone crossing at the car\'s own line; across by the second question':'someone crossing at the car\'s own line, the lights green',1);
      return say('turn-crossing',c.turn?'someone crossing the road it turns into':'someone crossing beyond the junction',1);
    }
    if(c.turn==='right'&&about[0]==='car'){
      const cars=c.starts.filter(s=>(who(s.actor)?.kind??'car')==='car').length;
      return cars>1?say('gap','turning right with one coming and another after: asked again for the second gap',2):say('gap','turning right with one coming and nobody after: goes on by itself once it is by',1);
    }
    return say('leave',`about a ${about[0]} on another way, not the lights`,c.stages.length);
  });
}
await E.vite.close();process.exit(0);
