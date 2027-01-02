import {parseLocation,type Location,type Vec2} from '../../src/contracts';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {EventLog} from '../../src/app/eventLog';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {phraseFile,sentences} from '../../src/audio/clips';
import {finishPlace} from '../../src/decision/finishPlace';
import {ALL_ROUTES} from '../../src/decision/routes';
import {settleSpawn} from '../../src/world/settleSpawn';
import {streetFurniture} from '../../src/decision/plan';
import {Way,linesOn,type LineOnWay} from '../../src/decision/stopLines';
import {Instructor,type RoutineStep} from '../../src/lessons/instructor';
import {LESSONS,planLesson} from '../../src/lessons/syllabus';
import {driveLane} from './laneDrive';
import {Examiner} from '../../src/test/examiner';
import {atRedLight} from '../../src/test/pullUp';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {MANOEUVRE_NAMES,MOVE_OFF_WORDS,Manoeuvre,isBayPark,kerbPosition,type ManoeuvreFault,type ManoeuvreKind} from '../../src/test/manoeuvres';
import {RoadNetwork,type RouteStep} from '../../src/test/route';
import {ownWay} from '../../src/test/ownWay';
import {routeLanePath} from '../../src/test/routePath';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {centralReservations} from '../../src/world/dualCarriageway';
import {useVehicleSet} from '../../src/assets/carSpecs';
import {StaticObstacles} from '../../src/world/obstacles';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';
import {layoutSignage} from '../../src/world/signage';
import {layoutStreetscape} from '../../src/world/streetscape';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {bankColliders} from '../../src/world/lanes/banks';
import {TrafficSignals} from '../../src/world/trafficSignals';
import goodmayesJson from '../../content/locations/goodmayes.json';
import carParkJson from '../../content/locations/practice-car-park.json';

/**
 * A lesson, or a manoeuvre on its own, driven to its end as the app runs it (main.ts buildExercise), headless: its streets with their
 * parked cars, lights and everyday traffic, the examiner's directions, the instructor, the marking, and what is spoken (one sentence
 * after another, each as long as its recorded clip). The driver is careful, or makes the mistakes in `Mistakes`.
 */
export interface Mistakes{
  /** No mirrors before a turn; no look round before moving off. */
  noMirrors?:boolean;noLookRound?:boolean;
  /** No signal; the wrong one; or one put on before any mirror. */
  signal?:'none'|'wrong'|'first'|'ahead';
  /** Not slowing for a turn or a roundabout (metres a second through it). */
  fast?:number;
  /** Not stopping at red, nor at a STOP line; pulling out in front of whoever is coming. */
  throughRed?:boolean;noGiveWay?:boolean;
  /** Brakes on so late after "Stop!" (seconds). */
  slowToStop?:number;
}
export interface Said{at:number;text:string;by:'direction'|'instructor'|'shown';
  /** When it began and stopped being heard (null: never), and whether it was cut short or dropped. */
  from:number|null;to:number|null;cut?:true;dropped?:true;unsaid?:true;
  /** What was true as it began: metres to the junction asked for (0: at it), what the car did, the state of the lights ahead. */
  when?:{toStep:number;speed:number;indicator:string;lights:string|null;step:string|null;passed:boolean}}
export interface Met{say:string;kind:RouteStep['kind'];turn:RouteStep['turn'];crossroads:boolean;told:number|null;reached:number|null;followed:boolean|null;score:number;at:Vec2;
  /** Ticks shown for it, by when each first went on; and when the driver really did it. */
  ticks:Record<string,number>;did:Record<string,number>}
export interface LessonRun{
  finished:boolean;why:string;seconds:number;metres:number;planned:number;steps:Met[];said:Said[];manoeuvres:Array<{kind:ManoeuvreKind;asked:number;done:number;skipped:boolean;faults:readonly ManoeuvreFault[];notes:readonly string[];at:Vec2}>;
  crossings:number;notes:string[];counts:{manoeuvres:number;good:number;improve:number};findings:Array<{rule:string;severity:string;text:string}>;
  hits:string[];offRoad:string[];stood:Array<{at:string;seconds:number;why:string}>;missing:boolean;moveOffTicks:string[];
}

