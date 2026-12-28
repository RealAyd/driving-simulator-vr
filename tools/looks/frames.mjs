// Every question's picture worked out without drawing it: whether the one asked about can be seen, how large, and what stands
// before the car. For all routes in minutes, to know where to look (questions.cjs draws them).
//   node tools/looks/frames.mjs <route ids|all> [--part 1/4] [--json file] [--screen upright|side] [--later]
// --later: for one hidden by a building, the first point further along its way (`when`) where it is seen, and how long before it is in
// the car's way.
// --drive: each question's scene as a whole drive comes to it (no everyday traffic), not as the route has it written: a person set going
// early is further on. All routes: about 25 minutes in four parts.
// --keep <folder>: each question's scene kept there, for again.mjs to work the cameras out again in a minute.
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {groundRound,lens,measure,screens} from './picture.mjs';
import {engine} from '../centres/draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},out=arg('--json'),[part,of]=arg('--part','1/1').split('/').map(Number),only=arg('--screen'),keep=arg('--keep');
if(keep)fs.mkdirSync(keep,{recursive:true});
const values=new Set([arg('--part'),out,only,keep]),ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&!values.has(a)).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/looks/frames.mjs <route ids|all> [--part 1/4] [--json file] [--screen upright|side] [--keep folder]');process.exit(1)}
const E=await engine(),L=E.L;
const {ALL_ROUTES}=await L('/src/decision/routes/index.ts'),F=await L('/src/decision/framing.ts'),{DecisionRunner}=await L('/src/decision/runner.ts'),{rightWays,ringWays,routeParking}=await L('/src/decision/plan.ts');
const {LEARNER_CAR}=await L('/src/vehicle/kinematics.ts'),{PassingVehicle}=await L('/src/actors/passingVehicle.ts'),{ownWays}=await L('/src/actors/ownWays.ts'),{withStops}=await L('/src/decision/stopLines.ts'),{actorDefs}=await L('/src/decision/actors.ts');
const {TrafficSignals}=E,{polesOf}=await L('/src/world/lightView.ts'),{surfaceAt,insidePolygon}=await L('/src/world/roadGeometry.ts'),{layoutCrowd,personPose}=await L('/src/world/crowd.ts');
const rows=[],kept=[],near=(list,p,far)=>list.reduce((b,t)=>{const d=Math.hypot(t.x-p.x,t.z-p.z);return d<far&&(!b||d<b.d)?{t,d}:b},null)?.t??null;
for(const written of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id)).filter((_,i)=>i%of===part-1)){
  const S=await E.loadScene(written),P=S.place,path=E.decisionPath(P,written,S.keepClear);if(!path)continue;
  const r=withStops(P,written,path); // (Stood at its lines, as the app has it.)
  const stops=new TrafficSignals(P).stops,plan=polesOf(P),poles=[...plan.primaries,...plan.secondaries.filter(p=>!p.on)].map(p=>{const front=s=>({x:-Math.sin(s.heading),z:Math.cos(s.heading)});return {id:`signal-${p.on===undefined?'light':'secondary'}-${p.stop.id}`,x:p.x,z:p.z,faces:[front(p.stop),...plan.secondaries.filter(q=>q.on&&q.on===p.stop&&p.on===undefined).map(q=>front(q.stop))]}});
  const learner=()=>({pose:{position:{x:0,y:0,z:0},heading:0},halfWidth:.9,halfLength:2.15,speed:0}),actors=new Map(ownWays(P,actorDefs(r)).map(d=>[d.id,new PassingVehicle(d,learner)]));
  for(const a of actors.values())a.goneAtEnd=!r.actors.find(x=>x.id===a.id)?.parks;
  let car={x:0,z:0,heading:0,speed:0,steerAngle:0};
  const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>car,actor:id=>actors.get(id),setSignal(){},say(){},freeze(){},paused(){},finished(){},signals:()=>stops,
    lightHead:at=>near(poles,near(stops.map(s=>s.lane),at,12)??at,14)},ringWays(P,path),rightWays(P,path));
  const fixed=[...F.tallThings(P,S.layout,S.signs),...F.lightsInTheWay(poles),...F.inTheWay([...S.kerb,...routeParking(r)].map(c=>({...c,height:1.5}))),...F.inTheWay(layoutCrowd(P,S.layout,S.signs).map(p=>({...personPose(p,20),out:`person-${p.id}`,halfWidth:.25,halfLength:.25,height:1.75})))];
  // (Who is where when each question comes, on a drive.)
  let come=null;
  if(process.argv.includes('--drive')){const D=await L('/tests/unit/decisionDrive.ts');come=new Map((await D.drive({},null,0,undefined,written)).pauses.map(p=>[`${p.at.challenge.id}/${p.at.stage.id}`,p]))}
  // (For parked.mjs, in the car's frame, every 2 m: the learner's way ahead, and the way its question's road user comes, up to it.)
  const every=(line,from,to)=>{const out=[];let d=0;for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],l=Math.hypot(b.x-a.x,b.z-a.z);for(let k=Math.max(Math.ceil(d/2)*2,Math.ceil(from/2)*2);l>0&&k<=Math.min(d+l,to);k+=2)out.push({x:a.x+(b.x-a.x)*(k-d)/l,z:a.z+(b.z-a.z)*(k-d)/l});d+=l}return out};
  const ways=(pl,s)=>{
    const C=Math.cos(car.heading),D=Math.sin(car.heading),own=p=>{const x=p.x-car.x,z=p.z-car.z;return {x:+(x*C+z*D).toFixed(1),z:+(-x*D+z*C).toFixed(1)}};
    const ahead=every(path,s,s+40).map(own),who=pl.when&&r.actors.find(a=>a.id===pl.when.actor),way=who&&who.kind!=='pedestrian'?every(who.path,0,1e4).map(own):[],met=way.findIndex(p=>ahead.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<2));
    return {ahead,...(met>0?{comes:way.slice(Math.max(0,met-40),met+1)}:{})};
  };
  r.challenges.forEach((c,ci)=>{for(const st of c.stages){
    const pl=c.place[st.id],met=come?.get(`${c.id}/${st.id}`);if(come&&!met){console.log(`${r.id} ${c.id}/${st.id}: never asked`);continue}
    runner.begin(ci);runner.stage=st.id;runner.only=null;
    const s=runner.s(pl.pause.at);car={...runner.poseAt(s),speed:pl.pause.kind==='moving'?6:0,steerAngle:0};runner.assist.placedAt(s);
    for(const a of actors.values()){a.setTiming(1e9);a.reset();a.shownWaiting=false}
    for(const q of c.starts){const a=actors.get(q.actor);if(a&&r.actors.find(x=>x.id===q.actor)?.waits)a.shownWaiting=true}
    if(pl.when&&!met){const a=actors.get(pl.when.actor);if(a){a.setTiming(0);a.reset();a.startFrom(runner.mark(pl))}}
    if(met){car={x:met.car.position.x,z:met.car.position.z,heading:met.car.heading,speed:met.car.speed,steerAngle:0};runner.assist.placedAt(runner.s(pl.pause.at));
      for(const [id,q] of Object.entries(met.actors)){const a=actors.get(id),t=met.own.find(o=>o.id===id)?.travelled;if(a&&q.present&&t!==undefined){a.setTiming(0);a.reset();a.startFrom(t)}}}
    const seenFrom=()=>{
      const sub=runner.subject();if(!sub||sub.up)return null;
      const sees=F.fromCar({position:{x:car.x,y:0,z:car.z},heading:car.heading},sub,fixed);
      return Object.values(screens(pl.panel)).every(({w,h,free})=>{const u=lens(w,h),q=F.frameQuestion(pl.frame,sees.subject,free,u,sees.tall,F.bareRound(P,{position:{x:car.x,y:0,z:car.z},heading:car.heading}));return !!q&&!F.standsBetween(F.shotEye(q),{x:sees.subject.at.x,y:.85,z:sees.subject.at.z},sees.tall.filter(t=>!t.thin&&!t.small))});
    };
    const subject=runner.subject();if(!subject)continue;
    const user=!subject.up,gone=user&&!!subject.gone||user&&pl.when&&(()=>{const a=actors.get(pl.when.actor).pose.position;return Math.hypot(a.x-subject.at.x,a.z-subject.at.z)>1.5})();
    const seen=F.fromCar({position:{x:car.x,y:0,z:car.z},heading:car.heading},subject,[...fixed,...F.inTheWay([...actors.values()].filter(a=>a.present).map(p=>({x:p.pose.position.x,z:p.pose.position.z,heading:p.pose.heading,...p.size,height:1.65})))]);
    const bare=F.bareRound(P,{position:{x:car.x,y:0,z:car.z},heading:car.heading});
    const scene={subject:seen.subject,tall:seen.tall,ground:groundRound(S.place,car,surfaceAt,insidePolygon)};
    // (For parked.mjs: the parked cars further off than `fromCar` looks, in its frame.)
    const C=Math.cos(car.heading),D=Math.sin(car.heading),far=[...S.kerb,...routeParking(r)].flatMap(c=>{const x=c.x-car.x,z=c.z-car.z,d=Math.hypot(x,z);return d<45||d>80?[]:F.inTheWay([{...c,x:x*C+z*D,z:-x*D+z*C,heading:c.heading-car.heading,height:1.5}])});
    if(keep)kept.push({route:r.id,scenario:c.id,stage:st.id,safe:st.safe,...(/^moving off/i.test(c.title)?{off:true}:{}),...ways(pl,s),gone:!!gone,frame:pl.frame,...(pl.panel?{panel:pl.panel}:{}),subject:seen.subject,tall:seen.tall,far,ground:scene.ground.cells});
    for(const [name,{w,h,free}] of Object.entries(screens(pl.panel))){
      if(only&&only!==name)continue;
      const usual=lens(w,h),t0=performance.now(),shot=F.frameQuestion(pl.frame,seen.subject,free,usual,seen.tall,bare),ms=Math.round(performance.now()-t0),use=shot??F.ownShot(pl.frame),l=F.lensOf(use,usual),e=F.shotEye(use),at=seen.subject.at,[lo,hi]=seen.subject.up??[.1,1.6];
      const on=p=>F.onScreen(e,use.look,p,l),inside=q=>!!q&&q.x>=free.left&&q.x<=free.right&&q.y>=free.bottom&&q.y<=free.top,mid={x:at.x,y:(lo+hi)/2,z:at.z},a=on({...at,y:lo}),b=on({...at,y:hi});
      // (As it is drawn: without what is left out of it.)
      const left=F.leaveOut(use,seen.subject,free,usual,seen.tall),drawn=seen.tall.filter(t=>!left.has(t.out)&&!left.has(t.back));
      const others=drawn.filter(t=>!t.small||Math.hypot(t.x-at.x,t.z-at.z)>1&&Math.hypot(t.x,t.z)>1),by=(p,k)=>F.standsBetween(e,p,others.filter(t=>k==='solid'?!t.thin&&!t.small&&!t.leaves&&!t.low:t[k]));
      const body=[-1,1].flatMap(x=>[-2,0,2].map(z=>({x:x*.7,y:.9,z})));
      const marks=[...!shot?['no camera']:[],...!inside(on(mid))?['out']:[],...by(mid,'solid')?['behind a building']:[],...by(mid,'leaves')?['behind a tree']:[],...by(mid,'small')?['behind a sign, person or vehicle']:[],...by({x:0,y:1.2,z:0},'solid')?['car hidden']:[],...body.filter(p=>by(p,'small')).length>1?['something before the car']:[],...body.filter(p=>by(p,'thin')).length>1?['a post before the car']:[],...seen.subject.into&&!inside(on({x:seen.subject.into.x,y:.3,z:seen.subject.into.z}))?['road turned into not in it']:[]];
      const px=a&&b?Math.round((b.y-a.y)*h/2):0,down=Math.atan2(e.y-use.look.y,Math.hypot(use.look.x-e.x,use.look.z-e.z)),sky=(free.top-Math.tan(down)/Math.tan(l.halfUp))/(free.top-free.bottom);
      if(user&&px<12)marks.push('small');
      // (A car that waits, which the words speak of: "the black car on Hawthorn Road was held at red".)
      for(const id of new Set(c.starts.map(x=>x.actor))){const d=r.actors.find(x=>x.id===id),v=actors.get(id);if(!d?.waits||!v||user&&pl.when?.actor===id||!`${pl.state} ${st.explain??''}`.includes(d.name))continue;
        const o=v.pose.position,p={...F.fromCar({position:{x:car.x,y:0,z:car.z},heading:car.heading},{at:{x:o.x,z:o.z},meets:{x:o.x,z:o.z},way:[]},[]).subject.at,y:.9};
        if(!inside(on(p)))marks.push('a waiting car spoken of is not in it');else if(by(p,'solid'))marks.push('a waiting car spoken of is behind a building')}
      const own=[-.95,.95].flatMap(x=>[-2.25,2.25].flatMap(z=>[0,1.8].map(y=>on({x,y,z})))).filter(Boolean),X=own.map(q=>q.x),Y=own.map(q=>q.y),carPx=Math.round((Math.max(...X)-Math.min(...X))*w/2),q=on({x:at.x,y:lo+.2,z:at.z});
      if(user&&!gone&&q&&q.x>Math.min(...X)&&q.x<Math.max(...X)&&q.y>Math.min(...Y)&&q.y<Math.max(...Y))marks.push('behind the learner\'s car');
      if(process.argv.includes('--later')&&name==='upright'&&user&&!gone&&marks.includes('behind a building')){
        const a=actors.get(pl.when.actor),m0=runner.mark(pl);let said='nowhere further on';
        for(let m=m0+1;m<m0+40;m++){a.reset();a.startFrom(m);const left=runner.judged()?.seconds;if(left===undefined)break;if(seenFrom()){const q=a.pose.position;said=`seen from p(${q.x.toFixed(1)},${q.z.toFixed(1)}), ${left.toFixed(1)} s before the car's way`;break}}
        console.log(`${r.id} ${c.id}/${st.id}: ${said}`);a.reset();a.startFrom(m0);
      }
      if(process.argv.includes('--later')&&name==='upright'&&user&&!gone&&pl.pause.kind==='moving'&&marks.includes('behind a building')){
        let said='nowhere nearer';const was=car;
        for(let d=2;d<40;d+=2){car={...runner.poseAt(s+d),speed:6,steerAngle:0};runner.assist.placedAt(s+d);if(seenFrom()){said=`seen by the car from p(${car.x.toFixed(1)},${car.z.toFixed(1)}), ${d} m on`;break}}
        console.log(`${r.id} ${c.id}/${st.id}: ${said}`);car=was;runner.assist.placedAt(s);
      }
      rows.push({route:r.id,scenario:c.id,stage:st.id,screen:name,about:user?gone?'gone':'user':subject.up[0]>1?'lights':'place',px,carPx,far:Math.round(Math.hypot(at.x,at.z)),sky:+sky.toFixed(2),lens:Math.round(l.halfAcross*360/Math.PI),yaw:use.yaw,pitch:use.pitch,back:use.back,ms,...measure(F,{...scene,tall:drawn},use,free,usual),marks});
    }
  }});
  if(keep){fs.writeFileSync(`${keep}/${r.id}.json.gz`,gzipSync(kept.map(x=>JSON.stringify(x)).join('\n'),{level:3}));kept.length=0}
}
if(out)fs.writeFileSync(out,rows.map(x=>JSON.stringify(x)).join('\n')+'\n');
for(const x of rows)if(x.marks.length)console.log(`${x.route} ${x.scenario}/${x.stage} [${x.screen}, ${x.about}] ${x.marks.join(', ')} (${x.px} px, ${x.far} m off)`);
const n=new Map();for(const x of rows)for(const m of x.marks){const k=`${x.screen} ${x.about}: ${m}`;n.set(k,(n.get(k)??0)+1)}
console.log(`${rows.length} pictures`);for(const [k,v] of [...n].sort())console.log(v,k);
await E.vite.close();process.exit(0);
