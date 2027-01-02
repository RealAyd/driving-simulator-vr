import {IMPROVE,INFO,type Pose,type Seconds,type SimModule} from '../contracts';
import type {EventLog} from '../app/eventLog';
import {CORRECTIONS,type RoutineStep} from '../lessons/instructor';
import type {MotorwayLayout} from './layout';

/**
 * The instructor on the motorway lessons (syllabus.ts: `motorway`): what is asked for, what is noticed, and the report.
 * The rules are The Highway Code's, motorways (253 to 274, as on gov.uk in October 2025) with 103, 124, 126, 133: join at the
 * traffic's speed without making anyone brake, and stay left to begin with (259); left lane unless overtaking, overtake on
 * the right only (264, 267, 268); two seconds (126, 260); signs and the red X (258, 261); the hard shoulder for emergencies
 * only (269, 271); into the left lane in good time to leave, and slow down on the slip road, not before it (273, 274).
 * Like the streets' instructor: a reminder only where something is not yet done, one at a time; a word on how it went.
 */
export type MotorwayLesson='join'|'drive'|'leave';
const MPH=1/2.237,mph=(v:number)=>v*2.237;
/** Joining slower than this (m/s) is too slow for the left lane's traffic: about 56 mph, where the lorries are. */
const JOIN_SPEED=50*MPH;
/** Slower than this along the motorway, with a clear road (m/s). */
const CRAWL=45*MPH;
/** How long before a lane is changed the mirrors count (seconds), and the look over the shoulder. */
const LOOKED=14,SHOULDER=7;
/** The signal is on at least this long before the car goes over (seconds). */
const WARNED=1;
/** Closer than this behind in the lane joined is cutting in (metres). */
const CUT_IN=8;
/** Nearly at the line of the slip road off (metres), and slow enough there (m/s). */
const AT_LINE=14,SLOW_SLIP=32*MPH,LINE_SPEED=12*MPH;
/** The lane signals of the second lesson: from where to where, past the end of the joining lane (metres), and what they show. */
const SIGNALS=[2750,3750] as const;
export const SIGNAL_LIMIT=50;

/** What the instructor says on the motorway that is not said anywhere else (phrases.ts has them recorded with the rest). */
export const MOTORWAY_SAYS={
  go:'When you\'re ready, accelerate down the slip road.',
  faster:'Build up your speed to match the traffic on the motorway.',
  shoulder:'Now a quick look over your right shoulder.',
  wait:'Someone is alongside. Adjust your speed and join behind them.',
  clear:'There is a gap. Steer right to join.',
  ending:'The slip road is ending. Join in a safe gap, or slow down and wait for one.',
  stay:'Well joined. Stay in the left lane until you are used to the speed.',
  cancel:'Cancel your signal.',
  slowJoin:'Next time, build up more speed on the slip road before you join.',
  forced:'You made someone brake. Wait for a gap so nobody has to slow down or swerve.',
  cutIn:'That was too close to the car behind. Leave more room before you move over.',
  slower:'There is a slower vehicle ahead. Plan to overtake it on the right.',
  out:'It is clear. Steer right to overtake.',
  back:'You are past. Mirrors, signal left, and move back to the left lane.',
  left:'Move back to the left lane when it is safe.',
  early:'Stay in the left lane until you are used to the speed.',
  undertook:'You passed on the left. Overtake only on the right.',
  tooSlow:'You are going too slowly for the motorway. Build up your speed.',
  hard:'That is the hard shoulder: it is for emergencies only. Steer back into the left lane.',
  stopped:'You must not stop on a motorway, except in an emergency.',
  solid:'Do not cross the solid white lines. Stay on the slip road until they end.',
  signs:'Look at the signs: the limit is 50, and the red X means the right-hand lane is closed.',
  redX:'Leave that lane now. You must not drive in a lane under a red X.',
  ended:'The restriction has ended. Build up your speed again if it is safe.',
  mile:'We leave at the next exit, one mile ahead. Be in the left lane in good time.',
  half:'Half a mile to our exit. Stay in the left lane.',
  leave:'Steer left into the leaving lane.',
  keepUp:'Keep your speed up until you are on the slip road.',
  slowNow:'Now slow down, and check your speedometer: you are going faster than it feels.',
  giveWay:'Be ready to give way at the end of the slip road.',
  missed:'We have missed the exit. Never reverse or turn round: carry on to the next one.',
  over:'That\'s the end of the lesson.'
} as const;
/** "Next time, …" after changing lane. */
export const MOTORWAY_NEXT=[
  ...(['left','right'] as const).flatMap(t=>[`check the interior mirror, then the ${t} mirror, before signalling`,`check the ${t} mirror too, after the interior mirror`,`check the interior mirror first, then the ${t} mirror`,`signal ${t} before you change lane`]),
  'check your mirrors before you signal, not after','look over your right shoulder before you move over','signal at the 300 yard marker','slow down more on the slip road before you reach the end'
] as const;