const node=(m:string)=>import(/* @vite-ignore */ m);
const DT=1/60;
let durations:Map<string,number>|null=null;
/** How long a sentence takes to say (its clip, less the silence at its ends; about, for one with none). */
async function clipSeconds():Promise<(s:string)=>number>{
  if(!durations){
    const {statSync,readdirSync}=await node('node:fs');durations=new Map();
    for(const f of readdirSync('public/voice').filter((f:string)=>f.endsWith('.mp3')))durations.set(f,Math.max(.3,statSync(`public/voice/${f}`).size/6000-.55));
  }
  return s=>durations!.get(phraseFile(s))??.4+s.length*.062;
}

export interface Place{location:Location;parked:ReturnType<typeof kerbFootprints>;obstacles:StaticObstacles;furniture:ReturnType<typeof streetFurniture>}
/** A place as the app has it ('goodmayes', 'car-park', a built scene's name, or 'centre:<file>' of public/centres). */
export async function lessonPlace(name:string):Promise<Place>{
  useVehicleSet('traffic');
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const packed=(f:string)=>JSON.parse(gunzipSync(readFileSync(f)).toString()).location;
  const own=name==='goodmayes'||name==='car-park';
  const location=parseLocation(name==='goodmayes'?goodmayesJson:name==='car-park'?carParkJson:packed(name.startsWith('centre:')?`public/centres/${name.slice(7)}.json.gz`:`public/scenes/${name}.json.gz`));
  if(own){prepareRoundabouts(location);centralReservations(location);oneStopLine(location)}
  if(!own){
    // (As main.ts openArea opens it.)
    const scene=name.startsWith('centre:')?null:name,routes=scene?ALL_ROUTES.filter(r=>r.scene===scene):[];
    finishPlace(location,{...(scene?{scene}:{}),routes});
    settleSpawn(location);
  }else if(name==='goodmayes')settleSpawn(location);
  const layout=layoutStreetscape(location)??layoutTownscape(location),signs=layoutSignage(location,layout),solid=[...location.blocks,...(layout?.colliders??[]),...signs.colliders,...bankColliders(location)];
  const furniture=streetFurniture(location,solid);
  const parked=[...kerbFootprints(layout),...location.blocks.filter(b=>b.id.startsWith('bay-car-')).map(b=>({x:b.position.x,z:b.position.z,heading:b.headingDeg*Math.PI/180,halfWidth:b.size.width/2,halfLength:b.size.depth/2}))];
  return {location,parked,obstacles:new StaticObstacles(solid),furniture};
}

