// Whether people look before they step into the road: each time someone on foot leaves the pavement for a carriageway, whether whatever is
// coming to where they cross could still stop for them, braking as drivers ordinarily do; and how they walk on from there.
//
//   node tools/centres/step_out.mjs [route ids] [--patterns 4,14] [--every n] [--part k/n] [--out file] [--where]
//
// Drives each route that has someone on foot, answered right, as the app does. Without --patterns: the learner alone on the road; with
// them: everyday traffic too, in each of those patterns. --every 10: one route in ten. --part 1/3: a third of them, to run three at once.
// --where: each time it happens. Pauses are left out of all times.
import fs from 'node:fs';
import {engine,cumOf,at,project} from './draft/lib.mjs';
const args=process.argv.slice(2),take=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]},flag=n=>{const i=args.indexOf(n);if(i>=0)args.splice(i,1);return i>=0};
const patterns=take('--patterns','').split(',').filter(Boolean).map(Number),every=+take('--every',1),[part,parts]=take('--part','1/1').split('/').map(Number),out=take('--out',''),where=flag('--where');
/** Ordinary braking (m/s²); how far short of their way a vehicle is to stop, its front (metres); looked at this far along its own way. */
const BRAKING=3,SHORT=.5,REACH=70;
/** Standing in the road; dawdling there (m/s). */
const STANDS=.05,DAWDLES=.5;
/** The learner's car this near someone at the kerb can see them (metres). */
const SEEN=60;
const E=await engine(),D=await E.L('/tests/unit/decisionDrive.ts'),{Traffic}=await E.L('/src/actors/traffic.ts'),{surfaceAt}=await E.L('/src/world/roadGeometry.ts');
const {ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),{withPassedTraffic}=await E.L('/src/decision/passing.ts'),{withStops}=await E.L('/src/decision/stopLines.ts');
let traffic=null;const step=Traffic.prototype.fixedUpdate;Traffic.prototype.fixedUpdate=function(dt){traffic=this;step.call(this,dt)};
const {TrafficSignals}=await E.L('/src/world/trafficSignals.ts');let lights=null;const change=TrafficSignals.prototype.fixedUpdate;TrafficSignals.prototype.fixedUpdate=function(dt){lights=this;change.call(this,dt)};
/** A stop line this near a crossing with lights is that crossing's (metres). */
const LINE=16;
const walked=ALL_ROUTES.filter(r=>r.actors.some(a=>a.kind==='pedestrian')),list=(args.length?walked.filter(r=>args.includes(r.id)):walked.filter((_,i)=>i%every===0)).filter((_,i)=>i%parts===part-1);
/** How far along `way` it first crosses `line`, or null. */
const meets=(way,line)=>{
  let s=0;
  for(let i=1;i<way.length&&s<REACH;i++){
    const a=way[i-1],b=way[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
    for(let k=1;k<line.length;k++){
      const c=line[k-1],d=line[k],ex=d.x-c.x,ez=d.z-c.z,det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;
      const t=((c.x-a.x)*ez-(c.z-a.z)*ex)/det,u=((c.x-a.x)*dz-(c.z-a.z)*dx)/det;
      if(t>=0&&t<=1&&u>=0&&u<=1)return s+t*l;
    }
    s+=l;
  }
  return null;
};
const all={list:[],push(x){this.list.push(x);if(where)console.log(JSON.stringify(x))}};
const sum={drives:0,out:0,late:0,lateAtCrossing:0,lateAway:0,lateLearner:0,green:0,missed:0,coming:0,kerb:0,kerbNear:0,kerbLong:0,lets:0,misplaced:0,touched:0,long:0,longest:0,stood:0,standers:0,dawdled:0,back:0};
for(const route of list){
  const {place,keepClear}=await D.loadScene(route),path=E.decisionPath(place,route,keepClear),ready=withPassedTraffic(withStops(place,route,path),()=>1,path),cum=cumOf(path);
  const road=p=>surfaceAt(place,p.x,p.z)?.kind==='carriageway';
  const crossings=place.crossings.map(c=>{const r=place.roads.find(x=>x.id===c.roadId);return r&&{...at(r.centreline,cumOf(r.centreline),c.along),kind:c.kind}}).filter(Boolean);
  for(const seed of patterns.length?patterns:[null]){
    const on=new Map(),stands=new Map(),kerbs=new Map(),lets=new Map();let carS=0;traffic=null;
    globalThis.__driveTrace=({t,car,actors,everywhere})=>{
      const s=project(path,cum,car.position,Math.max(0,carS-10),carS+40);if(s&&s.d<4)carS=s.s;else{const q=project(path,cum,car.position);if(q)carS=q.s}
      if(traffic)for(const q of traffic.reasons()){const m=/^letting (.*-?[a-z].*)$/.exec(q.why??'');if(m&&route.actors.some(x=>x.id===m[1]&&x.kind==='pedestrian'))lets.set(`${m[1]} ${q.id}`,Math.round(t))}
      for(const a of actors){
        const def=route.actors.find(x=>x.id===a.id);if(def?.kind!=='pedestrian')continue;
        const c=cumOf(a.path);if(a.travelled>=c.at(-1)-.01){on.set(a.id,false);continue}
        const was=on.get(a.id),now=road(a);on.set(a.id,now);
        {const k=kerbs.get(a.id)??{now:0,most:0,from:0,to:0,near:0,nearMost:0};kerbs.set(a.id,k);if(a.atKerb){k.near=Math.hypot(a.x-car.position.x,a.z-car.position.z)<SEEN?k.near+1/60:0;k.nearMost=Math.max(k.nearMost,k.near);k.now+=1/60;if(k.now>k.most){k.most=k.now;k.from=t-k.now;k.to=t}}else k.now=k.near=0}
        if(now&&was!==undefined){
          const k=stands.get(a.id)??{stood:0,dawdled:0};stands.set(a.id,k);
          if(a.speed<STANDS)k.stood+=1/60;else if(a.speed<DAWDLES)k.dawdled+=1/60;
        }
        if(!now||was)continue;
        sum.out++;
        const line=[{x:a.x,z:a.z}];for(let d=.3;a.travelled+d<c.at(-1);d+=.3){const q=at(a.path,c,a.travelled+d);line.push(q);if(!road(q))break}
        const kind=crossings.filter(q=>line.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<5)).map(q=>q.kind)[0]??'none';
        // (At lights: any of the crossing's own not red.)
        const lit=crossings.find(q=>q.kind==='signal'&&line.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<5));
        const go=lit&&lights?.stops.find(l=>l.state!=='red'&&Math.hypot(l.lane.x-lit.x,l.lane.z-lit.z)<LINE&&Math.abs(Math.sin(l.heading)*lit.dx-Math.cos(l.heading)*lit.dz)>.7&&(lit.x-l.lane.x)*Math.sin(l.heading)-(lit.z-l.lane.z)*Math.cos(l.heading)>-2);
        if(go){sum.green++;all.push({route:route.id,seed,who:a.id,t:+t.toFixed(1),x:+a.x.toFixed(1),z:+a.z.toFixed(1),lights:go.state,learner:+car.speed.toFixed(1)})}
        const vehicles=[{id:'learner',speed:car.speed,half:2.15,way:[car.position,...Array.from({length:36},(_,i)=>at(path,cum,carS+2*(i+1)))]},
          ...everywhere().map(v=>({id:v.id,kind:v.kind,speed:v.speed,half:v.halfLength,way:[v.pose.position,...(traffic?.way(v.id)??[])]}))];
        for(const v of vehicles){
          const s=meets(v.way,line);if(s===null||s<v.half||v.speed<.3)continue;
          sum.coming++;
          const room=s-v.half,need=v.speed**2/(2*BRAKING);
          if(need<=room-SHORT)continue;
          all.push({route:route.id,seed,who:a.id,t:+t.toFixed(1),x:+a.x.toFixed(1),z:+a.z.toFixed(1),kind,by:v.id==='learner'?'learner':`${v.kind} ${v.id}`,speed:+v.speed.toFixed(1),room:+room.toFixed(1),needs:+(v.speed**2/2/Math.max(room-SHORT,.1)).toFixed(1),began:was===undefined});
        }
      }
    };
    const r=await D.drive({},null,seed===null?0:D.EVERYDAY,seed??undefined,ready);sum.drives++;
    const asked=ready.challenges.reduce((n,c)=>n+c.stages.length,0);if(r.pauses.length<asked||!r.result?.passed){sum.missed++;all.push({route:route.id,seed,questions:`${r.pauses.length} of ${asked}`,passed:!!r.result?.passed,heldBy:r.heldBy})}
    for(const q of r.pauses)if(q.at.place.when&&!q.at.challenge.passed){const m=D.misplaced(q);if(m){sum.misplaced++;all.push({route:route.id,seed,misplaced:m})}}
    if(r.metWho.length||r.redRun){sum.touched++;all.push({route:route.id,seed,met:r.metWho[0]??'',red:r.redRun})}
    if(r.longestStand>47){sum.long++;all.push({route:route.id,seed,stand:+r.longestStand.toFixed(0),at:r.standAt})}
    sum.longest=Math.max(sum.longest,r.longestStand);
    for(const [id,k] of kerbs)if(k.most>5){
      sum.kerb=Math.max(sum.kerb,k.most);sum.kerbNear=Math.max(sum.kerbNear,k.nearMost);if(k.nearMost>15)sum.kerbLong++;
      all.push({route:route.id,seed,who:id,atKerb:+k.most.toFixed(0),carNear:+k.nearMost.toFixed(0),from:+k.from.toFixed(0),asked:r.pauses.filter(p=>p.t>=k.from-.1&&p.t<=k.to+1).map(p=>`${p.at.challenge.id}/${p.at.stage.id}`)});
    }
    for(const [who,at] of lets){sum.lets++;all.push({route:route.id,seed,lets:who,t:at})}
    for(const [id,k] of stands){sum.stood+=k.stood;sum.dawdled+=k.dawdled;if(k.stood>.5){sum.standers++;all.push({route:route.id,seed,who:id,stood:+k.stood.toFixed(1)})}else if(k.dawdled>1)all.push({route:route.id,seed,who:id,dawdled:+k.dawdled.toFixed(1)})}
  }
}
// (Turned back on themselves on their way, by more than 120 degrees.)
for(const r of list)for(const a of r.actors)if(a.kind==='pedestrian')for(let i=2;i<a.path.length;i++){const [p,q,s]=a.path.slice(i-2),d=Math.atan2(q.x-p.x,q.z-p.z)-Math.atan2(s.x-q.x,s.z-q.z);if(Math.cos(d)<-.5){sum.back++;all.push({route:r.id,who:a.id,back:i})}}
const late=all.list.filter(x=>x.by),each=l=>new Set(l.map(x=>`${x.route} ${x.seed} ${x.who} ${x.t}`)).size,others=late.filter(x=>x.by!=='learner');
Object.assign(sum,{late:each(others),lateAtCrossing:each(others.filter(x=>x.kind!=='none')),lateAway:each(others.filter(x=>x.kind==='none')),lateLearner:each(late.filter(x=>x.by==='learner'))});
if(out)fs.writeFileSync(out,JSON.stringify({sum,all:all.list}));
console.log(`${sum.drives} drives, out into the road ${sum.out} times, something on the move coming to where they cross ${sum.coming} times: ${sum.late} with everyday traffic that could not stop at ${BRAKING} m/s² (${sum.lateAtCrossing} at a crossing, ${sum.lateAway} away from one), ${sum.lateLearner} with the learner's car; ${sum.green} at lights not red for the traffic; stood in the road ${sum.standers} (${sum.stood.toFixed(0)} s in all), dawdled ${sum.dawdled.toFixed(0)} s, turned back ${sum.back}; waited at the kerb ${sum.kerb.toFixed(0)} s at most, ${sum.kerbNear.toFixed(0)} s with the car within ${SEEN} m (over 15 s: ${sum.kerbLong}), let over by traffic where there is no crossing ${sum.lets} times; ${sum.missed} drives with a question that never came, ${sum.misplaced} questions with their road user out of place, ${sum.touched} drives with one touched by the traffic or a red light run, ${sum.long} with the car stood over 47 s (longest ${sum.longest.toFixed(0)} s)`);
process.exit(0);
