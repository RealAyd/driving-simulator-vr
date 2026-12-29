import type {Pose,Road,Vec2} from '../../src/contracts';
import {EventLog} from '../../src/app/eventLog';
import {DIFFICULTIES} from '../../src/app/difficulty';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {giveWayLines,goesInFront,type GiveWayLine} from '../../src/assessment/giveWayLines';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {Examiner} from '../../src/test/examiner';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {kerbPosition,type ManoeuvreKind} from '../../src/test/manoeuvres';
import {atRedLight,judgePullUp,junctionPoints,stopPlace} from '../../src/test/pullUp';
import {ownWay} from '../../src/test/ownWay';
import {routeLanePath} from '../../src/test/routePath';
import {SHOW_ME,TELL_ME,pick} from '../../src/test/vehicleChecks';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {boxesOverlap,type Box} from '../../src/world/obstacles';
import {pointToBox} from '../../src/world/collisions';
import {roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {forAnotherRoad} from '../../src/world/trafficSignals';
import {drivingView} from '../../src/world/roundabouts';
import type {FreeDrivePlace} from '../unit/freeDrivePlace';

/**
 * A whole mock test driven from its start to its end by a careful learner, as the app gives it (main.ts): its examiner, its
 * marking, its traffic and lights, its steering help on the real car. The driver keeps under the limit, brakes for lines, lights
 * and whoever is in front, gives way with room to spare, looks round and signals as the marking wants, does the manoeuvres asked
 * for and pulls up at the end. It should come out with a clean sheet: whatever is marked is looked into (mockTests.test.ts).
 */

const HALF_W=.9,HALF_L=2.1,FRONT=2.1,DT=1/30;
const fwd=(h:number)=>({x:Math.sin(h),z:-Math.cos(h)});
export interface Said{t:number;text:string;ahead:number|null;turn:string}
export interface Mark{t:number;rule:string;severity:string;text:string;where:string;doing:string;near:string}
export interface MockDrive{
  centre:string;seed:number;outcome:string;seconds:number;metres:number;
  directions:Said[];marks:Mark[];
  /** Told a new way, having gone another. */
  redirected:string[];
  /** Stood for over a minute: where, and what for. */
  stood:string[];
  /** Off the road, or into something. */
  off:string[];hit:string[];
  manoeuvres:string[];
  /** Where it pulled up at the end, and how long after it was asked (metres). */
  end:string;notes:string[];
}

export function driveMock(fd:FreeDrivePlace,seed:number,options:{seconds?:number;watch?:(s:{t:number;car:VehicleState;indicator:string;why:string;phase:string;traffic:TrafficCar[];reasons:Map<string,string>})=>void}={}):MockDrive{
  const {place,net,kerb,obstacles}=fd,level=DIFFICULTIES.standard,limitS=options.seconds??1500;
  let time=0,finished=false;
  const events=new EventLog(()=>time);
  let car:VehicleState={position:{...fd.start.position},heading:fd.start.heading,speed:0,steerAngle:0},indicator:'off'|'left'|'right'='off',reverse=false;
  const signals=fd.signals(),t0=level.traffic;
  const traffic=place.streetParking>0?new Traffic(place,{count:t0.cars+t0.buses+t0.cycles,buses:t0.buses,cycles:t0.cycles,busStops:fd.busStops,parked:kerb,learner:()=>({pose:car as Pose,speed:car.speed}),
    signals:()=>signals?.stops??[],oncoming:false,careful:false,motorbikes:true,seed}):null;
  const vehicles=():TrafficCar[]=>(traffic?.cars??[]).filter(c=>c.visible);
  let seen:Array<{x:number;z:number;heading:number;speed:number}>=[];
  const out:MockDrive={centre:fd.centre,seed,outcome:'',seconds:0,metres:0,directions:[],marks:[],redirected:[],stood:[],off:[],hit:[],manoeuvres:[],end:'',notes:[]};
  const roadAt=(x:number,z:number)=>{let b:{name:string;d:number}|null=null;for(const r of place.roads){const d=sampleRoad(r,x,z).distance;if(!b||d<b.d)b={name:r.name??r.id,d}}return b!.name};
  const where=()=>`p(${car.position.x.toFixed(0)},${car.position.z.toFixed(0)}) ${roadAt(car.position.x,car.position.z)}`;
  // (As the app has it, main.ts.)
  const surfaceOf=(x:number,z:number)=>{const k=surfaceAt(place,x,z)?.kind??'none';return k==='island'?'none':k};
  const marks=new MockTestAssessor({location:place,events,now:()=>time,traffic:()=>seen,parked:kerb,signals:()=>signals?.stops??[],
    learner:()=>({pose:car as Pose,speed:car.speed,indicator,surface:surfaceOf(car.position.x,car.position.z)})});
  const onRoad=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
  const showMe=pick(SHOW_ME,Math.floor(seed/7)),tellMe=pick(TELL_ME,seed);
  let assist:SteeringAssist|null=null;const after=new FreeDriveAssist(net,kerb,LEARNER_CAR);
  const kinds:ManoeuvreKind[]=[...(seed%3===0?['emergency-stop' as const]:[]),seed%2===0?'parallel-park' as const:'pull-up-right' as const];
  const standing=[...kerb,...fd.furniture],routeOf=()=>ownWay(place,routeLanePath(examiner.legs,standing,drivingView(place).junctions,onRoad),standing);
  const examiner:Examiner=new Examiner(net,()=>{
    const f=fwd(car.heading),{x,z}=car.position;
    const blocked=vehicles().some(c=>{const dx=c.pose.position.x-x,dz=c.pose.position.z-z,a=dx*f.x+dz*f.z;return a>0&&a<12&&Math.abs(dx*f.z-dz*f.x)<2});
    return {x,z,heading:car.heading,speed:Math.abs(car.speed),blocked,atLights:atRedLight(signals?.stops??[],x,z,car.heading)};
  },{target:level.mockMetres,seed,events,onComplete:()=>{finished=true},listener:marks,tellMe,showMe,askTellMe:q=>examiner.answerTellMe(q.short),
    say:text=>{const s=examiner.steps[examiner.index];out.directions.push({t:+time.toFixed(1),text,ahead:s?+Math.hypot(car.position.x-s.at.x,car.position.z-s.at.z).toFixed(0):null,turn:s?`${s.kind} ${s.turn}${s.exit?` exit ${s.exit}/${s.exits}`:''}`:''})},
    onPlan:()=>{const path=routeOf();if(path.length>1)assist?.setPath(path,car as Pose);assist?.setReversePath(null)},manoeuvres:kinds,
    manoeuvreInput:{location:place,parked:kerb,now:()=>time,learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,indicator}),
      looks:()=>events.events.filter(e=>e.type==='observation.dwell').slice(-40).map(e=>({time:e.time,target:String(e.payload['target'])})),traffic:()=>seen,
      setPath:(forward,back,tight)=>{
        if(forward)assist?.setPath(forward);else if(!back){const path=routeOf();if(path.length>1)assist?.setPath(path,car as Pose)}
        assist?.setReversePath(back,tight?1.6:undefined);
      }}});
  examiner.reset();
  const first=routeOf();if(first.length>1)assist=new SteeringAssist(first,LEARNER_CAR);
  if(!assist){out.outcome='no route';return out}
  const lines=giveWayLines(place),junctions=junctionPoints(place),rings=drivingView(place).junctions.filter(j=>j.id.startsWith('ring-')&&j.radius>=12);
  // ---- The driver ----
  const looks:Array<{at:number;target:string}>=[],look=(targets:string[],from=0,gap=.4)=>targets.forEach((target,i)=>looks.push({at:time+from+i*gap,target}));
  const ALL=['left-shoulder','left-door','interior','right-door','right-shoulder'];
  /** Standing until this time, looking round before moving off. */
  let holdUntil=0,lastMirror=0,stoppedAt:number|null=null,lookedRound=false,nextSignal:{at:number;side:'left'|'right'}|null=null,seenEvents=0;
  let step=-1,stepSignalled=false,own:SteeringAssist|null=null,spot:{x:number;z:number}|null=null,lastSearch=-9,phaseWas='',phaseFrom=0,stoodSince=time,stoodSaid=false,offFor=0,why='',pullUpAt:number|null=null;
  /** Nose to nose in a narrow street: backs a little way, as one of the two must, and waits there. */
  let backing:{from:number}|null=null,backed=-99,outFrom=-99;
  const stopDone=new Set<string>(),stopFor=new Map<string,number>(),hits=new Set<string>(),marked=new Set<string>();
  const leaves=(ring:Vec2,radius:number,a:SteeringAssist,s:number)=>{let on=false;for(let d=0;d<130;d+=1.5){const p=a.pointAt(s+d),r=Math.hypot(p.x-ring.x,p.z-ring.z);if(r<radius)on=true;else if(on)return d}return null};
  /** The first place along the way ahead where pulling up is no fault and nothing is in the way, with the way in to it. */
  const place2=(a:SteeringAssist,s:number):{path:Vec2[];x:number;z:number}|null=>{
    for(let d=Math.max(16,car.speed*car.speed/3+12);d<Math.min(150,a.length-s-1);d+=2){
      const p=a.pointAt(s+d),q=a.pointAt(s+d+1),h=Math.atan2(q.x-p.x,-(q.z-p.z)),k=stopPlace(place,p.x,p.z,h);
      if(!k||k.kerbGap<0||k.rightSide)continue;
      const gap=k.kerbGap-.35,x=p.x-Math.cos(h)*gap,z=p.z-Math.sin(h)*gap;
      const free=(sx:number,sz:number)=>!obstacles.firstCollision({position:{x:sx,y:0,z:sz},heading:h} as Pose,HALF_W+.15,HALF_L+.5)&&!vehicles().some(v=>v.speed<1&&Math.hypot(v.pose.position.x-sx,v.pose.position.z-sz)<7);
      const f=fwd(h);
      // (A metre or two short of it as well: where it really stops.)
      if([1,0,-2].some(e=>judgePullUp(place,junctions,kerb,x+f.x*e,z+f.z*e,h).length)||!free(x,z)||!free(x-f.x*5,z-f.z*5)||surfaceAt(place,x-Math.cos(h)*.7,z-Math.sin(h)*.7)?.kind!=='carriageway')continue;
      const path:Vec2[]=[];let blocked=false;
      for(let e=0;e<=d+3;e+=1.5){const u=a.pointAt(s+e),w=a.pointAt(s+e+1),g=Math.atan2(w.x-u.x,-(w.z-u.z)),b=Math.max(0,Math.min(1,(e-(d-15))/12)),m=b*b*(3-2*b)*gap;const q={x:u.x-Math.cos(g)*m,z:u.z-Math.sin(g)*m};path.push(q);if(e>d-17&&obstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:g} as Pose,HALF_W+.1,HALF_L))blocked=true}
      if(blocked)continue;
      return {path,x,z};
    }
    return null;
  };
  for(;time<limitS&&!finished;time+=DT){
    const {x,z}=car.position,f=fwd(car.heading),v=car.speed,front={x:x+f.x*FRONT,z:z+f.z*FRONT},m=examiner.manoeuvre;
    seen=vehicles().map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed}));
    // What was just asked for.
    for(;seenEvents<events.events.length;seenEvents++){
      const e=events.events[seenEvents]!;
      if(e.type==='examiner.question'&&e.payload['kind']==='show-me')looks.push({at:time+2,target:`control:${showMe.control}`});
      if(e.type==='examiner.redirected')out.redirected.push(`${time.toFixed(0)} s ${where()}, for ${String(e.payload['expected'])}`);
      if(e.type==='examiner.manoeuvre')out.manoeuvres.push(`${String(e.payload['kind'])} ${e.payload['done']?`done, ${String(e.payload['faults'])} faults`:'asked'} ${time.toFixed(0)} s ${where()}`);
      if(e.type==='examiner.direction'&&e.payload['turn']==='pull-up'){pullUpAt=out.metres;look(['interior','left-door']);nextSignal={at:time+1.2,side:'left'}}
    }
    if(examiner.phase==='driving')pullUpAt=null;
    const phase=m?`${m.kind} ${m.phase}`:examiner.phase;
    if(phase!==phaseWas){
      phaseWas=phase;phaseFrom=time;own=null;spot=null;
      if(m?.phase==='crossing'){look(['interior','right-door']);nextSignal={at:time+1.2,side:'right'}}
      if(m?.phase==='pull-in'){look(['interior','left-door']);nextSignal={at:time+1.2,side:'left'}}
      if(m?.phase==='reverse'){holdUntil=time+2.6;look(ALL);indicator='off'}
      if(m&&['brief','rejoin','after'].includes(m.phase)){holdUntil=time+2.8;look([...ALL,'right-door']);nextSignal=null;indicator='off'}
      if(!m&&examiner.phase==='driving'){indicator='off';step=-1;outFrom=out.metres>1?out.metres:-99}
    }
    for(let i=looks.length-1;i>=0;i--)if(looks[i]!.at<=time){const t=looks.splice(i,1)[0]!.target;if(t.startsWith('control:'))events.emit('vehicle.control',{control:t.slice(8)});else{events.emit('observation.dwell',{target:t});if(t==='interior')lastMirror=time}}
    
    let along=assist.progress(x,z),a:SteeringAssist=assist;
    if(!m&&after.follows(assist,examiner.legs,car as Pose)){after.updateAfter(assist,examiner.legs,car as Pose,indicator,v);a=after.assist;along=a.progress(x,z)}
    // ---- The next junction: mirrors, then the signal, once it has been asked for ----
    const s=examiner.steps[examiner.index],told=examiner.phase==='driving'&&!!s&&events.events.some(e=>e.type==='examiner.direction'&&e.payload['step']===examiner.index&&e.time>=phaseFrom-60);
    const ring=s?.kind==='roundabout'?rings.find(j=>Math.hypot(j.position.x-s.at.x,j.position.z-s.at.z)<2):undefined,toStep=s?Math.hypot(x-s.at.x,z-s.at.z):Infinity,toEdge=Math.max(0,toStep-(ring?.radius??0));
    const key=examiner.index;
    if(!m&&examiner.phase==='driving'){
      if(key!==step){step=key;stepSignalled=false;indicator='off';nextSignal=null}
      if(s&&told&&!stepSignalled&&s.turn!=='ahead'&&toEdge<62){stepSignalled=true;look(['interior',`${s.turn}-door`]);nextSignal={at:time+1,side:s.turn}}
      // Off a roundabout: the left mirror and signal once the exit is the next thing.
      if(s&&ring&&s.turn!=='left'&&toStep<ring.radius-.3&&indicator!=='left'){const d=leaves(ring.position,ring.radius,a,along);if(d!==null&&d<20&&!nextSignal){look(['interior','left-door'],0,.2);nextSignal={at:time+.5,side:'left'}}}
    }
    // (The mirrors now and then; round a roundabout, the ones either side for moving across.)
    if(time-lastMirror>(ring&&toEdge<12?2.5:7)&&v>2&&!looks.length)look(ring&&toEdge<12?['interior','left-door','right-door']:['interior'],0,.25);
    if(nextSignal&&time>=nextSignal.at){indicator=nextSignal.side;nextSignal=null}
    // ---- The speed ----
    let want=Infinity,need=0;why='';
    const cap=(u:number,w:string)=>{if(u<want){want=Math.max(0,u);why=w}},stopIn=(d:number,w:string)=>{cap(d<=.15?0:Math.sqrt(2*1.7*d),w);if(d<v*v/3)need=Math.max(need,v*v/(2*Math.max(.1,d)))};
    const road=place.roads.map(r=>({r,q:sampleRoad(r,x,z)})).reduce((b,c)=>c.q.distance<b.q.distance?c:b),limitOf=(r=road.r)=>(r.speedLimitMph??30)/2.237-.6;
    cap(Math.min(limitOf(),17),'limit');
    {const p=a.pointAt(along+Math.max(12,v*3)),n=place.roads.map(r=>({r,q:sampleRoad(r,p.x,p.z)})).reduce((b,c)=>c.q.distance<b.q.distance?c:b);cap(Math.max(limitOf(n.r),4),'limit ahead')}
    if(s&&examiner.phase==='driving'){
      if(ring)cap(toEdge<1?7.5:Math.sqrt(7.3*7.3+2*1.6*Math.max(0,toEdge-10)),'roundabout');
      else if(s.turn!=='ahead'||s.kind==='roundabout')cap(Math.sqrt(5*5+2*1.6*Math.max(0,toStep-14)),'turn');
    }
    // (Out from the kerb after a manoeuvre: at a crawl until it is clear of what is parked in front.)
    if(!m&&out.metres-outFrom<10)cap(2.2,'moving out');
    const from=own??a,at=own?own.progress(x,z):along;
    // Whoever is in the way ahead.
    const reach=v*v/3+14;
    for(const c of vehicles()){
      const dx=c.pose.position.x-x,dz=c.pose.position.z-z;
      if(Math.hypot(dx,dz)>reach+8||dx*f.x+dz*f.z<-1)continue;
      for(let d=.6;d<reach+FRONT;d+=.8){
        const p=from.pointAt(at+d);
        if(at+d>from.length+6)break;
        if(pointToBox(p.x,p.z,c.pose as Pose,c.halfWidth,c.halfLength)<HALF_W+(d<FRONT?.1:.3)){
          const q=from.pointAt(at+d+1),h=Math.atan2(q.x-p.x,-(q.z-p.z)),lead=Math.max(0,c.speed*Math.cos(c.pose.heading-h)),gap=d-FRONT-1.2;
          const faster=v-lead,left=Math.max(.1,gap-.6);if(faster>0&&left<faster*faster/3)need=Math.max(need,faster*faster/(2*left));
          cap(gap<2.2?Math.max(0,lead-1):lead+(gap-2.2-lead*1.8)/2,`${c.id} ahead`);break;
        }
      }
    }
    // Traffic lights on the way.
    for(const st of signals?.stops??[]){
      const hf=fwd(st.heading),dx=front.x-st.x,dz=front.z-st.z,past=dx*hf.x+dz*hf.z,left=dx*hf.z-dz*hf.x,half=roadHalfWidth(st.road);
      if(Math.cos(st.heading-car.heading)<.75||past>.1||past<-70||left>half+1||left<(st.road.oneway?-half-1:-1))continue;
      if(forAnotherRoad(st,signals?.stops??[],road.r,road.q.direction.x*f.x+road.q.direction.z*f.z>=0?1:-1))continue;
      if(st.state==='green'||st.state==='amber'&&-past<v*.7+v*v/7)continue;
      stopIn(-past-.8,`lights ${st.id}`);
    }
    // The lines where it gives way or stops, on its way.
    for(const l of lines)if(!m||m.phase==='brief'){
      if(Math.abs(l.at.x-x)>45||Math.abs(l.at.z-z)>45||l.dir.x*f.x+l.dir.z*f.z<.55)continue;
      const past=l.past(front);
      if(past===null||past>.35||past<-40){if(past===null||past>3)stopDone.delete(l.id);continue}
      const p=from.pointAt(at+FRONT-past);
      if(Math.hypot(p.x-l.at.x,p.z-l.at.z)>roadHalfWidth(l.road)+1.5)continue;
      if(l.stop&&!stopDone.has(l.id)){
        stopIn(-past-.6,`STOP ${l.id}`);
        if(v<.1&&past>-2.5){const n=(stopFor.get(l.id)??0)+DT;stopFor.set(l.id,n);if(n>1)stopDone.add(l.id)}else stopFor.delete(l.id);
        continue;
      }
      cap(Math.sqrt(3.2*3.2+2*1.6*Math.max(0,-past-2)),`line ${l.id}`);
      // (Twice as near in time as they are: room to spare; less after a long wait.)
      const haste=time-(stoppedAt??time)>45?1.3:2.1;
      if(past>-14&&goesInFront(l,{x,z,heading:car.heading,speed:v},seen.map(o=>({...o,speed:o.speed>.7?o.speed*haste:o.speed})),s?.turn??'ahead'))stopIn(-past-.6,`giving way at ${l.id}`);
    }
    // Turning right off a road, across whoever comes the other way.
    if(s&&!m&&examiner.phase==='driving'&&s.turn==='right'&&(s.kind==='side'||s.kind==='lights')&&toStep<30&&toStep>4.5){
      const near=seen.some(o=>{const h=fwd(o.heading),on=(s.at.x-o.x)*h.x+(s.at.z-o.z)*h.z,by=Math.abs((s.at.x-o.x)*h.z-(s.at.z-o.z)*h.x);return Math.cos(o.heading-car.heading)<-.7&&by<7&&o.speed>1.2&&on>-3&&on/o.speed<4.5});
      if(near&&Math.abs(from.turnBetween(at,at+3))<.25)stopIn(Math.max(0,toStep-7),'oncoming');
    }
    // ---- Manoeuvres and pulling up ----
    let steer=from.steer(car,v),brakeNow=0;reverse=false;
    if(m){
      const k=kerbPosition(place,x,z,car.heading),left=assist.length-assist.progress(x,z);
      if(m.phase==='pull-in'){
        if(!own&&assist.length>200&&time-lastSearch>1){lastSearch=time;const p=place2(a,along);if(p){own=new SteeringAssist(p.path,LEARNER_CAR);spot=p}}
        if(spot)stopIn(Math.max(0,own!.length-own!.progress(x,z)-3),'pulling in');else if(assist.length<200){cap(6,'pulling in');stopIn(left-1,'pulling in')}
        else cap(6,'looking for a place');
        if(own)steer=own.steer(car,v);
      }else if(m.phase==='crossing'){
        const coming=!!k&&seen.some(o=>{const q=o.speed>1?kerbPosition(place,o.x,o.z,o.heading):null,on=q&&q.road===k.road&&q.dir!==k.dir?(q.along-k.along)*k.dir:-9;return on>-4&&on<Math.max(70,o.speed*8)});
        if(k&&k.right>=k.left&&(coming||time-phaseFrom<1.8))stopIn(Math.max(0,assist.length-left<8?8-(assist.length-left):0),'someone coming the other way');
        cap(4,'crossing');stopIn(Math.max(0,left-1),'at the right kerb');
      }else if(m.phase==='approach'){
        // (Along the street it is on: where a side road comes in, that one can be the nearer.)
        const t=(m as unknown as {target:{road:Road;along:number;dir:number}}).target;cap(4,'coming up beside it');stopIn(Math.max(0,-((sampleRoad(t.road,x,z).along-t.along)*t.dir)+1.2),'beside it');
      }else if(m.phase==='reverse'){
        const back=(assist as unknown as {reversePath:SteeringAssist|null}).reversePath,to=back?back.length-back.progress(x,z):0;
        want=0;reverse=true;why='reversing';steer=assist.steerReverse(car,v);
        if(time>holdUntil&&to>1.2&&!seen.some(o=>{const dx=o.x-x,dz=o.z-z,on=dx*f.x+dz*f.z;const by=Math.abs(dx*f.z-dz*f.x);
          // (Nor while someone goes by: the front swings out.)
          return on<0&&on>-7.5&&by<2.2||o.speed>.4&&on<4&&on>-9&&by<4}))want=-1;
        if(!looks.length&&Math.floor(time/3)!==Math.floor((time-DT)/3))look(['left-shoulder','interior','right-shoulder'],0,.2);
      }else if(m.phase==='stopping'&&time-phaseFrom>.5){want=0;brakeNow=1;why='emergency stop'}
      else if(m.phase==='arm')cap(9,'emergency stop to come');
    }else if(examiner.phase==='pull-up'&&pullUpAt!==null){
      if(!own&&time-lastSearch>.7){lastSearch=time;const p=place2(a,along);if(p){own=new SteeringAssist(p.path,LEARNER_CAR);spot=p}}
      if(own){steer=own.steer(car,v);stopIn(Math.max(0,own.length-own.progress(x,z)-3),'pulling up')}else cap(7,'looking for a place to pull up');
    }else if(examiner.phase==='stopping'){want=0;why='the end'}
    if(!m&&(examiner.phase==='driving'||examiner.phase==='pull-up')){
      const behindFree=(d:number)=>!seen.some(o=>{const dx=o.x-x,dz=o.z-z,on=dx*f.x+dz*f.z;return on<0&&on>-d-5&&Math.abs(dx*f.z-dz*f.x)<2.4})&&[2,4].every(b=>onRoad(x-f.x*(b+HALF_L),z-f.z*(b+HALF_L)));
      const facing=seen.some(o=>{const dx=o.x-x,dz=o.z-z,on=dx*f.x+dz*f.z;return on>0&&on<14&&Math.abs(dx*f.z-dz*f.x)<3.2&&Math.cos(o.heading-car.heading)<-.4&&o.speed<.5});
      if(!backing&&facing&&/ahead$/.test(why)&&stoppedAt!==null&&time-stoppedAt>12&&time-backed>25&&behindFree(3)){backing={from:out.metres};look(ALL,0,.2)}
      if(backing){
        if(out.metres-backing.from>7||!behindFree(1)){backing=null;backed=time}
        else{reverse=true;want=time-(stoppedAt??time)<13&&v>-.1?0:-1;why='backing for someone';steer=0}
      }else if(time-backed<9){want=0;why='waiting for someone to come by'}
    }
    // The app's own braking: for bends, and at the end of a road that only ends.
    const bend=from.brakeFor(car as Pose,v),endOf=a===after.assist?Math.max(after.brakeForEnd(car as Pose,v),after.brakeForTurn(car as Pose,v)):0;
    if(examiner.phase==='tell-me')want=0;
    // Moving off from the side of the road (the start): a look all round first, and nobody coming up behind.
    if(out.metres<.5&&examiner.phase!=='tell-me'){
      if(!lookedRound){lookedRound=true;look([...ALL,'right-door']);holdUntil=time+2.8}
    }
    if(!reverse&&time<holdUntil){want=0;why='looking round'}
    // (At a crawl or standing too, in a queue beside the car or just behind: it moved off into one, and touched the next as the queue went on. One
    // that stands further back leaves it a gap. Sheffield, Marion Road.)
    if(!reverse&&v<.1&&(out.metres<1||!!m&&['brief','rejoin','after'].includes(m.phase))&&seen.some(o=>{const dx=o.x-x,dz=o.z-z,on=dx*f.x+dz*f.z;return (o.speed>.3?on<4.5&&on>-9-o.speed*4:on<4.5&&on>-5.5)&&Math.cos(o.heading-car.heading)>.5&&Math.abs(dx*f.z-dz*f.x)<5})){want=0;why='someone coming up behind';if(!looks.length&&time-lastMirror>2)look([...ALL,'right-door'],0,.25)}
    let throttle=0,brake=0;
    if(reverse){if(want<0){throttle=v>-1.2?.4:0;brake=v<-1.4?.2:0}else brake=.8}
    else{const over=v-want;if(want<=.05)brake=Math.max(brakeNow,v>.05?Math.min(.6,.15+v*.12):.3);else if(over>.25)brake=Math.min(.8,over*.22);else if(over<-.1)throttle=Math.min(.75,-over*.45);
      if(need>1.2&&!reverse&&v>.05){throttle=0;brake=Math.max(brake,Math.min(1,need/7.5))}
      const more=Math.max(bend,endOf);if(more>0){throttle=0;brake=Math.max(brake,more)}}
    car=stepVehicle(car,{throttle,brake,steer,reverse},LEARNER_CAR,DT);
    out.metres+=Math.abs(car.speed)*DT;
    if(Math.abs(car.speed)<.1)stoppedAt??=time;else stoppedAt=null;
    // ---- The rest of the world, in the app's order ----
    signals?.fixedUpdate(DT);traffic?.fixedUpdate(DT);
    seen=vehicles().map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed}));
    examiner.fixedUpdate(DT);marks.fixedUpdate(DT);
    options.watch?.({t:time,car,indicator,why,phase,traffic:vehicles(),reasons:new Map((traffic?.reasons()??[]).map(r=>[r.id,r.why]))});
    // ---- What went wrong ----
    if(Math.abs(car.speed)>.3){stoodSince=time;stoodSaid=false}
    else if(time-stoodSince>60&&!stoodSaid){stoodSaid=true;const id=/^(\S+) ahead$/.exec(why)?.[1],o=vehicles().find(c=>c.id===id),g=traffic?.reasons().find(r=>r.id===id);
      out.stood.push(`${time.toFixed(0)} s ${where()}, ${phase}: ${why}${o?`: ${o.kind} turned ${(Math.atan2(Math.sin(o.pose.heading-car.heading),Math.cos(o.pose.heading-car.heading))*57.3).toFixed(0)}° from the car, ${((o.pose.position.x-x)*f.x+(o.pose.position.z-z)*f.z).toFixed(1)} m on, ${((o.pose.position.z-z)*f.x-(o.pose.position.x-x)*f.z).toFixed(1)} right, waits: ${g?.why}`:''}`)}
    if(time-stoodSince>240){out.outcome='stuck';break}
    const kind=surfaceAt(place,car.position.x,car.position.z)?.kind??'none';offFor=kind==='carriageway'?0:offFor+DT;
    if(offFor>.5&&offFor-DT<=.5)out.off.push(`${kind} ${time.toFixed(0)} s ${where()}, ${phase}`);
    if(offFor>12){out.outcome='off the road';break}
    const me:Box={id:'me',cx:car.position.x,cz:car.position.z,heading:car.heading,halfW:HALF_W-.05,halfD:HALF_L-.05},solid=obstacles.firstCollision(car as Pose,HALF_W-.05,HALF_L-.05);
    const struck=solid??vehicles().find(c=>boxesOverlap({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength},me))?.id;
    if(struck&&!hits.has(struck)){hits.add(struck);out.hit.push(`${struck} ${time.toFixed(0)} s ${where()} at ${(car.speed*2.237).toFixed(0)} mph, ${phase}, ${why}`);events.emit('vehicle.collision',{obstacleId:struck,speed:Math.abs(car.speed),...(Math.abs(car.speed)<.1?{struck:true}:{})})}
    for(const q of marks.current)if(!marked.has(q.incidentId)){
      marked.add(q.incidentId);
      const near=vehicles().map(c=>({c,dx:c.pose.position.x-car.position.x,dz:c.pose.position.z-car.position.z})).filter(o=>Math.hypot(o.dx,o.dz)<30).map(({c,dx,dz})=>`${c.id} ${(dx*f.x+dz*f.z).toFixed(0)}/${(dz*f.x-dx*f.z).toFixed(0)} v${c.speed.toFixed(0)}`).join(', ');
      out.marks.push({t:+time.toFixed(1),rule:q.ruleId,severity:q.severity,text:q.explanation,where:where(),doing:`${phase}, ${why}, ${(car.speed*2.237).toFixed(0)} mph, signal ${indicator}${s?`, next ${s.kind} ${s.turn} ${toStep.toFixed(0)} m`:''}`,near});
    }
  }
  // (Marked as the test ends: where it pulled up.)
  const result=marks.finish('mock',finished?'completed':'time-limit',time);
  for(const q of result.findings)if(!marked.has(q.incidentId))out.marks.push({t:+time.toFixed(1),rule:q.ruleId,severity:q.severity,text:q.explanation,where:where(),doing:'the end',near:''});
  if(!out.outcome)out.outcome=finished?'completed':'time ran out';
  out.seconds=Math.round(time);out.metres=Math.round(out.metres);out.end=`${where()}${pullUpAt===null?'':`, ${(out.metres-pullUpAt).toFixed(0)} m after it was asked`}`;
  out.notes=result.notes.filter(n=>/Not shown|not asked/i.test(n));
  return out;
}