export async function driveLesson(place:Place,id:string,o:{seed?:number;mistakes?:Mistakes;only?:ManoeuvreKind;traffic?:number;limit?:number;watch?:(s:{t:number;car:VehicleState;phase:string;why:string;v:number;others:readonly TrafficCar[];assist:SteeringAssist;s:number;length:number;own:boolean})=>void;reminders?:boolean}={}):Promise<LessonRun>{
  const {location,parked,obstacles,furniture}=place,seed=o.seed??1,wrong=o.mistakes??{},lesson=LESSONS.find(l=>l.id===id)!,seconds=await clipSeconds();
  // (A country lane has its own driver, who meets its own road users: laneDrive.ts.)
  if(lesson.lane){
    const r=driveLane(location,obstacles,id,{seed,...(o.reminders===undefined?{}:{reminders:o.reminders})});
    return {finished:r.finished,why:r.finished?'done':'time limit',seconds:r.seconds,metres:0,planned:0,steps:[],said:r.said.flatMap(t=>sentences(t)).map(text=>({at:0,text,by:'instructor' as const,from:null,to:null})),manoeuvres:[],crossings:0,notes:r.notes,counts:r.counts,findings:[],hits:r.hits,offRoad:r.offRoad,stood:[],missing:false,moveOffTicks:[]};
  }
  let time=0;const events=new EventLog(()=>time);
  const sp=location.spawn;
  let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
  let indicator:'off'|'left'|'right'='off',surface:'carriageway'|'pavement'|'none'='carriageway';
  const net=new RoadNetwork(location),signals=location.signals.length?new TrafficSignals(location):null;signals?.reset?.();
  const pose=()=>({position:{x:car.position.x,y:0,z:car.position.z},heading:car.heading});
  const level=o.traffic??9,traffic=location.streetParking>0&&level>0?new Traffic(location,{count:level+3,buses:1,cycles:2,busStops:location.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position),
    parked,learner:()=>({pose:pose(),speed:car.speed}),signals:()=>signals?.stops??[],seed:seed*7919}):null;
  const others=()=>(traffic?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed}));

  // What is said, one sentence after another (src/test/voice.ts).
  const said:Said[]=[];let waiting:Said[]=[],speaking=null as Said|null,until=0;
  const metNow=()=>run.steps[run.steps.length-1]??null;
  const lightsAhead=()=>{const f={x:Math.sin(car.heading),z:-Math.cos(car.heading)};let best:{d:number;s:string}|null=null;
    for(const s of signals?.stops??[]){const dx=s.lane.x-car.position.x,dz=s.lane.z-car.position.z,a=dx*f.x+dz*f.z;if(Math.cos(s.heading-car.heading)>.8&&a>1&&a<50&&Math.abs(dx*f.z-dz*f.x)<4&&(!best||a<best.d))best={d:a,s:s.state}}
    return best?.s??null};
  const start=()=>{
    while(!speaking&&waiting.length){
      const s=waiting.shift()!;speaking=s;s.from=time;until=time+seconds(s.text);
      const step=examiner.steps[examiner.index],m=metNow();
      s.when={toStep:step?Math.hypot(car.position.x-step.at.x,car.position.z-step.at.z):-1,speed:car.speed,indicator,lights:lightsAhead(),step:step?.say??null,passed:!!m&&m.reached!==null};
    }
  };
  const say=(text:string,by:'direction'|'instructor')=>{
    const parts=sentences(text).map((t):Said=>({at:time,text:t,by,from:null,to:null}));said.push(...parts);
    if(by==='instructor'){waiting.push(...parts);start();return}
    const keep=waiting.filter(w=>w.by==='instructor');for(const w of waiting)if(w.by==='direction')w.dropped=true;
    if(speaking&&speaking.by==='instructor'){speaking.cut=true;speaking.to=time;speaking=null}
    waiting=[...parts,...keep];start();
  };

  const assessor=new MockTestAssessor({location,events,now:()=>time,learner:()=>({pose:pose(),speed:car.speed,indicator,surface}),traffic:others,parked,signals:()=>signals?.stops??[]});
  const instructor=new Instructor({location,lesson,events,now:()=>time,learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:Math.abs(car.speed),indicator}),traffic:others,signals:()=>signals?.stops??[],parked,
    say:t=>say(t,'instructor'),show:t=>said.push({at:time,text:t,by:'shown',from:time,to:time}),
    unsay:t=>{const parts=new Set(sentences(t));waiting=waiting.filter(w=>{if(!parts.has(w.text))return true;w.unsaid=true;return false})},reminders:o.reminders??true,assisted:()=>true,next:()=>examiner.steps[examiner.index]?.at??null});
  const run:LessonRun={finished:false,why:'',seconds:0,metres:0,planned:0,steps:[],said,manoeuvres:[],crossings:0,notes:[],counts:{manoeuvres:0,good:0,improve:0},findings:[],hits:[],offRoad:[],stood:[],missing:false,moveOffTicks:[]};
  const listeners=[assessor,instructor],minis=drivingView(location).junctions,onRoad=(x:number,z:number)=>surfaceAt(location,x,z)?.kind==='carriageway';
  // The assisted steering, and the lines on its way.
  let path:Vec2[]=[],way=new Way([{x:0,z:0},{x:1,z:0}]),lines:LineOnWay[]=[],assist=new SteeringAssist([{x:0,z:0},{x:1,z:0}],LEARNER_CAR),reverse:Vec2[]|null=null,own=false;
  const follow=(p:Vec2[],route:boolean)=>{if(p.length<2)return;path=p;if(onAfter)assist=new SteeringAssist(p,LEARNER_CAR);else assist.setPath(p);const e=p.at(-1)!,b=p.at(-2)!,l=Math.hypot(e.x-b.x,e.z-b.z)||1;way=new Way([...p,{x:e.x+(e.x-b.x)/l*60,z:e.z+(e.z-b.z)/l*60}]);lines=route?linesOn(location,way):[];own=!route;onAfter=false};
  const after=new FreeDriveAssist(net,parked,LEARNER_CAR);let onAfter=false,routeWay=assist,afterLength=0;
  const routePath=()=>follow(ownWay(location,routeLanePath(examiner.legs,[...parked,...furniture],minis,onRoad),[...parked,...furniture]),true);
  let over=false,routeS:number|null=null;
  const looks=()=>events.events.filter(e=>e.type==='observation.dwell').slice(-40).reverse().map(e=>({time:e.time,target:String(e.payload['target'])}));
  const only=o.only;
  const words={briefing:`${only?'':`${lesson.say} `}${MOVE_OFF_WORDS}`,pullUp:'That\'s the end of the lesson route. Pull up on the left at the next safe place, please.',end:'Well done. Let\'s go through how it went.'};
  const examiner:Examiner=new Examiner(net,()=>{const f={x:Math.sin(car.heading),z:-Math.cos(car.heading)};
    return {x:car.position.x,z:car.position.z,heading:car.heading,speed:Math.abs(car.speed),blocked:others().some(c=>{const dx=c.x-car.position.x,dz=c.z-car.position.z,a=dx*f.x+dz*f.z;return a>0&&a<12&&Math.abs(dx*f.z-dz*f.x)<2}),atLights:atRedLight(signals?.stops??[],car.position.x,car.position.z,car.heading)}},{
    target:lesson.length,seed,events,words,toTheEnd:!!lesson.routeScore&&!lesson.goal,alone:s=>(o.reminders??true)&&s.kind==='roundabout'&&lesson.coaching.includes('roundabout'),planner:(s,target,sd)=>planLesson(net,lesson,location,s,target,sd),
    say:t=>say(t,'direction'),onComplete:()=>{over=true},onPlan:()=>{if(examiner)routePath()},
    manoeuvres:only?[only]:lesson.manoeuvres??[],...(only?{manoeuvresOnly:true}:{}),
    listener:{
      direction:s=>{run.steps.push({say:s.say,kind:s.kind,turn:s.turn,crossroads:s.crossroads,told:time,reached:null,followed:null,score:lesson.score(s),at:s.at,ticks:{},did:{}});if(indicator!=='off')signal('off',time+.3);turn=s;begunTurn=false;for(const l of listeners)(l as Instructor).direction(s)},
      done:(s,ok)=>{const m=[...run.steps].reverse().find(m=>m.at===s.at);if(m)m.followed=ok;for(const l of listeners)(l as Instructor).done(s,ok)},
      pullUp:()=>{pullIn=true;for(const l of listeners)(l as Instructor).pullUp()},pulledUp:()=>{for(const l of listeners)(l as Instructor).pulledUp()},
      manoeuvreStart:k=>{run.manoeuvres.push({kind:k,asked:time,done:-1,skipped:false,faults:[],notes:[],at:{x:car.position.x,z:car.position.z}});for(const l of listeners)l.manoeuvreStart?.(k)},
      manoeuvreDone:(k,f,n,skipped)=>{const m=run.manoeuvres.at(-1)!;m.done=time;m.faults=f;m.notes=n;m.skipped=!!skipped;for(const l of listeners)l.manoeuvreDone?.(k,f,n,skipped)}},
    manoeuvreInput:{location,parked,now:()=>time,learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,indicator}),looks,traffic:others,show:t=>said.push({at:time,text:t,by:'shown',from:time,to:time}),
      setPath:(f,r)=>{if(f)follow(f,false);else if(!r)routePath();reverse=r;assist.setReversePath(r)}}});
  // The driver's hands and eyes.
  let turn=null as RouteStep|null,begunTurn=false,pullIn=false,parkedAt=0;const eyes:Array<{at:number;target:string}>=[];
  const glance=(...t:string[])=>{let at=Math.max(time,eyes.at(-1)?.at??0);for(const target of t){at+=.45;eyes.push({at,target})}return at};
  const all=()=>glance('left-shoulder','left-door','interior','right-door','right-shoulder');
  let hands:Array<{at:number;to:'off'|'left'|'right'}>=[];
  const signal=(to:'off'|'left'|'right',at:number)=>{hands=hands.filter(h=>h.at<at);hands.push({at,to})};
  examiner.reset();assessor.reset();instructor.reset();routePath();
  run.planned=examiner.legs.reduce((n,l)=>n+Math.abs(l.to-l.from),0);
  run.missing=!!lesson.needs&&examiner.steps.reduce((n,s)=>n+lesson.score(s),0)+(lesson.routeScore?.({steps:examiner.steps,legs:examiner.legs,length:0},location)??0)===0;
  const counted=new Set<string>(),conflict=(s:number)=>{
    // Someone coming to where the way goes, on the far side of a give way line: within about 3.5 s.
    const p=way.at(s+5),h=way.dir(s-2);
    return others().some(c=>{const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);if(d<2.5)return true;if(c.speed<1||d>38)return false;
      const f={x:Math.sin(c.heading),z:-Math.cos(c.heading)},on=dx*f.x+dz*f.z;return f.x*h.x+f.z*h.z<.8&&on>0&&Math.abs(dx*f.z-dz*f.x)<4.5&&on/c.speed<3.6});
  };
  const waited=new Map<string,number>();
  let moving=false,setOff:number|null=null,stand=0,standWhy='',phase='',phaseAt=0,stopAt:number|null=null,was=0;
  const limit=o.limit??900;
  for(;time<limit&&!over;){
    const x=car.position.x,z=car.position.z;
    // (The route driven to its end, or nearly: on as in free driving, main.ts afterRoute.)
    if(!onAfter)routeWay=assist;
    const legs=examiner.manoeuvre?null:examiner.legs;
    if(!own&&(onAfter||after.follows(assist,legs,pose()))){
      after.updateAfter(routeWay,legs,pose(),indicator,car.speed);
      if(!onAfter||way.length<assist.progress(x,z)+70||after.assist.length!==afterLength){afterLength=after.assist.length;const p:Vec2[]=[];for(let k=0;k<=after.assist.length;k+=3)p.push(after.assist.pointAt(k));if(p.length>1){way=new Way(p);lines=linesOn(location,way)}}
      onAfter=true;assist=after.assist;
    }
    const s=own?0:assist.progress(x,z),m=examiner.manoeuvre as Manoeuvre|null,step=examiner.steps[examiner.index],current=metNow();
    // The routine for the junction in hand.
    if(turn&&!m){
      const d=Math.hypot(x-turn.at.x,z-turn.at.z),far=turn.kind==='roundabout'?75:62;
      if(!begunTurn&&d<far){
        begunTurn=true;
        const side=turn.turn==='right'?'right':'left',ring=turn.kind==='roundabout';let t=time;
        if(wrong.signal==='first'&&turn.turn!=='ahead'){signal(side,time);t=time+2.5;eyes.push({at:t,target:'interior'},{at:t+.4,target:`${side}-door`})}
        else{
          if(!wrong.noMirrors)t=turn.turn==='ahead'?glance('interior','left-door'):glance('interior',`${side}-door`);
          if(turn.turn!=='ahead'&&wrong.signal!=='none')signal(wrong.signal==='wrong'?(side==='left'?'right':'left'):side,Math.max(time+.6,t+.5));
          if(turn.turn==='ahead'&&!ring&&wrong.signal==='ahead')signal('left',t+.5);
          if(turn.turn==='ahead'&&ring&&wrong.signal==='ahead')signal('right',t+.5);
        }
      }
      if(current&&current.at===turn.at&&d<8)current.reached??=time;
      // Round a roundabout: the left mirror and signal to leave, once past the exit before (rule 186).
      if(turn.kind==='roundabout'&&turn.turn!=='left'&&wrong.signal!=='none'){
        const e=turn.to.road.centreline[turn.to.dir>0?0:turn.to.road.centreline.length-1]!,ring=minis.find(j=>Math.hypot(j.position.x-turn!.at.x,j.position.z-turn!.at.z)<2);
        if(ring&&d<ring.radius+2&&Math.hypot(x-e.x,z-e.z)<Math.max(9,ring.radius*.9)&&indicator!=='left'&&!hands.length){glance('left-door');signal('left',time+.5)}
      }
      if(current?.followed!=null&&current.at===turn.at){turn=null;signal('off',time+.6)}
    }
    // Looks and hands.
    while(eyes.length&&eyes[0]!.at<=time){const e=eyes.shift()!;events.emit('observation.dwell',{target:e.target});if(current)current.did[e.target]??=time}
    while(hands.length&&hands[0]!.at<=time){indicator=hands.shift()!.to;if(current)current.did[`signal ${indicator}`]??=time}
    // The way ahead: how fast, and what to stop for.
    let v=Math.min(12.5,(kerbPosition(location,x,z,car.heading)?.road.speedLimitMph??30)*.447*.92),why='',throttle=0,brake=0,steer=0,back=false;
    const stopFor=(gap:number,w:string)=>{const max=gap<=.4?0:Math.sqrt(2*2.2*gap);if(max<v){v=max;why=w}};
    if(turn&&!own){
      const ring=turn.kind==='roundabout'?minis.find(j=>Math.hypot(j.position.x-turn!.at.x,j.position.z-turn!.at.z)<2):undefined,d=Math.max(0,Math.hypot(x-turn.at.x,z-turn.at.z)-(ring?.radius??0));
      const top=wrong.fast??(ring&&ring.radius>9?7.2:turn.turn==='ahead'&&turn.kind!=='roundabout'?v:5.4);
      if(top<v)v=Math.min(v,Math.sqrt(top*top+2*1.8*Math.max(0,d-14)));
    }
    if(!own)for(const l of lines){
      const gap=l.s-s-2.6;if(gap<-1.5||gap>60)continue;const key=`${l.line.id}@${Math.round(l.s)}`;
      if(l.line.kind==='lights'||l.line.kind==='crossing'){
        if(wrong.throughRed)continue;
        const st=(signals?.stops??[]).filter(q=>Math.cos(q.heading-Math.atan2(l.line.dir.x,-l.line.dir.z))>.7&&Math.hypot(q.x-l.line.at.x,q.z-l.line.at.z)<7)[0];
        if(st&&gap>-.3&&(st.state==='red'||st.state==='red-amber'||st.state==='amber'&&gap>car.speed*car.speed/5))stopFor(gap,`lights ${st.state}`);
      }else if(l.line.kind==='stop'){if(!wrong.noGiveWay&&(waited.get(key)??0)<1){stopFor(gap,'STOP line');if(gap<1&&car.speed<.15)waited.set(key,(waited.get(key)??0)+DT)}else if(!wrong.noGiveWay&&gap>-.3&&(waited.get(key)??0)<25&&conflict(l.s)){stopFor(gap,'giving way');waited.set(key,(waited.get(key)??0)+DT)}}
      else if(l.line.kind!=='zebra'){
        if(gap<25&&!wrong.noGiveWay)v=Math.min(v,Math.max(3.5,Math.sqrt(3.5*3.5+2*1.8*Math.max(0,gap))));
        if(!wrong.noGiveWay&&gap<9&&gap>-.3&&(waited.get(key)??0)<25&&conflict(l.s)){stopFor(gap,'giving way');if(car.speed<.3)waited.set(key,(waited.get(key)??0)+DT)}
      }
    }
    // Turning right off a road: anyone coming goes first.
    if(!own&&turn?.kind==='side'&&turn.turn==='right'&&!wrong.noGiveWay){
      const d=Math.hypot(x-turn.at.x,z-turn.at.z),f={x:Math.sin(car.heading),z:-Math.cos(car.heading)},key=`right ${turn.distance}`;
      if(d<22&&d>5&&(waited.get(key)??0)<25&&others().some(c=>{const dx=c.x-x,dz=c.z-z,a=dx*f.x+dz*f.z;return Math.cos(c.heading-car.heading)<-.7&&a>0&&a<45&&Math.abs(dx*f.z-dz*f.x)<6&&c.speed>1})){stopFor(d-6.5,'oncoming');if(car.speed<.3)waited.set(key,(waited.get(key)??0)+DT)}
    }
    // Whoever is in the way.
    for(const c of traffic?.cars??[]){
      if(!c.visible)continue;
      for(let k=2;k<=26;k+=2){
        const q=own?{x:x+Math.sin(car.heading)*k,z:z-Math.cos(car.heading)*k}:way.at(s+k),h=own?{x:Math.sin(car.heading),z:-Math.cos(car.heading)}:way.dir(s+k),dx=c.pose.position.x-q.x,dz=c.pose.position.z-q.z;
        const wide=.95+c.halfWidth+(stand>8&&c.speed<.3?.15:.35);
        if(Math.abs(dx*h.z-dz*h.x)<wide&&Math.abs(dx*h.x+dz*h.z)<c.halfLength+.6){const same=Math.cos(c.pose.heading-car.heading)>.5?Math.max(0,c.speed):0;const gap=k-2.05-3;if(car.speed>same)stopFor(gap+same*same/4.4,`behind ${c.id}`);else if(gap<1)stopFor(0,`behind ${c.id}`);break}
      }
    }
    // Pulling up on the left: into the next free stretch of kerb.
    const pull=()=>{
      const k=kerbPosition(location,x,z,car.heading),spot=k?Manoeuvre.kerbGapAhead(location,parked,k):null;
      if(!spot||!k||k.angle>.2||k.left>4.5)return false;
      // (Past the lights first, if there are any on the way there.)
      if(lines.some(l=>(l.line.kind==='lights'||l.line.kind==='crossing')&&l.s>s-3&&l.s<s+Math.abs(spot.start-k.along)+14))return false;
      const half=roadHalfWidth(k.road),to=spot.start+k.dir*12;
      const p=routeLanePath([{road:k.road,dir:k.dir,from:k.along,to}],parked).map(p=>{const a=sampleRoad(k.road,p.x,p.z).along,f=Math.min(1,Math.max(0,((a-spot.start)*k.dir-1)/8)),e=f*f*(3-2*f),q=pointAtAlong(k.road,a),lx=q.direction.z*k.dir,lz=-q.direction.x*k.dir,w=half-1.2;return {x:p.x+(q.x+lx*w-p.x)*e,z:p.z+(q.z+lz*w-p.z)*e}});
      const from=onAfter?null:s;follow(p,false);routeS=from===null?null:from+assist.length;glance('interior','left-door');signal('left',time+1.4);return true;
    };
    if(pullIn&&!m&&!own&&!turn&&car.speed>1&&pull())pullIn=false;
    if(own&&!m){const left=assist.length-assist.progress(x,z);stopFor(left-.4,'pulling up');if(left<1.2&&car.speed<.2&&!parkedAt){parkedAt=time;signal('off',time+.3)}}
    // Parked: off again when told, after looking round.
    if(parkedAt&&!m&&examiner.phase!=='stopping'&&examiner.phase!=='pull-up'&&setOff===null&&time-parkedAt>3){setOff=(wrong.noLookRound?time:all())+.6;if(!wrong.noLookRound)glance('right-shoulder');signal('right',setOff-.4)}
    if(!moving&&setOff===null&&time>4){setOff=wrong.noLookRound?time:(all(),glance('right-shoulder'))+.4;signal('right',setOff-.4)}
    const s2right=()=>{const k=kerbPosition(location,x,z,car.heading);if(!k||k.right<k.left+.6)return false;
      const f={x:Math.sin(car.heading),z:-Math.cos(car.heading)};return others().some(c=>{const dx=c.x-x,dz=c.z-z,a=dx*f.x+dz*f.z;return Math.cos(c.heading-car.heading)<-.6&&a>0&&a<90&&Math.abs(dx*f.z-dz*f.x)<9&&c.speed>1})};
    if(m){
      if(m.phase!==phase){phase=m.phase;phaseAt=time;if(!wrong.noLookRound&&['brief','after','rejoin','reverse','out'].includes(phase))all();if(phase==='crossing'){if(!wrong.noMirrors)glance('interior','right-door');if(wrong.signal!=='none')signal('right',time+1.2)}
        if(phase==='pull-in'){if(!wrong.noMirrors)glance('interior','left-door');signal('left',time+1.2)}if(phase==='stopping')stopAt=time;if(phase!=='crossing'&&phase!=='pull-in')signal('off',time)}
      const left=assist.length-assist.progress(x,z),stood=time-phaseAt;v=Math.min(v,own?3:v);
      if(phase==='pull-in'||phase==='crossing'||phase==='approach'||phase==='in'||phase==='pass'){if(m.kind==='forward-bay'&&phase==='in'){const f=m.fit();if(f)stopFor(-f.inside-.0,phase)}else if(own)stopFor(left-.4,phase)}
      // Across to the right only when nobody is coming.
      if(phase==='crossing'&&!wrong.noGiveWay&&s2right()){stopFor(0,'oncoming before crossing')}
      if((phase==='brief'||phase==='after'||phase==='rejoin')&&stood<3.6)stopFor(0,phase);
      if(phase==='stopping'){if(time-stopAt!>=(wrong.slowToStop??.6)){v=0;brake=1}why='stop'}
      if(phase==='reverse'||phase==='out'){
        const rev=(assist as unknown as {reversePath:SteeringAssist|null}).reversePath,rest=m.kind==='reverse-bay'&&phase==='reverse'?1.2-(m.fit()?.inside??0)-.35:rev?rev.length-rev.progress(x,z):0;back=true;
        throttle=stood>3.2&&rest>1.2&&car.speed>-1.1?.35:0;brake=stood<=3.2||rest<=1.2?1:0;steer=assist.steerReverse(car,car.speed);
        if(Math.floor(time*60)%210===0&&!wrong.noLookRound)eyes.push({at:time,target:'left-shoulder'});
        why='reversing';
      }
    }else phase='';
    if(!moving&&(setOff===null||time<setOff))stopFor(0,'before moving off');
    if(parkedAt&&(setOff===null||time<setOff))stopFor(0,'parked');
    else if(parkedAt&&setOff!==null){parkedAt=0;setOff=null;routePath();if(routeS!==null)assist.placedAt(routeS);signal('off',time+3)}
    if(!moving&&setOff!==null&&time>=setOff){moving=true;setOff=null;signal('off',time+3)}
    if(!back){
      const bend=assist.brakeFor(car,car.speed);
      if(phase!=='stopping'){throttle=car.speed<v-.15?.55:0;brake=Math.max(bend,car.speed>v+.3||v===0?Math.min(1,(car.speed-v)*.6+(v===0?.5:0)):0);if(brake>0)throttle=0}
      steer=assist.steer(car,car.speed);
    }
    o.watch?.({t:time,car,phase:m?`${m.kind}/${m.phase}`:examiner.phase,why,v,others:traffic?.cars??[],assist,s,length:assist.length,own});
    car=stepVehicle(car,{throttle,brake,steer,reverse:back},LEARNER_CAR,DT);time+=DT;run.metres+=Math.abs(car.speed)*DT;
    surface=(surfaceAt(location,car.position.x,car.position.z)?.kind??'none') as typeof surface;
    const where=()=>`${car.position.x.toFixed(0)},${car.position.z.toFixed(0)} at ${time.toFixed(0)} s (${m?`${m.kind} ${m.phase}`:examiner.phase})`;
    const hit=obstacles.firstCollision(car,.9,2.1);if(hit&&!run.hits.some(h=>h.startsWith(hit)))run.hits.push(`${hit} ${where()}`);
    if(surface!=='carriageway'&&run.offRoad.at(-1)?.split(' ')[0]!==surface)run.offRoad.push(`${surface} ${where()}`);else if(surface==='carriageway'&&run.offRoad.length&&run.offRoad.at(-1)!=='on')run.offRoad.push('on');
    if(Math.abs(car.speed)<.1){if(!stand)standWhy=why;stand+=DT;if(why)standWhy=why}else{if(stand>12)run.stood.push({at:where(),seconds:Math.round(stand),why:standWhy});stand=0}
    // The modules, in the app's order.
    signals?.fixedUpdate(DT);instructor.fixedUpdate(DT);traffic?.fixedUpdate(DT);examiner.fixedUpdate(DT);assessor.fixedUpdate(DT);
    // (Pulling up is asked for by the instructor, in the lesson on it.)
    if(said.length>was){for(const q of said.slice(was))if(q.by==='instructor'&&/^Pull up on the left at the next safe place, please/.test(q.text))pullIn=true;was=said.length}
    if(speaking&&time>=until){(speaking as Said).to=time;speaking=null;start()}
    // The ticks on the screen.
    const ticks:RoutineStep[]=instructor.routine()??[];
    if(ticks.length){
      const cur=metNow();
      if(cur&&ticks.some(t=>/Mirrors|Interior mirror|No signal|Signal/.test(t.label))&&!ticks.some(t=>/shoulder/.test(t.label)))for(const t of ticks)if(t.state==='done')cur.ticks[t.label]??=time;else if(t.state==='wrong')cur.ticks[`wrong: ${t.label}`]??=time;
    }
    for(const c of location.crossings){if(counted.has(c.id))continue;const r=location.roads.find(r=>r.id===c.roadId)!,p=pointAtAlong(r,c.along);if(Math.hypot(p.x-car.position.x,p.z-car.position.z)<3.5){counted.add(c.id);run.crossings++}}
  }
  run.finished=over;run.why=over?'done':`time limit (${examiner.phase}${examiner.manoeuvre?` ${examiner.manoeuvre.kind} ${examiner.manoeuvre.phase} ${examiner.manoeuvre.waiting}`:''}, step ${examiner.index} of ${examiner.steps.length})`;run.seconds=time;
  for(const m of run.manoeuvres)if(m.done<0)m.skipped=true;
  run.notes=instructor.notes();run.counts=instructor.counts;
  run.findings=assessor.finish('lesson',over?'completed':'time-limit',time).findings.map(f=>({rule:f.ruleId,severity:f.severity,text:f.explanation}));
  return run;
}
export {MANOEUVRE_NAMES,isBayPark};
