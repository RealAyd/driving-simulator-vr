import type {Location,Vec2} from '../../src/contracts';
import {LaneUsers,learnerIn,onLane,type LaneUser} from '../../src/actors/laneUsers';
import {EventLog} from '../../src/app/eventLog';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {LANE_WORDS} from '../../src/lessons/laneCoach';
import {Instructor} from '../../src/lessons/instructor';
import {LESSONS,planLesson} from '../../src/lessons/syllabus';
import {Examiner} from '../../src/test/examiner';
import {MOVE_OFF_WORDS} from '../../src/test/manoeuvres';
import {RoadNetwork} from '../../src/test/route';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {boxesOverlap,type StaticObstacles} from '../../src/world/obstacles';
import {surfaceAt} from '../../src/world/roadGeometry';
import {laneWay} from '../../src/world/lanes/way';

/**
 * A Country roads lesson driven to its end as the app runs it, headless: the lane with its banks, those met on it, the examiner, the
 * instructor and the marking, steered by the assisted steering. The driver is careful, or does what `LaneMistakes` says.
 */
export interface LaneMistakes{
  /** At this speed (m/s) wherever the steering can hold the lane; braking for the bends late. */
  fast?:number;
  /** On until nose to nose, never into a place nor back to one. */
  noPlaces?:boolean;
  /** Stops short of every place and sits there. */
  shy?:boolean;
  /** Right up behind whoever is slower; by people at speed; over the mud at speed. */
  close?:boolean;rush?:number;
  /** Backs up without looking round. */
  noLook?:boolean;
  /** Stops out on the lane at the end. */
  onLane?:boolean;
}
export interface LaneRun{finished:boolean;seconds:number;hits:string[];offRoad:string[];said:string[];notes:string[];counts:{manoeuvres:number;good:number;improve:number};
  tally:{bends:number;slow:number;met:number;well:number};met:Array<{id:string;backed:boolean;asked:string[];seconds:number;speed:number;room:number}>;steps:string[];
  findings:string[];stood:number;standing:string;reversed:number;top:number}