export interface MotorwayCoachInput{
  road:MotorwayLayout;lesson:MotorwayLesson;events:EventLog;now:()=>Seconds;
  learner:()=>{pose:Pose;speed:number;indicator:'off'|'left'|'right'};
  traffic:{beside(s:number,lane:number):{ahead:{gap:number;v:number;id:string}|null;behind:{gap:number;v:number;id:string}|null};readonly forced:ReadonlyMap<string,number>;
    lead(ahead:number,speed:number):{id:string}|null;release():void;placeOf(id:string):{s:number;lane:number;v:number}|null}|null;
  /** The lesson's own first line, said as it begins. */
  words?:string;
  say:(text:string)=>void;unsay?:(text:string)=>void;
  /** Reminders as the lesson goes (off at the hardest level: only how it went). */
  reminders?:boolean;
  /** The lesson is over: driven to its end, or stopped by a collision. */
  finish:(how:'completed'|'collision')=>void;
}
interface Change{from:number;to:number;at:number;s:number;side:'left'|'right';said:boolean;forced:number;join:boolean;speed:number;gap:number|null;faults:string[]}

export class MotorwayCoach implements SimModule{
  readonly id='instructor';
  private looks:Array<{time:number;target:string}>=[];
  private lastEvent=0;private lastSaid=-99;private said=new Set<string>();
  private good:string[]=[];private improve=new Map<string,{count:number;safety:boolean}>();private apart:string[]=[];
  private begun=0;private moved=false;
  /** Where the car is: along, across, the lane (−1: a slip road or beside the left lane). */
  private s=0;private lane=-1;private lat=0;private part:'lane'|'shoulder'|'slip'|null=null;
  private signal:'off'|'left'|'right'='off';private signalAt:number|null=null;private signalS=0;
  private change:Change|null=null;
  private joined:number|null=null;private joinedS=0;private earlyOut=false;private left=false;private missed=false;
  private held=new Map<string,number>();
  private lead:string|null=null;private passed=false;private overtook=false;private out=false;
  private signed=false;private signJudged=false;private closedSeen=false;private ended=false;
  private slowest=Infinity;private slowedFor=false;private finishing:number|null=null;private crashed=false;
  private rightOf:{id:string;since:number;last:number}|null=null;private undertakings=0;
  private asked:{text:string;done:()=>boolean}|null=null;
  /** Junctions joined at or left by. */
  private junctions=0;

  constructor(private readonly input:MotorwayCoachInput){this.reset()}

  reset():void{
    this.looks=[];this.said.clear();this.good=[];this.improve.clear();this.apart=[];this.lastSaid=-99;this.moved=false;this.signal='off';this.signalAt=null;this.change=null;
    this.joined=null;this.earlyOut=this.left=this.missed=false;this.held.clear();this.lead=null;this.passed=this.overtook=this.out=false;
    this.signed=this.signJudged=this.closedSeen=this.ended=false;this.slowest=Infinity;this.slowedFor=false;this.finishing=null;this.crashed=false;this.rightOf=null;this.undertakings=0;this.asked=null;this.junctions=0;this.lastChange=null;this.fast=null;this.sped.clear();this.watched=null;this.lastWhat='';this.close=false;this.opened=false;this.slipJudged=false;this.slipSlow=true;this.gapClear=false;this.passedAt=0;
    this.begun=this.input.now();this.s=0;this.lane=-1;this.part=null;
    const last=this.input.events.events.at(-1);this.lastEvent=last?Number(last.id.slice(3)):0;
    this.find();
    if(this.lane>=0){this.joined=this.begun;this.joinedS=this.s}
  }

  /** The side the next lane is on, for the look round: right to join or overtake, left to move back or leave. */
  get side():'left'|'right'{return this.lane<0&&this.joined===null?'right':this.signal!=='off'?this.signal:this.lane>0||this.input.lesson==='leave'&&this.s>this.input.road.leave.taper-900?'left':'right'}
  /** The limit on the lane signals where the car is, or null; and where the signals are. */
  get signals():{from:number;to:number;limit:number;closed:readonly number[]}|null{
    if(this.input.lesson!=='drive')return null;
    const [a,b]=signalPlaces(this.input.road);
    return {from:a,to:b,limit:SIGNAL_LIMIT*MPH,closed:[this.input.road.lanes-1]};
  }

