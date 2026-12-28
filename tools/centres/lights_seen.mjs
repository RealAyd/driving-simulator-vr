// What a learner sees of the lights at every question of a scenario with lights: at least one light of the car's own set, facing it,
// with nothing before its lit lamp, in the colour the words say; from the driver's seat, and in the question's picture on a phone held
// upright and on its side (the cameras frames.mjs works out). Nothing is drawn. Changes nothing.
//
//   node tools/centres/lights_seen.mjs <route ids|all> [--part 1/4] [--list] [--json file]
import fs from 'node:fs';
import {lens,screens} from '../looks/picture.mjs';
import {engine} from './draft/lib.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i<0?d:process.argv[i+1]},[part,of]=arg('--part','1/1').split('/').map(Number),out=arg('--json'),LIST=process.argv.includes('--list');
const ids=process.argv.slice(2).filter(a=>!a.startsWith('--')&&a!==arg('--part')&&a!==out).flatMap(a=>a.split(','));
if(!ids.length){console.log('node tools/centres/lights_seen.mjs <route ids|all> [--part 1/4] [--list] [--json file]');process.exit(1)}
const E=await engine(),L=E.L,{ALL_ROUTES}=await L('/src/decision/routes/index.ts'),F=await L('/src/decision/framing.ts'),{DecisionRunner}=await L('/src/decision/runner.ts'),{ringWays,routeParking}=await L('/src/decision/plan.ts');
const {LEARNER_CAR}=await L('/src/vehicle/kinematics.ts'),{PassingVehicle}=await L('/src/actors/passingVehicle.ts'),{ownWays}=await L('/src/actors/ownWays.ts'),{withStops}=await L('/src/decision/stopLines.ts'),{actorDefs}=await L('/src/decision/actors.ts');
const {TrafficSignals}=E,{lightWays}=await L('/src/world/lightView.ts'),{onRoad}=await L('/src/world/roadGeometry.ts'),{onCrossing}=await L('/src/world/zebraBeacons.ts'),{SHOWS,planSignalPoles,solidWidth}=await L('/src/world/signalLights.ts');
/** The lamps' heights (signalLights.ts), the driver's eye in the car (right of its middle, behind it, up), how far round and up a driver
 * sees without turning the head, and how far off a lamp is still read (metres). */
