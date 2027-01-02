import {expect,it} from 'vitest';
import {parseLocation,type Location,type Pose} from '../../src/contracts';
import {EventLog} from '../../src/app/eventLog';
import {motorwayOf} from '../../src/motorway/layout';
import {MotorwayTraffic} from '../../src/motorway/traffic';
import {MotorwayAssist} from '../../src/motorway/steering';
import {MotorwayCoach,startOf,type MotorwayLesson} from '../../src/motorway/coach';
import {MOTORWAY_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {boxesOverlap,type Box} from '../../src/world/obstacles';

/**
 * A motorway lesson driven to its end as the app runs it (main.ts buildExercise), headless: the car as it is, the assisted
 * steering, the traffic and the instructor. The driver is careful, or makes the mistakes in `Wrong`.
 */
export interface Wrong{
  noMirrors?:boolean;noSignal?:boolean;signalFirst?:boolean;noShoulder?:boolean;
  /** Never faster than this (mph). */
  slow?:number;
  /** Off the motorway before the slip road: slows on it to this (mph). */
  brakeEarly?:number;
  /** Not slowing on the slip road off. */
  fastOff?:boolean;
  /** The accelerator held down the whole way. */
  flat?:boolean;
  neverOvertake?:boolean;staysOut?:boolean;closedLane?:boolean;ignoresSigns?:boolean;missExit?:boolean;tailgates?:boolean;
  /** Out of the left lane straight after joining. */
  outAtOnce?:boolean;lateSignal?:boolean;keepsSignal?:boolean;
}
export interface MotorwayRun{finished:string|null;seconds:number;said:Array<{at:number;s:number;text:string}>;notes:string[];counts:{manoeuvres:number;good:number;improve:number};
  hits:string[];bumps:string[];forced:number;joinMph:number|null;/** Fastest (mph), how far from its line across the steering let it get (metres), and the speed where the joining lane begins. */topMph:number;noseMph:number;minGap:number;offRoad:number;/** The most the assisted steering braked for a bend. */eased:number;lanes:number[];state:MotorwayCoach['state'];ticks:string[]}

const node=(m:string)=>import(/* @vite-ignore */ m);
let place:Location|null=null;
export async function motorwayPlace():Promise<Location>{
  if(!place){const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');place=parseLocation(JSON.parse(gunzipSync(readFileSync('public/scenes/m5-j27-j28.json.gz')).toString()).location)}
  return place;
}
const boxOf=(id:string,p:Pose,halfW:number,halfD:number):Box=>({id,cx:p.position.x,cz:p.position.z,heading:p.heading,halfW,halfD});
const near=(a:Box,b:Box)=>Math.hypot(a.cx-b.cx,a.cz-b.cz)<12;
interface Plan{side:'left'|'right';go:()=>boolean;at:number;step:number}
const DT=1/60,MPH=1/2.237;

export async function driveMotorway(lesson:MotorwayLesson,o:{seed?:number;count?:number;wrong?:Wrong;reminders?:boolean;limit?:number;watch?:(t:number,car:VehicleState,coach:MotorwayCoach,traffic:MotorwayTraffic|null)=>void}={}):Promise<MotorwayRun>{
  const road=motorwayOf(await motorwayPlace())!,wrong=o.wrong??{},from=startOf(road,lesson);
  let time=0,indicator:'off'|'left'|'right'='off',finished=null as string|null;
  const events=new EventLog(()=>time);
  let car:VehicleState={position:{...from.pose.position},heading:from.pose.heading,speed:from.speed,steerAngle:0};
  const pose=():Pose=>({position:car.position,heading:car.heading}),learner=()=>({pose:pose(),speed:car.speed,indicator});
  const traffic=(o.count??16)>0?new MotorwayTraffic(road,{count:o.count??16,seed:o.seed??1,learner,signals:()=>coach?.signals??null}):null;
  const assist=new MotorwayAssist(road,MOTORWAY_CAR,from.pose);
  const said:MotorwayRun['said']=[];
  const coach:MotorwayCoach=new MotorwayCoach({road,lesson,events,now:()=>time,learner,traffic,say:text=>said.push({at:time,s:coach?.state.s??0,text}),finish:how=>{finished=how},reminders:o.reminders??true});
  const run:MotorwayRun={finished,seconds:0,said,notes:[],counts:coach.counts,hits:[],bumps:[],forced:0,joinMph:null,topMph:0,noseMph:0,minGap:Infinity,offRoad:0,eased:0,lanes:[],state:coach.state,ticks:[]};
  const look=(target:string)=>events.emit('observation.dwell',{target,seconds:.4});
  let press=0,pressed=0,plan=null as Plan|null,quiet=0;const hit=new Set<string>();
  /** Mirrors, signal, a look, then over when it is clear. */
  const change=(side:'left'|'right',go:()=>boolean)=>{if(!plan&&time>quiet)plan={side,go,at:time,step:0}};
  const clear=(lane:number)=>{const b=traffic?.beside(coach.state.s,lane);return !b||(!b.ahead||b.ahead.gap>Math.max(9,car.speed*.8+(car.speed-b.ahead.v)*4))&&(!b.behind||b.behind.gap>Math.max(9,b.behind.v*.6+(b.behind.v-car.speed)*7))};
  while(!finished&&time<(o.limit??420)){
    const st=coach.state,{join:j,leave:v}=road,zone=coach.signals;
    // ---- What to do next ----
    if(!st.joined&&st.s>j.nose-170&&!wrong.noMirrors||!st.joined&&st.s>j.nose-120)change('right',()=>coach.state.s>j.nose+12&&clear(0));
    if(st.joined&&lesson==='join'&&wrong.outAtOnce&&st.lane===0&&assist.lane===0)change('right',()=>clear(1));
    if(lesson==='drive'&&st.joined){
      const at=st.lead?traffic!.placeOf(st.lead):null;
      if(at&&st.lane===0&&!st.passed&&!wrong.neverOvertake&&at.s-st.s<120&&at.s>st.s)change('right',()=>clear(1));
      if(st.lane>0&&!wrong.staysOut&&!(wrong.closedLane&&zone&&st.s>zone.from-800&&st.s<zone.to)&&(st.passed&&(!at||st.s-at.s>34)||!st.lead))change('left',()=>clear(st.lane-1));
      if(wrong.closedLane&&zone&&st.s>zone.from-500&&st.s<zone.to&&st.lane<2)change('right',()=>clear(st.lane+1));
    }
    if(lesson==='leave'&&!wrong.missExit&&!st.left&&st.s>road.signs.find(q=>q.kind==='count-300')!.s-(wrong.lateSignal?-170:45))change('left',()=>coach.state.s>v.taper+30);
    // (No gap for a long while, with the signal on: off again, and on along this lane for now.)
    if(plan&&plan.step===2&&st.lane>=0&&time-plan.at>9&&lesson==='drive'){indicator='off';plan=null;quiet=time+3}
    if(plan){
      const p=plan;
      const does=(k:number,after:number,what:()=>void)=>{if(p.step===k&&time-p.at>after){p.step++;what()}};
      const mirrors=()=>{if(!wrong.noMirrors){look('interior');look(`${p.side}-door`)}},sig=()=>{if(!wrong.noSignal)indicator=p.side};
      does(0,.4,wrong.signalFirst?sig:mirrors);does(1,1.2,wrong.signalFirst?mirrors:sig);
      if(p.step===2&&time-p.at>3.2&&p.go()){p.step=3;if(!wrong.noShoulder&&p.side==='right')look('right-shoulder');p.at=time-10}
      does(3,10.5,()=>{press=p.side==='right'?.5:-.5;pressed=time});
      if(p.step===4&&time-p.at>14.6){if(!wrong.keepsSignal&&!(lesson==='leave'&&st.left))indicator='off';plan=null;quiet=time+1}
      // (Out of time on the joining lane: taken in by its taper.)
      if(p.step===2&&st.joined&&p.side==='right'&&lesson==='join'&&!wrong.outAtOnce){indicator='off';plan=null;quiet=time+2}
    }
    if(time-pressed>.3)press=0;
    const over=assist.press(press,pose(),car.speed);void over;
    // ---- The pedals: up to the limit, two seconds behind, slower for the slip road off ----
    let want=Math.min(70,wrong.slow??99)*MPH;
    if(zone&&st.s>zone.from-250&&st.s<zone.to&&!wrong.ignoresSigns)want=Math.min(want,48.5*MPH);
    if(wrong.brakeEarly&&lesson==='leave'&&!st.left&&st.s>v.taper-400)want=wrong.brakeEarly*MPH;
    const p=pose().position,off=st.left?road.off.find(p.x,p.z,undefined,30):null;
    if(off&&!wrong.fastOff&&st.s>v.nose-60){const to=road.off.length-off.s-6;want=Math.min(want,Math.max(0,Math.sqrt(Math.max(0,2*1.5*(to-25)))),to<90?27*MPH:99);if(to<30)want=Math.min(want,Math.max(1.2,to*.3))}
    // (On the joining lane with somebody alongside: a little slower, to go in behind.)
    if(!st.joined&&st.s>j.nose-120&&traffic){
      const b=traffic.beside(st.s-4,0);if(!clear(0)&&b.ahead)want=Math.min(want,Math.max(b.ahead.v-(b.ahead.gap<12?2.5:0),12));else if(!clear(0)&&b.behind&&b.behind.gap<4)want=Math.min(want,b.behind.v-2.5);
      if(st.s>j.end-90&&!clear(0))want=Math.min(want,Math.sqrt(Math.max(1,2*2.2*(j.end-20-st.s))));
    }
    const a=st.joined&&!off?[st.lane,...(st.lane!==assist.lane&&assist.lane>=0?[assist.lane]:[])].filter(k=>k>=0).map(k=>traffic?.beside(st.s,k).ahead).filter(x=>!!x):[];
    // (Not past anyone on the left: back behind them instead.)
    const beside=st.joined&&!off&&st.lane>=0&&st.lane<2?traffic?.beside(st.s,st.lane+1).ahead:null;
    if(beside&&beside.gap<30&&beside.v>20)want=Math.min(want,beside.v-1);
    let pull=(want-car.speed)*.6;
    for(const x of a){run.minGap=Math.min(run.minGap,x!.gap);const time2=wrong.tailgates?.8:2.1;pull=Math.min(pull,(x!.v-car.speed)*.55+(x!.gap-3-car.speed*time2)*.07)}
    if(wrong.flat)pull=99;
    const throttle=pull>0?Math.min(1,pull/(MOTORWAY_CAR.acceleration*(1-car.speed/MOTORWAY_CAR.maxSpeed))):0,brake=pull<-.35?Math.min(1,(-pull-.35)/MOTORWAY_CAR.brakeDeceleration):0;
    // (The assisted steering eases off for a bend in the streets, as in main.ts: here it never may.)
    const eased=assist.brakeFor();run.eased=Math.max(run.eased,eased);
    car=stepVehicle(car,{throttle:brake||eased?0:throttle,brake:Math.max(brake,eased),steer:assist.steer({...pose(),steerAngle:car.steerAngle} as Pose,car.speed)},MOTORWAY_CAR,DT);
    run.topMph=Math.max(run.topMph,car.speed/MPH);if(st.s<j.nose)run.noseMph=car.speed/MPH;
    traffic?.fixedUpdate(DT);time+=DT;const before=coach.state.joined;coach.fixedUpdate(DT);
    if(!before&&coach.state.joined)run.joinMph=car.speed*2.237;
    const lane=coach.state.lane;if(run.lanes.at(-1)!==lane)run.lanes.push(lane);
    for(const k of coach.routine()??[]){const t=`${k.label}:${k.state}`;if(!run.ticks.includes(t))run.ticks.push(t)}
    // (As the app has it: a road user is a box; hitting one is an event.)
    const me=boxOf('car',pose(),.9,2.15),boxes=(traffic?.cars??[]).filter(c=>c.visible).map(c=>boxOf(c.id,c.pose,c.halfWidth,c.halfLength));
    for(const [i,b] of boxes.entries()){
      if(!hit.has(b.id)&&near(me,b)&&boxesOverlap(me,b)){hit.add(b.id);run.hits.push(`${b.id} at ${Math.round(coach.state.s)}`);events.emit('vehicle.collision',{obstacleId:b.id,speed:car.speed})}
      if(Math.round(time*60)%20===0)for(const d of boxes.slice(i+1))if(near(b,d)&&boxesOverlap(b,d)){const key=`${b.id} ${d.id}`;if(!run.bumps.includes(key))run.bumps.push(key)}
    }
    if(!road.under(car.position.x,car.position.z))run.offRoad+=DT;
    o.watch?.(time,car,coach,traffic);
  }
  return {...run,finished,seconds:time,notes:coach.notes(),counts:coach.counts,forced:traffic?.forced.size??0,state:coach.state};
}

/** The lesson driven well in twelve traffic patterns at each level: to its end, nothing hit, nobody made to brake, nothing to work on. */
export function drivenWell(lesson:MotorwayLesson):void{
  for(const [name,count] of [['quiet',10],['usual',16],['busy',24]] as const)
    it(`${lesson}, ${name} traffic: to the end, nothing hit, nobody made to brake, nothing to work on`,async()=>{
      for(let seed=1;seed<=12;seed++){
        const r=await driveMotorway(lesson,{seed,count}),where=`seed ${seed}`;
        expect(r.finished,where).toBe('completed');
        expect(r.hits,where).toEqual([]);
        // (Nor anybody else into anybody.)
        expect(r.bumps,where).toEqual([]);
        expect(r.forced,where).toBe(0);
        expect(r.offRoad,where).toBe(0);
        expect(r.notes.filter(n=>n.startsWith('To improve')),where).toEqual([]);
        if(lesson==='leave')expect(r.state.left,where).toBe(true);else expect(r.joinMph!,where).toBeGreaterThan(48);
        // (How fast is the learner's doing: the steering never slows the car; and at 70 nothing is marked.)
        expect(r.eased,where).toBe(0);expect(r.topMph,where).toBeGreaterThan(65);expect(r.topMph,where).toBeLessThan(71);
        if(lesson==='drive')expect(r.state.overtook,where).toBe(true);
      }
    },120_000);
}