  private say(text:string,quiet=0){this.lastSaid=this.input.now()+quiet;this.input.say(text)}
  /** A reminder: each once (`key`), and not on top of the last. */
  private prompt(key:string,text:string,done:()=>boolean=()=>false):void{
    if(this.input.reminders===false||this.said.has(key)||this.input.now()-this.lastSaid<2.5)return;
    this.said.add(key);this.asked={text,done};this.say(text);
  }
  /** Something that must be put right, said whatever the level; not again for a while. */
  private correct(key:string,say:string,lesson:string):void{
    const now=this.input.now();
    if(now-(this.held.get(`said-${key}`)??-99)<20)return;
    this.held.set(`said-${key}`,now);this.workOn(lesson,true);this.say(say);
  }
  private workOn(advice:string,safety=false){const line=`${advice[0]!.toUpperCase()}${advice.slice(1)}`,was=this.improve.get(line)??{count:0,safety};was.count++;this.improve.set(line,was)}
  private praise(what:string){if(!this.good.includes(what))this.good.push(what)}
  /** Whether something has gone on for so long (seconds). */
  private lasting(key:string,on:boolean,seconds:number):boolean{
    const now=this.input.now();
    if(!on){this.held.delete(key);return false}
    if(!this.held.has(key))this.held.set(key,now);
    return now-this.held.get(key)!>=seconds;
  }
  private looked(target:string,since:number,till=Infinity){return this.looks.some(k=>k.target===target&&k.time>=since&&k.time<=till)}

  private find():void{
    const {position:p}=this.input.learner().pose,road=this.input.road,q=road.driven.find(p.x,p.z),u=road.under(p.x,p.z);
    this.part=u?.part??null;
    if(!q)return;
    this.s=q.s;this.lat=q.lat;this.lane=q.lat>road.left?road.laneOf(q.lat):-1;
  }

  fixedUpdate(dt:Seconds):void{
    void dt;
    const now=this.input.now(),l=this.input.learner(),road=this.input.road,was=this.lane,evs=this.input.events.events;
    for(let i=evs.length-1;i>=0;i--){
      const e=evs[i]!;if(Number(e.id.slice(3))<=this.lastEvent)break;
      if(e.type==='observation.dwell')this.looks.push({time:e.time,target:String(e.payload['target'])});
      if(e.type==='vehicle.collision'&&!this.crashed){this.crashed=true;const c=CORRECTIONS['control-collision']!('serious',70);this.workOn(c.lesson,true);this.say(c.say);this.finishing=now+4}
    }
    if(evs.length)this.lastEvent=Math.max(this.lastEvent,Number(evs.at(-1)!.id.slice(3)));
    this.looks=this.looks.filter(k=>k.time>now-40);
    this.find();
    if(this.finishing!==null){if(now>=this.finishing){this.finishing=Infinity;this.input.finish(this.crashed?'collision':'completed')}return}
    if(!this.opened){this.opened=true;const text=[this.input.words,this.input.lesson==='leave'?'':MOTORWAY_SAYS.go].filter(Boolean).join(' ');if(text)this.say(text,2)}
    if(l.speed>1)this.moved=true;
    if(l.indicator!==this.signal){
      this.signal=l.indicator;this.signalAt=l.indicator==='off'?null:now;this.signalS=this.s;
      if(l.indicator!=='off'&&this.moved&&!this.looked('interior',now-LOOKED)&&!this.looked(`${l.indicator}-door`,now-LOOKED))
        this.prompt(`first-${Math.round(this.s/400)}`,'Mirrors before you signal: interior mirror, then the side mirror, then signal.');
    }
    if(this.asked?.done()){this.input.unsay?.(this.asked.text);this.asked=null}
    if(this.lane!==was&&this.moved)this.crossed(was,this.lane,l.speed);
    this.settle(now);
    this.always(now,l.speed);
    if(this.joined===null)this.joining(now,l);
    else if(this.input.lesson==='join')this.staying(now,l);
    else if(this.input.lesson==='drive')this.driving(now,l);
    else this.leaving(now,l);
    // (A signal left on, once the change is over.)
    if(this.joined!==null&&!this.change&&this.lasting('signal',l.indicator!=='off'&&!this.left&&!(this.input.lesson==='leave'&&l.indicator==='left'&&this.s>road.leave.taper-700)&&
      // (Given for a change that has been made; or on and on for none. Waiting for a gap with it on is as it should be.)
      ((this.signalAt??now)<=(this.lastChange??-99)?now-this.lastChange!>6:now-(this.signalAt??now)>25),1))
      {if(now-(this.held.get('cancelled')??-99)>25){this.held.set('cancelled',now);this.workOn('cancel your signal once you have changed lane');if(this.input.reminders!==false)this.say(MOTORWAY_SAYS.cancel)}}
  }
  private lastChange:number|null=null;