const DT=1/60;
export function driveLane(location:Location,obstacles:StaticObstacles,id:string,o:{seed?:number;mistakes?:LaneMistakes;reminders?:boolean;limit?:number;watch?:(t:number,car:VehicleState,users:readonly LaneUser[],why:string)=>void}={}):LaneRun{
  const lesson=LESSONS.find(l=>l.id===id)!,way=laneWay(location)!,wrong=o.mistakes??{},sp=location.spawn,places=location.lane!.places,end=places.find(p=>p.kind==='end')!;
  let time=0,indicator:'off'|'left'|'right'='off',surface:'carriageway'|'pavement'|'none'='carriageway',over=false,asked=false;
  let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
  const events=new EventLog(()=>time),net=new RoadNetwork(location),pose=()=>({position:{...car.position},heading:car.heading});
  const users=new LaneUsers(way,onLane(way,()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed})),()=>time,o.seed??1);
  const assessor=new MockTestAssessor({location,events,now:()=>time,learner:()=>({pose:pose(),speed:car.speed,indicator,surface}),traffic:()=>[],parked:[],signals:()=>[]});
  const run:LaneRun={finished:false,seconds:0,hits:[],offRoad:[],said:[],notes:[],counts:{manoeuvres:0,good:0,improve:0},tally:{bends:0,slow:0,met:0,well:0},met:[],steps:[],findings:[],stood:0,standing:'',reversed:0,top:0};
  const say=(t:string)=>run.said.push(t);
  const instructor=new Instructor({location,lesson,events,now:()=>time,learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:Math.abs(car.speed),indicator}),traffic:()=>[],signals:()=>[],parked:[],say,unsay:()=>{},reminders:o.reminders??true,assisted:()=>true,lane:users});
  const examiner=new Examiner(net,()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:Math.abs(car.speed)}),{target:lesson.length,seed:o.seed??1,events,say,onComplete:()=>{over=true},toTheEnd:true,
    planner:(s,target,seed)=>planLesson(net,lesson,location,s,target,seed),words:{briefing:`${lesson.say} ${MOVE_OFF_WORDS}`,pullUp:LANE_WORDS.end,end:'Well done. Let\'s go through how it went.'},
    listener:{pullUp:()=>{asked=true},pulledUp:()=>{assessor.pulledUp?.();instructor.pulledUp()}}});
  users.reset();examiner.reset();assessor.reset();instructor.reset();
  let steered='',assist=new SteeringAssist([{x:0,z:0},{x:1,z:0}] as Vec2[],LEARNER_CAR),stand=0,why='';
  const asks=new Map<string,Set<string>>(),began=new Map<string,number>();
  // (A look all round before moving off.)
  const looks=['left-shoulder','left-door','interior','right-door','right-shoulder'].map((target,i)=>({at:1+i*.5,target}));
  const limit=o.limit??600;
  for(;time<limit&&!over;){
    while(looks.length&&looks[0]!.at<=time)events.emit('observation.dwell',{target:looks.shift()!.target});
    const l=users.learner()!,coach=instructor.lane!,turn=coach.steering();
    if(turn.key!==steered){steered=turn.key;assist.setPath(turn.path(),pose());assist.setReversePath(turn.back())}
    // How fast, and what to stop for.
    let v=wrong.fast??Math.min(13,users.ahead.speed(l.s),users.ahead.speed(l.s+Math.max(2,l.speed*.8))),back=false;why='';
    const stopAt=(d:number,w:string)=>{const m=d<=.3?0:Math.sqrt(2*2*d);if(m<v){v=m;why=w}},slow=(m:number,d:number,w:string)=>{const x=Math.sqrt(m*m+2*1.8*Math.max(0,d));if(x<v){v=x;why=w}};
    if(time<4)stopAt(0,'before moving off');
    for(const u of users.users){
      if(!u.visible)continue;
      const gap=Math.abs(u.s-l.s)-u.halfLength-2.15,ahead=u.s>l.s-1,across=Math.abs(u.lat-l.lat)-u.halfWidth-.9;
      if(u.seenAt===null||!ahead)continue;
      if(u.def.kind==='oncoming'&&u.meeting){
        const {ask,place}=u.meeting;
        (asks.get(u.id)??asks.set(u.id,new Set()).get(u.id)!).add(ask);if(!began.has(u.id))began.set(u.id,time);
        if(wrong.noPlaces&&ask!=='through')stopAt(gap-3,`nose to nose with ${u.id}`);
        else if(wrong.shy&&ask!=='through')stopAt(place?Math.min(gap-3,place.at-place.length/2-14-l.s):gap-3,`short of a place for ${u.id}`);
        else if(ask==='in'||ask==='wait'&&place?.side==='left'){if(place!.at+1>l.s)stopAt(place!.at-l.s,`in ${place!.id} for ${u.id}`);else stopAt(learnerIn(way,place!,l)?0:gap-4,`in ${place!.id} for ${u.id}`)}
        else if(ask==='opposite'||ask==='wait'&&place)stopAt(place!.at-l.s,`beside ${place!.id} for ${u.id}`);
        else if(ask==='back'){
          if(!began.has(`look ${u.id}`)&&!wrong.noLook){began.set(`look ${u.id}`,time);looks.push(...['left-shoulder','left-door','interior','right-door','right-shoulder'].map((target,i)=>({at:time+.5+i*.4,target})))}
          if(time<(began.get(`look ${u.id}`)??-9)+3||car.speed>.1)stopAt(0,'looking round');else if(l.s-place!.at>.4){back=true;why=`backing for ${u.id}`}else stopAt(0,'backed')}
        else if(ask==='through')slow(3.5,gap,'by');
        else stopAt(gap-6,`for ${u.id}`);
      }
      if(u.body==='walker'){slow(wrong.rush??3.6,gap-4,'walker');if(across<.25)stopAt(gap-2,'walker')}
      if(u.def.kind==='ahead'){
        if(across<1){const keep=wrong.close?1.6:Math.max(8,l.speed*2);if(wrong.close){const m=Math.max(0,u.speed+(gap-keep)*1.2);if(m<v){v=m;why=u.id}}else{const m=Math.max(0,u.speed+(gap-keep)*.35);if(m<v){v=m;why=u.id}}}
        else slow(wrong.rush??5.5,gap-3,'passing');
      }
    }
    if(!wrong.close)for(const m of location.lane!.mud)if(l.s<m.at+m.length/2)slow(7.5,m.at-m.length/2-l.s-2,'mud');
    if(asked){if(wrong.onLane)stopAt(0,'on the lane');else if(l.s<end.at+6)stopAt(end.at-l.s,'the lay-by')}
    let throttle=0,brake=0,steer=0;
    if(back){
      const rest=l.s-(users.users.find(u=>u.meeting?.ask==='back')?.meeting!.place!.at??l.s);
      throttle=car.speed>-Math.min(1.8,.5+rest*.4)?.4:0;brake=car.speed>.1?1:0;steer=assist.steerReverse(car,car.speed);run.reversed+=Math.max(0,-car.speed)*DT;
    }else if(car.speed<-.05)brake=1;
    else{
      const bend=assist.brakeFor(car,car.speed)*(wrong.fast?.55:1);
      throttle=car.speed<v-.1?.55:0;brake=Math.max(bend,car.speed>v+.15||v===0?Math.min(1,(car.speed-v)*.7+(v===0?.5:0)):0);if(brake>0)throttle=0;steer=assist.steer(car,car.speed);
    }
    car=stepVehicle(car,{throttle,brake,steer,reverse:back},LEARNER_CAR,DT);time+=DT;run.top=Math.max(run.top,car.speed);
    const where=`${l.s.toFixed(0)} m, ${time.toFixed(0)} s`;
    surface=(surfaceAt(location,car.position.x,car.position.z)?.kind??'none') as typeof surface;
    if(surface!=='carriageway'&&!run.offRoad.length)run.offRoad.push(`${surface} ${where}`);
    const hit=obstacles.firstCollision(pose(),.9,2.15);if(hit&&!run.hits.some(h=>h.startsWith(hit.slice(0,11))))run.hits.push(`${hit} ${where}`);
    for(const u of users.users)if(u.visible&&boxesOverlap({id:'car',cx:car.position.x,cz:car.position.z,heading:car.heading,halfW:.9,halfD:2.15},{id:u.id,cx:u.pose.position.x,cz:u.pose.position.z,heading:u.pose.heading,halfW:u.halfWidth,halfD:u.halfLength})&&!run.hits.some(h=>h.startsWith(u.id)))run.hits.push(`${u.id} ${where}`);
    stand=Math.abs(car.speed)<.1&&time>6&&examiner.phase!=='stopping'?stand+DT:0;if(stand>run.stood){run.stood=stand;run.standing=`${why} ${where}`}
    users.fixedUpdate(DT);instructor.fixedUpdate(DT);examiner.fixedUpdate(DT);assessor.fixedUpdate(DT);
    for(const s of instructor.routine()??[]){const k=`${s.label} ${s.state}`;if(!run.steps.includes(k))run.steps.push(k)}
    o.watch?.(time,car,users.users,why);
  }
  run.finished=over;run.seconds=Math.round(time);run.notes=instructor.notes();run.counts=instructor.counts;run.tally={...instructor.lane!.tally};
  run.met=users.users.map(u=>({id:u.id,backed:u.backedUp,asked:[...asks.get(u.id)??[]],seconds:Math.round((u.passedAt??time)-(began.get(u.id)??u.passedAt??time)),speed:+u.passing.speed.toFixed(1),room:+u.passing.room.toFixed(2)}));
  run.findings=assessor.finish('lesson',over?'completed':'time-limit',time).findings.map(f=>`${f.ruleId} ${f.severity}`);
  return run;
}