const LAMP={red:2.85,amber:2.55,green:2.25},SEAT={x:.35,y:1.2,z:.2},ROUND=Math.tan(50*Math.PI/180),UP=Math.tan(28*Math.PI/180),FAR=90;
/** A lamp in the picture is this many points across at least. */
const PIXELS=1.2,READ=4;
const rows=[],near=(list,p,far)=>list.reduce((b,t)=>{const d=Math.hypot(t.x-p.x,t.z-p.z);return d<far&&(!b||d<b.d)?{t,d}:b},null)?.t??null;
for(const written of ALL_ROUTES.filter(r=>(ids.includes('all')||ids.includes(r.id))&&r.challenges.some(c=>c.lights)).filter((_,i)=>i%of===part-1)){
  const S=await E.loadScene(written),P=S.place,path=E.decisionPath(P,written,S.keepClear);if(!path){console.log(`${written.id}: no way planned`);continue}
  const r=withStops(P,written,path),signals=new TrafficSignals(P),stops=signals.stops,plan=planSignalPoles(stops,(x,z)=>onRoad(P,x,z),onCrossing(P),lightWays(P,path)),poles=[...plan.primaries,...plan.secondaries.filter(p=>!p.on)].map(p=>({x:p.x,z:p.z}));
  // (The plan's stops are another run of the same lights.)
  const live=new Map(stops.map(s=>[s.id,s])),heads=[...plan.primaries.map(p=>({...p,near:true})),...plan.secondaries].map(p=>({x:p.x,z:p.z,near:!!p.near,shows:p.shows??SHOWS,stop:live.get(p.stop.id)})).filter(h=>h.stop);
  const learner=()=>({pose:{position:{x:0,y:0,z:0},heading:0},halfWidth:.9,halfLength:2.15,speed:0}),actors=new Map(ownWays(P,actorDefs(r)).map(d=>[d.id,new PassingVehicle(d,learner)]));
  for(const a of actors.values())a.goneAtEnd=!r.actors.find(x=>x.id===a.id)?.parks;
  let car={x:0,z:0,heading:0,speed:0,steerAngle:0};
  const runner=new DecisionRunner(r,path,LEARNER_CAR,{car:()=>car,actor:id=>actors.get(id),setSignal(){},say(){},freeze(){},paused(){},finished(){},signals:()=>stops,lightHead:at=>near(poles,near(stops.map(s=>s.lane),at,12)??at,14)},ringWays(P,path));
  const fixed=[...F.tallThings(P,S.layout,S.signs),...F.lightsInTheWay(poles),...F.inTheWay([...S.kerb,...routeParking(r)].map(c=>({...c,height:1.5})))];
  r.challenges.forEach((c,ci)=>{if(!c.lights)return;for(const st of c.stages){
    const pl=c.place[st.id],words=/\b(?:are|is|at|on|to|turned|gone|stay) (red|green|amber)\b(?! [A-Z])/.exec(pl.state)?.[1]??null;
    runner.begin(ci);runner.stage=st.id;runner.only=null;
    const s=runner.s(pl.pause.at);car={...runner.poseAt(s),speed:pl.pause.kind==='moving'?6:0,steerAngle:0};runner.assist.placedAt(s);
    for(const a of actors.values()){a.setTiming(1e9);a.reset();a.shownWaiting=false}
    for(const q of c.starts){const a=actors.get(q.actor);if(a&&r.actors.find(x=>x.id===q.actor)?.waits)a.shownWaiting=true}
    if(pl.when){const a=actors.get(pl.when.actor);if(a){a.setTiming(0);a.reset();a.startFrom(runner.mark(pl))}}
    // (At the stop the question comes once they have changed: runner.ts redNow.)
    const colour=pl.lights==='red'&&pl.pause.kind==='moving'?'red':'green';
    signals.hold(c.lights,colour==='red'?'red':c.lightsAll?'all-green':'green',[],true);
    const pose={position:{x:car.x,y:0,z:car.z},heading:car.heading},local=p=>F.fromCar(pose,{at:{x:p.x,z:p.z},meets:{x:p.x,z:p.z},way:[]},[]).subject.at;
    const fx=Math.sin(car.heading),fz=-Math.cos(car.heading),at=near(stops.map(q=>({x:q.lane.x,z:q.lane.z,q})),c.lights,15)?.q??null;
    // (The one there for the way the car comes: the nearest may be the other way's, the two green together.)
    const own=at&&Math.cos(at.heading-car.heading)<.5?near(stops.filter(q=>q.group===at.group&&Math.cos(q.heading-car.heading)>.5).map(q=>({x:q.lane.x,z:q.lane.z,q})),c.lights,30)?.q??at:at;
    const past=(c.lights.x-car.x)*fx+(c.lights.z-car.z)*fz<-1;
    const subject=runner.subject(),row={route:r.id,scenario:c.id,stage:st.id,kind:pl.pause.kind,past,words,colour,x:+car.x.toFixed(1),z:+car.z.toFixed(1),own:own?.id??null,turned:own?+(Math.cos(own.heading-car.heading)).toFixed(2):null,state:pl.state,far:+Math.hypot(c.lights.x-car.x,c.lights.z-car.z).toFixed(0)};
    rows.push(row);if(!own||!subject){row.why='no lights there';continue}
    const seen=F.fromCar(pose,subject,[...fixed,...F.inTheWay([...actors.values()].filter(a=>a.present).map(p=>({x:p.pose.position.x,z:p.pose.position.z,heading:p.pose.heading,halfWidth:p.size.halfWidth,halfLength:p.size.halfLength,height:p.size.height??1.6})))]);
    // The heads of the set that face the car, or the way it came to them.
    const mine=heads.filter(h=>h.stop.group===own.group&&Math.cos(h.stop.heading-own.heading)>.7).map(h=>({...h,at:local(h),lit:h.stop.state,back:local({x:h.x-Math.sin(h.stop.heading),z:h.z+Math.cos(h.stop.heading)})}));
    const see=(eye,shows,out=new Set(),pixels=null)=>mine.map(h=>{
      const p={x:h.at.x,y:LAMP[h.lit]??2.55,z:h.at.z},to={x:p.x-eye.x,z:p.z-eye.z},d=Math.hypot(to.x,to.z),n={x:h.back.x-h.at.x,z:h.back.z-h.at.z};
      const sx=h.at.x-SEAT.x,sz=h.at.z,hood=-(sx*n.x+sz*n.z)/Math.hypot(sx,sz)<h.shows,why=hood||-(to.x*n.x+to.z*n.z)/d<.25?'its side or back':shows(p,d)??(F.standsBetween(eye,p,seen.tall.filter(t=>!out.has(t.out)&&Math.hypot(t.x-p.x,t.z-p.z)>.6&&Math.hypot(t.x-eye.x,t.z-eye.z)>.6))?'behind something':null);
      // (What is before it: the nearest of what a ray to it meets.)
      const by=why==='behind something'?seen.tall.filter(t=>!out.has(t.out)&&Math.hypot(t.x-p.x,t.z-p.z)>.6&&Math.hypot(t.x-eye.x,t.z-eye.z)>.6&&F.standsBetween(eye,p,[t])).map(t=>t.says?'sign':t.faces?'light':t.leaves?'tree':t.sign?'plate':t.thin?'post':t.out?'user':'building'):[];
      return {near:h.near,d:+d.toFixed(0),lit:h.lit,why,px:pixels?+pixels(p,d,-(to.x*n.x+to.z*n.z)/d).toFixed(1):null,faces:+(-(to.x*n.x+to.z*n.z)/d).toFixed(2),x:+h.x.toFixed(1),z:+h.z.toFixed(1),...(by.length?{by:[...new Set(by)].join('+')}:{})};
    });
    const judge=list=>{const ok=list.find(h=>!h.why);return !list.length?'none faces the car':!ok?[...new Set(list.map(h=>h.why))].join(', '):words&&!list.some(h=>!h.why&&h.lit===words)?`shows ${ok.lit}, said ${words}`:null};
    row.driver=judge(see(SEAT,(p,d)=>{const f=-(p.z-SEAT.z),x=Math.abs(p.x-SEAT.x);return f<=0||x>f*ROUND?'to the side':(p.y-SEAT.y)>f*UP?'over the roof':d>FAR?'far':null}));
    const bare=F.bareRound(P,pose);
    for(const [name,{w,h,free}] of Object.entries(screens(pl.panel))){
      const usual=lens(w,h),shot=F.frameQuestion(pl.frame,seen.subject,free,usual,seen.tall,bare)??F.ownShot(pl.frame),l=F.lensOf(shot,usual),e=F.shotEye(shot),out=F.leaveOut(shot,seen.subject,free,usual,seen.tall);
      // (Across, the lamp and the solid part of its glow, in the phone's own points; the best it can be read by: lit as the words say, and the largest.)
      const px=(p,d,faces=1)=>{const far=Math.hypot(d,p.y-e.y);return solidWidth(far,faces)/far/Math.tan(l.halfAcross)*w/2};
      const list=see(e,(p,d)=>{const q=F.onScreen(e,shot.look,p,l);return !q||q.x<free.left||q.x>free.right||q.y<free.bottom||q.y>free.top?'out of the picture':px(p,d)<PIXELS?'too small':null},out,px);
      row[name]=judge(list);row[`${name}Heads`]=list.sort((a,b)=>b.px-a.px);row[`${name}Px`]=Math.max(0,...list.filter(h=>!h.why&&(!words||h.lit===words)).map(h=>h.px));row[`${name}Fov`]=+(l.halfAcross*360/Math.PI).toFixed(0);
    }
    if(LIST&&(row.driver||row.upright||row.side))console.log(`${r.id} ${c.id}/${st.id} p(${row.x},${row.z})${past?' past them':''} [${words??'-'}] seat: ${row.driver??'seen'} | upright: ${row.upright??'seen'} | side: ${row.side??'seen'} | ${row.far} m ${pl.state}`);
  }});
}
if(out)fs.writeFileSync(out,JSON.stringify(rows));
const before=rows.filter(x=>!x.past),n=(k,q=before.filter(x=>x.words))=>q.filter(x=>x[k]||x.why).length,said=before.filter(x=>x.words);
console.log(`${new Set(rows.map(x=>x.route+x.scenario)).size} scenarios with lights, ${rows.length} questions; ${said.length} say what the lights show, before they are passed: not seen from the seat ${n('driver')}, in the picture upright ${n('upright')}, on its side ${n('side')}; of all ${before.length} before they are passed ${n('driver',before)}, ${n('upright',before)}, ${n('side',before)}; ${said.filter(x=>(x.sidePx??0)<READ).length} of the ${said.length} under ${READ} points across on its side`);
await E.vite.close();process.exit(0);