  // ---- Changing lane: judged the same way whether joining, overtaking, moving back or leaving ----
  private crossed(from:number,to:number,speed:number):void{
    const now=this.input.now(),side=to>from?'right' as const:'left' as const,join=from<0&&this.joined===null,road=this.input.road,faults:string[]=[];
    // (Back over the line it has just crossed: one change, not two.)
    if(this.change&&now-this.change.at<2.5&&to===this.change.from){this.change=null;return}
    const leaving=to<0;
    if(leaving&&!(this.s>road.leave.taper-5&&this.s<road.leave.nose+20))return;
    const at=this.signalAt!==null&&this.signal===side?this.signalAt:null,before=(at??now)+.05,since=(at??now)-LOOKED;
    const inside=this.looked('interior',since,before),door=this.looked(`${side}-door`,since,before),late=this.looked('interior',since)||this.looked(`${side}-door`,since);
    if(!inside&&!door)faults.push(late&&at!==null?'check your mirrors before you signal, not after':`check the interior mirror, then the ${side} mirror, before signalling`);
    else if(!door)faults.push(`check the ${side} mirror too, after the interior mirror`);
    else if(!inside)faults.push(`check the interior mirror first, then the ${side} mirror`);
    if(at===null||now-at<WARNED)faults.push(`signal ${side} before you change lane`);
    // (Going right, whoever is beside the car is coming past: the blind spot too.)
    if(side==='right'&&!this.looked('right-shoulder',now-SHOULDER))faults.push('look over your right shoulder before you move over');
    const behind=leaving?null:this.input.traffic?.beside(this.s,to).behind??null;
    this.change={from,to,at:now,s:this.s,side,said:false,forced:this.input.traffic?.forced.size??0,join,speed,gap:behind?.gap??null,faults};
    this.lastChange=now;
    if(join){this.joined=now;this.joinedS=this.s;this.junctions++}
    if(leaving){this.left=true;this.junctions++}
    if(side==='right'&&!join)this.out=true;
  }
  /** A few seconds on: whether anyone had to brake is known by then. */
  private settle(now:number):void{
    // (Or a little later: whoever was further back comes up to the car and has to brake then.)
    const w=this.watched;
    if(w&&(this.input.traffic?.forced.size??0)>w.forced){this.watched=null;this.forcedOne()}else if(w&&now-w.at>8)this.watched=null;
    const c=this.change;if(!c||now-c.at<2.2)return;
    this.change=null;
    const what=c.join?'Joining the motorway':c.to<0?'Leaving the motorway':c.side==='right'?'Moving out to overtake':'Moving back in';
    const forced=(this.input.traffic?.forced.size??0)>c.forced,close=!forced&&c.gap!==null&&c.gap<CUT_IN;
    if(!forced)this.watched={at:c.at,forced:c.forced};
    if(close)this.workOn('leave more room in front of whoever is behind when you change lane',true);
    if(c.join&&c.speed<JOIN_SPEED)this.workOn(`build up your speed on the slip road before you join (you joined at ${mph(c.speed).toFixed(0)} mph)`);
    for(const f of c.faults)this.workOn(f);
    if(c.to<0&&this.signalMark()==='late')this.workOn('signal at the 300 yard marker');
    if(forced)this.forcedOne();else if(close)this.say(MOTORWAY_SAYS.cutIn);
    else if(c.join&&c.speed<JOIN_SPEED)this.say(MOTORWAY_SAYS.slowJoin);
    else if(c.faults.length)this.say(`Next time, ${c.faults[0]}.`);
    else if(c.to<0&&this.signalMark()==='late')this.say('Next time, signal at the 300 yard marker.');
    else{this.lastWhat=`${what}: mirrors, signal and a safe gap.`;this.praise(this.lastWhat);this.say(c.join?MOTORWAY_SAYS.stay:'Well done, that was good.')}
  }
  private watched:{at:number;forced:number}|null=null;
  private forcedOne():void{
    const w=this.good.indexOf(this.lastWhat);if(w>=0)this.good.splice(w,1);
    this.workOn('leave a gap so nobody has to brake or swerve when you change lane',true);this.say(MOTORWAY_SAYS.forced);
  }
  private lastWhat='';private close=false;
  /** Whether the signal to leave was on by about the 300 yard marker. */
  private signalMark():'good'|'late'|'early'|null{
    const at=this.input.road.signs.find(k=>k.kind==='count-300')!.s;
    return this.signal!=='left'?'late':this.signalS<at-260?'early':this.signalS>at+90?'late':'good';
  }

  // ---- What holds the whole way ----
  private always(now:number,speed:number):void{
    const road=this.input.road,on=this.joined!==null&&!this.left,zone=this.signals,inZone=!!zone&&this.s>zone.from&&this.s<zone.to;
    const limit=inZone?SIGNAL_LIMIT:road.place.speedLimitMph;
    // Over the limit: a fault as the marking has it everywhere (mockTest.ts: more than 3 mph over for more than 2 s, and the same one
    // until the car is back within 1). Nothing holds the car; it is said once each time, and how fast it got is in the report.
    const over=mph(speed)-limit;
    if(this.fast&&(over<1||this.fast.limit!==limit))this.fast=null;
    if(over>3){
      this.fast??={since:now,limit,worst:0,told:false};this.fast.worst=Math.max(this.fast.worst,mph(speed));
      if(now-this.fast.since>2){
        const was=this.sped.get(limit)??{count:0,worst:0};
        if(!this.fast.told){this.fast.told=true;was.count++;this.say(CORRECTIONS['speed-limit']!('minor',limit).say)}
        was.worst=Math.max(was.worst,this.fast.worst);this.sped.set(limit,was);
      }
    }
    if(inZone&&this.lasting('closed',this.lane===zone!.closed[0]&&this.lat>road.right-road.lane+.3,.6))this.correct('red-x',MOTORWAY_SAYS.redX,'never drive in a lane under a red X');
    if(this.lasting('shoulder',this.part==='shoulder'&&this.moved&&this.s>road.join.nose-200,1))this.correct('hard-shoulder',MOTORWAY_SAYS.hard,'keep off the hard shoulder: it is for emergencies only');
    if(this.lasting('off',this.part===null&&this.moved&&this.s>road.join.start&&this.s<road.leave.end-5,.8)){
      const gore=this.joined===null&&this.s<road.join.nose+10&&this.lat>road.slipAt(this.s);
      if(gore)this.correct('solid',MOTORWAY_SAYS.solid,'stay on the slip road until the solid white lines end');
      else{const c=CORRECTIONS['control-off-road']!('serious',70);this.correct('off-road',c.say,c.lesson)}
    }
    if(this.lasting('stopped',this.moved&&speed<1&&!this.left,2))this.correct('stopped',MOTORWAY_SAYS.stopped,'never stop on a motorway, except in an emergency');
    if(!on||this.lane<0)return;
    const t=this.input.traffic?.beside(this.s,this.lane).ahead??null,gap=t?t.gap/Math.max(speed,1):Infinity;
    // (Two seconds, and some: a gap somebody else has just made shorter takes a while to open again.)
    if(this.lasting('gap',gap<1.5&&speed>8&&now-(this.lastChange??-99)>4,4)){const c=CORRECTIONS['following-distance']!('minor',70);this.correct('gap',c.say,c.lesson);this.close=true}
    else if(this.lasting('kept',gap<5&&gap>=1.9,8))this.praise('A two-second gap or more to the one in front.');
    if(this.lasting('crawl',speed<(inZone?35*MPH:CRAWL)&&gap>4&&now-(this.joined??now)>14&&!this.ended||this.ended&&speed<CRAWL&&gap>4&&this.s>(zone?.to??0)+500,6))this.correct('crawl',MOTORWAY_SAYS.tooSlow,'keep up a steady speed: going too slowly on a motorway is dangerous too');
    // Out of the left lane with nothing there to overtake.
    if(this.lane>0){
      const left=this.input.traffic?.beside(this.s,this.lane-1)??{ahead:null,behind:null},clear=(!left.ahead||left.ahead.gap>Math.max(speed*4,60)||left.ahead.v>speed+1)&&(!left.behind||left.behind.gap>25);
      if(this.lasting('middle',clear&&!this.change,9)){if(this.joined!==null&&now-this.joined>12)this.correct('middle',MOTORWAY_SAYS.left,'keep to the left lane unless you are overtaking')}
    }else this.held.delete('middle');
    // Passing on the left of somebody (not in a queue).
    for(const lane of [this.lane+1]){
      if(lane>=road.lanes||!this.input.traffic)break;
      const r=this.input.traffic.beside(this.s,lane);
      // (In front there for some seconds: not somebody who has only just moved in beside the car; and not where
      // the signs hold every lane to the same speed.)
      const was=this.rightOf;
      if(!inZone&&r.behind&&was?.id===r.behind.id&&was.last-was.since>5&&speed>r.behind.v+2&&r.behind.gap>1&&r.behind.v>45*MPH&&now-(this.lastChange??-99)>5){
        this.rightOf=null;this.undertakings++;this.correct('undertook',MOTORWAY_SAYS.undertook,'overtake only on the right');
      }else if(r.ahead&&r.ahead.gap<40&&!(was&&was.id===r.behind?.id&&r.behind.gap<30)){if(was?.id===r.ahead.id)was.last=now;else this.rightOf={id:r.ahead.id,since:now,last:now}}
      else if(was?.id!==r.behind?.id)this.rightOf=null;
    }
  }

  // ---- Joining ----
  private joining(now:number,l:{speed:number;indicator:string}):void{
    const {join:j}=this.input.road,s=this.s,near=this.input.traffic?.beside(s,0)??{ahead:null,behind:null},since=now-LOOKED;
    const clear=(!near.ahead||near.ahead.gap>Math.max(8,l.speed*.7+(l.speed-near.ahead.v)*4))&&(!near.behind||near.behind.gap>Math.max(12,near.behind.v*.7+(near.behind.v-l.speed)*4));
    this.gapClear=clear;
    const faster=()=>this.input.learner().speed>JOIN_SPEED;
    // (What is asked is what it takes to be there by the nose: the car reaches about 60 mph in 410 m.)
    if(this.moved&&s>j.start+90&&s<j.nose&&l.speed<Math.min(JOIN_SPEED,Math.sqrt(Math.max(0,s-j.start-30))*1.15))this.prompt('faster',MOTORWAY_SAYS.faster,faster);
    if(s>j.nose-210&&!this.looked('interior',since))this.prompt('mirrors','Interior mirror first, then your right mirror.',()=>this.looked('interior',this.input.now()-LOOKED)&&this.looked('right-door',this.input.now()-LOOKED));
    else if(s>j.nose-180&&!this.looked('right-door',since)&&l.indicator!=='right')this.prompt('door','Now your right mirror, then signal.',()=>this.signal==='right');
    else if(s>j.nose-130&&l.indicator!=='right')this.prompt('signal','Signal right now.',()=>this.signal==='right');
    else if(s>j.nose-40&&!this.looked('right-shoulder',now-SHOULDER))this.prompt('shoulder',MOTORWAY_SAYS.shoulder,()=>this.looked('right-shoulder',this.input.now()-SHOULDER));
    else if(s>j.nose+15&&s<j.end-70&&!clear)this.prompt('wait',MOTORWAY_SAYS.wait,()=>this.gapClear);
    else if(s>j.nose+10&&s<j.end-20&&clear&&this.looked('right-shoulder',now-SHOULDER))this.prompt('clear',MOTORWAY_SAYS.clear,()=>this.joined!==null);
    if(s>j.end-75&&l.speed>3)this.prompt('ending',MOTORWAY_SAYS.ending,()=>this.joined!==null);
  }
  private gapClear=false;
  /** Over the limit now, and the times it has been, by limit. */
  private fast:{since:number;limit:number;worst:number;told:boolean}|null=null;private sped=new Map<number,{count:number;worst:number}>();

  private staying(now:number,l:{speed:number}):void{
    if(this.lane>0&&!this.earlyOut&&now-this.joined!<20){this.earlyOut=true;this.workOn('stay in the left lane after joining until you are used to the speed');this.say(MOTORWAY_SAYS.early)}
    if(!this.earlyOut&&now-this.joined!>=20)this.praise('Stayed in the left lane after joining, getting used to the speed.');
    if(now-this.joined!>38&&this.s>this.input.road.join.taper+900&&!this.change)this.over();
    void l;
  }

  // ---- Driving along: overtaking, and the signs ----
  private driving(now:number,l:{speed:number;indicator:string}):void{
    const road=this.input.road,traffic=this.input.traffic,zone=this.signals!,from=road.join.taper;
    // A slow lorry to overtake, once the learner is up to speed in the left lane.
    if(traffic&&!this.lead&&!this.said.has('led')&&this.s>from+250&&this.s<from+1100&&this.lane===0&&l.speed>52*MPH&&now-this.joined!>10){this.said.add('led');this.lead=traffic.lead(190,46*MPH)?.id??null}
    const at=this.lead?traffic!.placeOf(this.lead):null;
    if(at&&!this.passed){
      const gap=at.s-this.s,right=traffic!.beside(this.s,1),since=now-LOOKED;
      this.gapClear=(!right.ahead||right.ahead.gap>l.speed*1.2)&&(!right.behind||right.behind.gap>Math.max(20,right.behind.v*.8+(right.behind.v-l.speed)*6));
      if(this.lane===0&&gap>0&&gap<150){
        this.prompt('lorry',MOTORWAY_SAYS.slower);
        if(gap<115){
          if(!this.looked('interior',since))this.prompt('o-mirrors','Interior mirror first, then your right mirror.',()=>this.looked('right-door',this.input.now()-LOOKED));
          else if(!this.looked('right-door',since)&&l.indicator!=='right')this.prompt('o-door','Now your right mirror, then signal.',()=>this.signal==='right');
          else if(l.indicator!=='right')this.prompt('o-signal','Signal right now.',()=>this.signal==='right');
          else if(!this.looked('right-shoulder',now-SHOULDER))this.prompt('o-shoulder',MOTORWAY_SAYS.shoulder,()=>this.looked('right-shoulder',this.input.now()-SHOULDER));
          else if(this.gapClear)this.prompt('o-out',MOTORWAY_SAYS.out,()=>this.lane>0);
        }
      }
      if(gap<-5&&this.lane>0){this.passed=true;this.passedAt=now}
      if(this.s>zone.from-650){if(!this.passed){this.apart.push(`${INFO}The slower vehicle was not overtaken. Staying behind is safe; to practise overtaking, move out when the lane to the right is clear.`);this.lead=null;traffic!.release()}}
    }
    if(this.passed&&!this.overtook){
      const gap=at?this.s-at.s:99;
      if(this.lane>0&&gap>this.room()&&now-this.passedAt>1)this.prompt('back',MOTORWAY_SAYS.back,()=>this.lane===0);
      if(this.lane===0){
        this.overtook=true;
        // (Cutting in: back in front of it with less than a second and a half between.)
        if(gap<this.room()*.75){this.workOn('leave more room before you move back in after overtaking',true);this.say(MOTORWAY_SAYS.cutIn)}else this.praise('Overtook on the right and moved back to the left lane.');
        traffic!.release();
      }
      else if(now-this.passedAt>12)traffic!.release();
    }
    // The signs: 50, and a lane closed by a red X; then the end of it.
    if(!this.signed&&this.s>zone.from-420){this.signed=true;this.lastSaid=-99;this.prompt('signs',MOTORWAY_SAYS.signs)}
    if(this.s>zone.from&&this.s<zone.to){if(l.speed>(SIGNAL_LIMIT+3)*MPH&&this.s>zone.from+120)this.signJudged=true;if(this.lane===zone.closed[0])this.closedSeen=true}
    if(this.s>=zone.to&&!this.ended){this.ended=true;if(!this.signJudged&&!this.closedSeen)this.praise('Kept to the 50 limit on the signs and out of the closed lane.');this.prompt('ended',MOTORWAY_SAYS.ended)}
    if(this.s>zone.to+420&&!this.change)this.over();
  }
  private passedAt=0;
  /** From the lorry's middle to the learner's, moving back in: both halves and about two seconds, so that it is seen whole in the mirror. */
  private room(){return 7.2+Math.max(20,this.input.learner().speed*.9)}

  // ---- Leaving ----
  private leaving(now:number,l:{speed:number;indicator:string}):void{
    const road=this.input.road,{leave:v}=road,sign=(k:string)=>road.signs.find(q=>q.kind===k)!.s,s=this.s,since=now-LOOKED,c300=sign('count-300');
    if(!this.left&&!this.missed){
      if(s>sign('ahead-mile')-180)this.prompt('mile',MOTORWAY_SAYS.mile);
      if(s>sign('ahead-half')-60&&s<c300-250)this.prompt('half',this.lane>0?MOTORWAY_SAYS.left:MOTORWAY_SAYS.half,()=>false);
      if(this.lane>0&&s>c300-120&&!this.said.has('late-lane')){this.said.add('late-lane');this.workOn('be in the left lane well before your exit')}
      if(this.lane===0&&s>c300-130&&s<v.nose-40){
        if(!this.looked('interior',since)&&l.indicator!=='left')this.prompt('l-mirrors','Interior mirror first, then your left mirror.',()=>this.looked('left-door',this.input.now()-LOOKED));
        else if(!this.looked('left-door',since)&&l.indicator!=='left')this.prompt('l-door','Now your left mirror, then signal.',()=>this.signal==='left');
        else if(l.indicator!=='left'&&s>c300-15)this.prompt('l-signal','Signal left now.',()=>this.signal==='left');
        if(s>v.taper+35&&l.indicator==='left')this.prompt('l-go',MOTORWAY_SAYS.leave,()=>this.lane<0);
      }
      // Slowing down on the motorway itself, with nobody in front to slow for.
      if(s>c300-300&&this.lane>=0){
        const ahead=this.input.traffic?.beside(s,this.lane).ahead??null,why=!!ahead&&ahead.gap<l.speed*3.5;
        if(!why)this.slowest=Math.min(this.slowest,l.speed);
        if(l.speed<50*MPH&&!why&&!this.slowedFor){this.slowedFor=true;this.workOn('keep your speed up until you are on the slip road, then slow down');this.say(MOTORWAY_SAYS.keepUp)}
      }
      if(s>v.nose+25&&this.lane>=0){this.missed=true;this.workOn('be ready for your exit: in the left lane, signalling from the 300 yard marker');this.say(MOTORWAY_SAYS.missed);this.finishing=now+9}
      return;
    }
    if(!this.left)return;
    const p=this.input.learner().pose.position,at=road.off.find(p.x,p.z,undefined,30),to=at?road.off.length-at.s:0;
    if(s>v.nose-60&&l.speed>SLOW_SLIP)this.prompt('slow',MOTORWAY_SAYS.slowNow,()=>this.input.learner().speed<SLOW_SLIP);
    if(to<130)this.prompt('give-way',MOTORWAY_SAYS.giveWay);
    if(to<75&&!this.slipJudged){this.slipJudged=true;this.slipSlow=l.speed<=SLOW_SLIP+2}
    if(to<AT_LINE||s>v.nose&&to<30&&l.speed<.5){
      const ok=this.slipSlow&&l.speed<=LINE_SPEED;
      if(ok){this.praise('Slowed down on the slip road, in good time for the junction.');if(!this.slowedFor)this.praise('Kept your speed up until you were off the motorway.')}
      else this.workOn('slow down more on the slip road before you reach the end');
      if(this.signal==='left'&&this.signalMark()==='good')this.praise('Signalled at the 300 yard marker.');
      if(!ok)this.say('Next time, slow down more on the slip road before you reach the end.');
      this.over(l.speed>LINE_SPEED);
    }
  }
  private opened=false;private slipJudged=false;private slipSlow=true;

  /** `soon`: at once, or nearly: far too fast at the line, the car would be across the road there and into the trees. */
  private over(soon=false):void{if(this.finishing===null){this.finishing=this.input.now()+(soon?.4:5);this.say(MOTORWAY_SAYS.over)}}

  /** The steps for what is coming up, ticked as they are done (as the streets' instructor shows them). */
  routine():RoutineStep[]|null{
    if(this.input.reminders===false||this.finishing!==null)return null;
    const now=this.input.now(),l=this.input.learner(),road=this.input.road,steps:RoutineStep[]=[];
    const add=(label:string,done:boolean,wrong=false)=>{steps.push({label,state:wrong?'wrong':done?'done':'todo'})};
    const over=(side:'left'|'right',shoulder:boolean,last:string)=>{
      const at=this.signal===side&&this.signalAt!==null?this.signalAt:now,inside=this.looked('interior',at-LOOKED),door=this.looked(`${side}-door`,at-LOOKED);
      add('Interior mirror',inside);add(`${side==='left'?'Left':'Right'} mirror`,door);
      add(`Signal ${side}`,l.indicator===side,l.indicator!=='off'&&l.indicator!==side);
      if(shoulder)add('Right shoulder',this.looked('right-shoulder',now-SHOULDER));
      // (Five at most, on one line: the last is what they are for.)
      if(last)add(last,false);
    };
    const zone=this.signals;
    if(this.joined===null){add('Build up speed',l.speed>=JOIN_SPEED);over('right',true,'')}
    else if(this.change)return null;
    else if(this.input.lesson==='leave'&&!this.left&&this.s>road.signs.find(q=>q.kind==='ahead-mile')!.s-180){
      if(this.lane>0)over('left',false,'Left lane');else if(this.s>road.signs.find(q=>q.kind==='count-300')!.s-200)over('left',false,'Leaving lane');else add('Left lane',true);
    }else if(this.left){add('Slow down',l.speed<=SLOW_SLIP);add('Give way at the end',false)}
    else if(zone&&this.s>zone.from-420&&this.s<zone.to){add(`${SIGNAL_LIMIT} mph`,l.speed<=(SIGNAL_LIMIT+2)*MPH);add('Out of the closed lane',this.lane!==zone.closed[0])}
    else if(this.lead&&!this.passed&&this.lane===0){const at=this.input.traffic?.placeOf(this.lead);if(!at||at.s-this.s>150||at.s<this.s)return null;over('right',true,'Overtake')}
    else if(this.lane>0&&(this.passed||now-(this.lastChange??now)>6))over('left',false,'Left lane');
    else return null;
    const next=steps.find(k=>k.state==='todo');if(next)next.state='next';
    return steps;
  }

  /** What went well, less what also went wrong. */
  private get praised(){return this.good.filter(g=>!(this.close&&g.startsWith('A two-second gap')))}
  notes():string[]{
    const sped=[...this.sped].map(([limit,w])=>`${IMPROVE}Keep to the speed limit (${limit} mph): you reached ${Math.round(w.worst)} mph${w.count>1?` (${w.count} times over it)`:''}.`);
    const work=[...this.improve].sort(([,a],[,b])=>Number(b.safety)-Number(a.safety)||b.count-a.count).map(([line,w])=>`${IMPROVE}${line}${w.count>1?` (${w.count} times)`:''}.`);
    const out=[...sped,...work,...this.praised,...this.apart];
    if(!out.length)out.push(`${INFO}The lesson ended before the motorway was reached.`);
    return out;
  }
  get counts(){return {manoeuvres:this.junctions,good:this.praised.length,improve:this.improve.size+this.sped.size}}
  /** Diagnostics: where the lesson stands. */
  get state(){return {s:this.s,lane:this.lane,lat:this.lat,part:this.part,joined:this.joined!==null,joinedS:this.joinedS,lead:this.lead,passed:this.passed,overtook:this.overtook,out:this.out,left:this.left,missed:this.missed,undertakings:this.undertakings,slowest:this.slowest,clear:this.gapClear}}
  dispose():void{}
}

/** Where the lane signals of the second lesson stand: the first, and the one that ends it. */
export const signalPlaces=(road:MotorwayLayout):[number,number]=>[road.join.taper+SIGNALS[0],road.join.taper+SIGNALS[1]];
/** Where a lesson begins: on the slip road from a stand, or already on the motorway, in the left lane at 60 mph, before the exit. */
export function startOf(road:MotorwayLayout,lesson:MotorwayLesson):{pose:Pose;speed:number}{
  const p=lesson==='leave'?road.driven.point(road.signs.find(q=>q.kind==='ahead-mile')!.s-330,road.middles[0]!):road.on.point(4);
  return {pose:{position:{x:p.x,y:0,z:p.z},heading:p.heading},speed:lesson==='leave'?60*MPH:0};
}
