import {MIRRORS_BEFORE_SIGNAL,judgeMoveOff,judgeTurn} from '../assessment/routine';
import {MANOEUVRE_COACHING,MANOEUVRE_NAMES,type ManoeuvreFault,type ManoeuvreKind} from '../test/manoeuvres';
import {IMPROVE,INFO,type Location,type Seconds,type SimEvent,type SimModule,type Vec2} from '../contracts';
import type {EventLog} from '../app/eventLog';
import type {ExaminerListener} from '../test/examiner';
import type {RouteStep} from '../test/route';
import {judgePullUp,junctionsOf,stopPlace} from '../test/pullUp';
import {giveWayLines,type GiveWayLine} from '../assessment/giveWayLines';
import {sampleRoad} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {laneAt,lanesFor,onRing,ringLanes,type RingLanes} from '../world/roundaboutLanes';
import type {LiveStop} from '../world/trafficSignals';
import type {Coaching,Lesson} from './syllabus';
import type {LaneUsers} from '../actors/laneUsers';
import {LaneCoach} from './laneCoach';

/**
 * The driving instructor on a lesson. The route and directions come from the examiner module (with a lesson's
 * route); the instructor coaches on top: reminders in good time before each junction when something is not yet
 * done (mirrors, signal, speed, position, give way), a word after each one on how it went, and the lesson report.
 * Reminders are only given when needed, at most one at a time, so a learner who does it all hears only the
 * directions and "well done".
 */

const mph=(v:number)=>v*2.237;
/** Draft speed for turning into or out of a junction (metres per second; about 15 mph). */
const TURN_SPEED=6.7;
/** On to a roundabout bigger than a mini, going any way (20 mph: the mock test's draft limit there). */
const RING_SPEED=8.9;
/** The same warning about another set of lights is not said again within this long (seconds). */
const LIGHTS_AGAIN=8;
/** A signal left on from the turn before counts for the next junction this near it (metres), and as wrong after this long
 * (seconds). */
const LEFT_ON=40,LEFT_LATE=3;
/** A signal this soon after moving off from the kerb is for that (seconds). */
const SIGNAL_OUT=8;
/** Pulling up is asked for with the next junction at least this far on (metres: its direction does not cut in), and this far
 * driven since the last time. */
const STOP_ROOM=170,STOP_EVERY=220;
/** A line this near a junction is its own (metres). */
const LINE_NEAR=16;
const LOOK_TARGETS={left:['interior','left-door','left-shoulder'],right:['interior','right-door','right-shoulder'],ahead:['interior','left-door','right-door']};

export interface InstructorInput{
  location:Location;
  lesson:Lesson;
  events:EventLog;
  now:()=>Seconds;
  learner:()=>{x:number;z:number;heading:number;speed:number;indicator:'off'|'left'|'right'};
  traffic:()=>Array<{x:number;z:number;heading:number;speed:number}>;
  signals:()=>readonly LiveStop[];
  parked:Vec2[];
  /** Speaks (queued after anything being said) and shows a reminder. */
  say:(text:string)=>void;
  /** Takes back a reminder that no longer holds (not said yet: dropped; on screen: cleared). */
  unsay?:(text:string)=>void;
  /** Shows a line without speaking it (one with no recorded clip). Without it, it is said. */
  show?:(text:string)=>void;
  /** Reminders before junctions (mirrors, signal, lights, crossings…); off at the hardest level: feedback only. */
  reminders?:boolean;
  /** Told when the learner has pulled up on the left as asked (the next move off is from parked). */
  pulledUp?:()=>void;
  /** Who is met on a country lane, and the lane (a lesson on one). */
  lane?:LaneUsers;
  /** Where the next junction on the way is, whether told yet or not (null: none to come). */
  next?:()=>Vec2|null;
  /** Assisted steering is on: where the car is across the road is not the learner's doing, so it is not coached. */
  assisted?:()=>boolean;
}

interface Watch{
  step:RouteStep;
  mirror:boolean;signal:'off'|'right'|'wrong';maxSpeed:number;
  /** When the direction was given, the turn's signal first went on, and the car reached the junction (routine.ts). */
  directionAt:number;signalAt:number|null;turnAt:number|null;
  /** When this junction became the next one (judgeTurn). */
  givenAt:number;
  /** Coming out over a give way or STOP line, or where nobody has one. */
  emerges:boolean;
  /** The signal was already on this way from the turn before. */
  carried:boolean;
  /** The other way's signal still on from the turn just made. */
  leftover:'off'|'left'|'right'|undefined;
  /** Metres left of the centreline, measured 8–25 m before a right turn. */
  position:number[];
  /** Metres left of the centreline now, coming up to a right turn (null: not measured yet). */
  offset:number|null;
  /** An oncoming vehicle was turned across. */
  conflict:string|null;
  /** Roundabouts: the signal on the approach (the last 30 m before the give way). */
  approachSignal:'off'|'left'|'right'|null;
  prompted:Set<string>;
  /** A roundabout bigger than a mini: its ring's radius (distances are from its edge, where cars come on), else 0. */
  edge:number;
  /** Round a big roundabout: signalled left to leave it. */
  leftToLeave:boolean;
  /** Two lanes or more round it: its lanes, the lanes for this exit, and whether the learner came on in one of them. */
  lanes?:RingLanes;allowed?:number[];laneOk?:boolean;
}

/** One step of the routine for what is coming up, on the screen while driving: to do, the one to do now, done, or wrong. */
export interface RoutineStep{label:string;state:'todo'|'next'|'done'|'wrong'}
const LOOK_ROUND=[['left-shoulder','Left shoulder'],['left-door','Left mirror'],['interior','Interior mirror'],['right-door','Right mirror'],['right-shoulder','Right shoulder']] as const;
/** Advice without the figures from one junction, so the same advice is one line in the report. */
const general=(advice:string)=>advice.replace(/ \((\d+) mph; about (\d+)–(\d+) mph\)/,': aim for $2 to $3 mph');
const capital=(s:string)=>`${s[0]!.toUpperCase()}${s.slice(1)}`;

/** What the instructor says at once when the marking records a safety fault, and the note for the report. */
export const CORRECTIONS:Record<string,(severity:string,limit:number)=>{say:string;lesson:string}>={
  'positioning-pavement':()=>({say:'Careful: you\'ve mounted the pavement. Steer gently back onto the road.',lesson:'keep the wheels off the pavement'}),
  'control-off-road':()=>({say:'You\'ve left the road. Slow down and steer back onto it.',lesson:'keep to the road'}),
  'control-collision':()=>({say:'Stop. You\'ve hit something. Check it\'s safe, then reverse away if you need to.',lesson:'you hit something: slow down and leave more room'}),
  'speed-limit':(_,limit)=>({say:`Check your speed: the limit here is ${limit}.`,lesson:`keep to the speed limit (${limit} mph)`}),
  'traffic-lights':severity=>severity==='minor'
    ?{say:'That amber light: there was room to stop. Stop at the line next time.',lesson:'stop at amber when there is room to'}
    :{say:'That light was red. You must stop at the stop line.',lesson:'stop at the line when the light is red'},
  'traffic-signs':()=>({say:'That was a STOP sign. You must stop at the line, even if the road is clear.',lesson:'stop at the line at a STOP sign, every time'}),
  'traffic-lights-hesitation':()=>({say:'The light is green: go when the way is clear.',lesson:'move off promptly on green when the way is clear'}),
  'positioning-normal':()=>({say:'Keep to the left.',lesson:'keep to the left'}),
  'positioning-lane-discipline':()=>({say:'Keep to your lane. If you are in the wrong one, go round again.',lesson:'the right lane for your exit at roundabouts'}),
  'following-distance':()=>({say:'Leave more room to the car in front: at least two seconds.',lesson:'keep a two-second gap'}),
  'junctions-give-way':()=>({say:'You came out in front of a vehicle on the main road. Wait for a gap so nobody has to slow down.',lesson:'wait at the line for a gap, so nobody on the main road has to slow down'}),
  'junctions-observation':()=>({say:'Give way to traffic from the right at the roundabout.',lesson:'give way to the right at roundabouts'})
};

/** Looks from this long before a direction still count for its junction (seconds). */
const LOOKS_BEFORE=16;

export class Instructor implements SimModule,ExaminerListener{
  readonly id='instructor';
  private watch:Watch|null=null;
  private looks:Array<{time:number;target:string}>=[];
  private lastEvent=0;
  private lastPrompt=-99;
  private good:string[]=[];
  /** Said in the report, neither good nor bad (a manoeuvre not done). */
  private apart:string[]=[];
  /** What to work on: each piece of advice once, with where it was needed; safety first in the report. */
  private improve=new Map<string,{places:string[];count:number;safety:boolean}>();
  private moved=false;
  private stood=false;
  /** The last direction: where it was on the route, and from when its mirror checks count. */
  private lastTurn:{distance:number;at:number}|null=null;
  /** Each correction: when last said. */
  private corrections=new Map<string,number>();
  private manoeuvres=0;
  private crossingsWarned=new Set<string>();
  /** Traffic lights warned about, by signal: the aspect then and what was said (taken back once they change). */
  private lightsWarned=new Map<string,{state:string;say:string;at:number}>();
  /** When a warning that still holds was last said (0: none does). */
  private warnedOf(say:string){return Math.max(0,...[...this.lightsWarned.values()].filter(w=>w.say===say).map(w=>w.at))}
  /** Safety mistakes (from the marking) since the last direction: none, or no praise for that junction. */
  private mistakes:string[]=[];
  /** Moving off and stopping: driving since the last stop, the pull-up being asked for, moving off again. */
  private sinceStop=0;
  private stops=0;
  private stopPhase:'driving'|'asked'|'stopped'|'moving-off'='driving';
  private stoppedFor=0;
  private stoppedAt=0;
  private readonly junctions:Vec2[];
  private readonly lines:GiveWayLine[];

  constructor(private readonly input:InstructorInput){this.junctions=junctionsOf(input.location);this.lines=giveWayLines(input.location);this.reset()}
  /** On a country lane: what is coached there. */
  lane:LaneCoach|null=null;

  /** Pulling up, stopped, or only just off again: the signals are for that, not for the next junction. */
  private pullingUp(now:number){return this.stopPhase!=='driving'||now-this.offAgain<SIGNAL_OUT}
  private offAgain=-Infinity;
  /** When the last junction was reached: the looks before it were for it. */
  private turnedAt=-Infinity;

  private has(c:Coaching){return this.input.lesson.coaching.includes(c)}

  reset():void{
    const users=this.input.lane;
    this.lane=users?new LaneCoach({way:users.way,users,learner:users.learner,looked:()=>judgeMoveOff(this.looks,this.input.now(),this.input.now()-LOOKS_BEFORE).allRound,now:this.input.now,has:c=>this.has(c),reminders:this.input.reminders!==false,say:t=>this.input.say(t),unsay:t=>this.input.unsay?.(t),
      good:t=>this.good.push(t),workOn:(advice,safety)=>this.workOn(advice,undefined,safety)}):null;
    this.watch=null;this.looks=[];this.lastPrompt=-99;this.good=[];this.apart=[];this.improve.clear();this.moved=this.stood=false;this.asked=null;this.corrections.clear();this.lastTurn=null;this.manoeuvres=0;
    this.crossingsWarned.clear();this.lightsWarned.clear();this.mistakes=[];
    this.sinceStop=0;this.stops=0;this.manoeuvring=null;this.stopPhase='driving';this.stoppedFor=0;this.stoppedAt=0;this.offAgain=-Infinity;this.turnedAt=-Infinity;
    const last=this.input.events.events.at(-1);
    this.lastEvent=last?Number(last.id.slice(3)):0;
  }

  /** The last reminder, and whether what it asks is done: then it is taken back, said late or left on the screen it
   * would ask for what the learner has just done. */
  private asked:{text:string;done:()=>boolean}|null=null;
  private takeBack(){if(this.asked)this.input.unsay?.(this.asked.text);this.asked=null}

  /** A reminder, at most one every 3 s (and each kind once per junction); `done`: whether what it asks is done. */
  private prompt(key:string,text:string,done:()=>boolean=()=>false){
    if(this.input.reminders===false)return;
    const w=this.watch,now=this.input.now();
    if(w?.prompted.has(key)||now-this.lastPrompt<3)return;
    w?.prompted.add(key);
    this.lastPrompt=now;
    this.asked={text,done};
    this.input.say(text);
  }

  private workOn(advice:string,place?:string,safety=false){
    const line=capital(general(advice.replace(/\.$/,''))),was=this.improve.get(line)??{places:[],count:0,safety};
    was.count++;if(place)was.places.push(place);
    this.improve.set(line,was);
  }

  private lookedSince(time:number,targets:string[]){return this.looks.some(l=>l.time>=time&&targets.includes(l.target))}

  /** Whether the learner gives way at this junction: a give way or STOP line across its lane; or, at a road's end or a
   * crossroads, none there for anybody (where the others have one, the learner is on the main road). */
  private emerges(step:RouteStep):boolean{
    if(step.kind==='roundabout'||step.kind==='lights')return false;
    const near=this.lines.filter(l=>Math.hypot(l.at.x-step.at.x,l.at.z-step.at.z)<LINE_NEAR),road=step.from.road,line=road.centreline;
    const a=line[step.from.dir>0?line.length-2:1]!,b=line[step.from.dir>0?line.length-1:0]!,len=Math.hypot(b.x-a.x,b.z-a.z)||1;
    const own=near.some(l=>(l.road===road||!!road.name&&l.road.name===road.name)&&(l.dir.x*(b.x-a.x)+l.dir.z*(b.z-a.z))/len>.5);
    return own||step.kind==='end'&&near.length===0;
  }

  // ---- Directions (from the examiner) ----
  direction(step:RouteStep):void{
    // A turn a few metres after the last (one junction, split in two on the map): its mirror checks count here too.
    const now=this.lastTurn&&step.distance-this.lastTurn.distance<20?Math.min(this.input.now(),this.lastTurn.at):this.input.now();
    this.lastTurn={distance:step.distance,at:now};
    this.mistakes=[];
    const ring=step.kind==='roundabout'?drivingView(this.input.location).junctions.find(j=>j.id.startsWith('ring-')&&Math.hypot(j.position.x-step.at.x,j.position.z-step.at.z)<2):undefined;
    this.watch={step,mirror:this.lookedSince(now-4,LOOK_TARGETS[step.turn]),signal:'off',maxSpeed:0,position:[],offset:null,conflict:null,approachSignal:null,prompted:new Set(),edge:ring?.radius??0,leftToLeave:false,
      directionAt:now,givenAt:this.input.now(),emerges:this.emerges(step),signalAt:null,turnAt:null,
      // Still signalling this way from the turn just before: fine kept on (judged only if it goes off and on again).
      carried:step.turn!=='ahead'&&this.input.learner().indicator===step.turn,
      leftover:this.input.learner().indicator!=='off'&&this.input.learner().indicator!==step.turn?this.input.learner().indicator:undefined};
    // A roundabout of two lanes or more: which lanes are for this exit (the owner's rules, roundaboutLanes.ts).
    {const rl=ring?ringLanes(ring):undefined;if(rl&&rl.lanes>=2){this.watch.lanes=rl;this.watch.allowed=lanesFor(rl.lanes,step.exit??1,step.exits??rl.exits.length,step.turn)}}
    // How to signal at a roundabout, said with the direction while the lesson is about them.
    if(step.kind==='roundabout'&&this.has('roundabout')&&this.input.reminders!==false){
      const rl=this.watch.lanes,lanes=this.watch.allowed;
      const lane=lanes?`${lanes.map(n=>n===1?'Left':n===rl!.lanes?'Right':'Middle').join(' or ')}-hand lane. `:'';
      this.input.say(lane+(step.turn==='left'?'Signal left on the approach.'
        :step.turn==='ahead'?'No signal on the approach. Signal left after you pass the exit before ours.'
        :'Signal right on the approach, then left after you pass the exit before ours.'));
    }
  }

  done(step:RouteStep,followed:boolean):void{
    const w=this.watch;
    this.watch=null;this.takeBack();
    if(w?.turnAt!=null)this.turnedAt=w.turnAt;
    if(!w||w.step!==step||!followed)return;
    this.manoeuvres++;
    const road=step.to.road.name??'the new road',what=step.kind==='roundabout'?`the ${w.edge?'':'mini-'}roundabout (${step.turn==='ahead'?'ahead':step.turn})`
      :step.turn==='ahead'?`straight ahead at the ${step.kind==='lights'?'lights':'junction'}`:`turning ${step.turn} into ${road}`;
    const ok:string[]=[],bad:string[]=[];
    const turning=step.turn!=='ahead';
    if(turning&&step.kind!=='roundabout'){
      // The routine in order: interior mirror, the mirror on the side of the turn, then the signal (routine.ts).
      const side=step.turn as 'left'|'right';
      const j=judgeTurn(side,this.looks,w.directionAt-4,w.signalAt,w.turnAt??this.input.now(),w.givenAt);
      if(j.interior&&j.side&&j.inOrder)ok.push(`mirrors in order (interior, then ${side})`);
      else if(j.mirrorsAfterSignal)bad.push('check your mirrors before you signal, not after');
      else if(!j.interior&&!j.side)bad.push(`check the interior mirror, then the ${side} mirror, before signalling`);
      else if(!j.side)bad.push(`check the ${side} mirror too, after the interior mirror`);
      else bad.push(`check the interior mirror first, then the ${side} mirror`);
      if(w.signal==='right'&&j.signalLate)bad.push('signal in good time: after the mirrors, before you slow down and turn');
    }else if(w.mirror)ok.push('mirrors');else bad.push(`check your mirrors before ${turning?'signalling':'the junction'}`);
    if(step.kind==='roundabout'){
      const want=step.turn==='left'?'left':step.turn==='right'?'right':'off';
      if(w.approachSignal===want)ok.push(want==='off'?'no signal on the approach':`${want} signal on the approach`);
      else bad.push(want==='off'?'going ahead, do not signal on the approach (signal left after passing the exit before yours)':`signal ${want} on the approach`);
      if(w.edge&&step.turn!=='left'){
        if(w.leftToLeave)ok.push('left signal to leave');
        else bad.push('signal left to leave, once past the exit before ours');
      }
      if(w.laneOk===true)ok.push('the right lane');
      else if(w.laneOk===false&&w.lanes&&w.allowed)bad.push(`take the ${w.allowed.map(n=>n===1?'left':n===w.lanes!.lanes?'right':'middle').join(' or ')}-hand lane for this exit`);
    }else if(turning){
      if(w.signal==='right')ok.push(`${step.turn} signal`);
      else bad.push(w.signal==='wrong'?`you signalled the wrong way: signal ${step.turn}`:`signal ${step.turn} after your mirror check`);
    }else if(w.signal!=='off')bad.push('no signal is needed to go straight ahead (it suggests you are turning)');
    else if(this.has('signals'))ok.push('no signal straight ahead');
    if(w.edge){
      if(w.maxSpeed<=RING_SPEED+.4)ok.push('speed');
      else bad.push(`slow down more on to the roundabout (${mph(w.maxSpeed).toFixed(0)} mph; about 15–20 mph)`);
    }else if(turning){
      if(w.maxSpeed<=TURN_SPEED+.4)ok.push('speed');
      else bad.push(`slow down more for the turn (${mph(w.maxSpeed).toFixed(0)} mph; about 10–15 mph)`);
    }
    if(step.turn==='right'&&step.kind==='side'&&w.position.length){
      const left=w.position.reduce((a,b)=>a+b,0)/w.position.length;
      if(left<1.3)ok.push('position just left of the middle');
      else bad.push('position just left of the middle of the road before turning right');
    }
    if(w.conflict)bad.push(w.conflict);
    // A mistake on the way (the pavement, a collision, speeding, a red light…), already corrected and noted: the
    // junction is not praised, whatever else went well.
    const hadMistake=this.mistakes.length>0;
    this.mistakes=[];
    if(bad.length===0){
      this.good.push(`${capital(what)}.`);
      if(!hadMistake)this.input.say(this.manoeuvres%3===1?'Well done, that was good.':'Good.');
    }else{
      for(const b of bad)this.workOn(b,what);
      // (What happened, or what to do next time.)
      this.input.say(/^you /.test(bad[0]!)?`${capital(bad[0]!)}.`:`Next time, ${bad[0]}.`);
    }
  }

  // ---- Manoeuvres (manoeuvres.ts judges them): what went well or what to do next time, said and noted ----
  private manoeuvring:ManoeuvreKind|null=null;
  manoeuvreStart(kind:ManoeuvreKind):void{this.manoeuvring=kind;this.watch=null}
  manoeuvreDone(kind:ManoeuvreKind,faults:readonly ManoeuvreFault[],notes:readonly string[],skipped=false):void{
    this.manoeuvring=null;
    // (Not done: nothing to praise.)
    if(skipped){for(const n of notes)if(!this.apart.includes(`${INFO}${n}`))this.apart.push(`${INFO}${n}`);return}
    const name=MANOEUVRE_NAMES[kind];
    if(faults.length===0){
      this.good.push(`${name}: done well.${notes.length?` ${notes.join(' ')}`:''}`);
      this.input.say('Well done, that was good.');
    }else{
      for(const f of faults)this.workOn(f.coach,name);
      // (What was measured is a fact, not something to work on.)
      for(const n of notes)this.apart.push(`${INFO}${name}: ${n[0]!.toLowerCase()}${n.slice(1)}`);
      // (Said when there is a clip of it; a bay park's own coaching is shown: the phone's voice can stall on iPhone.)
      const spoken=faults.find(f=>MANOEUVRE_COACHING.includes(f.coach));
      if(spoken)this.input.say(`Next time, ${spoken.coach}.`);
      else (this.input.show??this.input.say)(`Next time, ${faults[0]!.coach}.`);
    }
  }

  pullUp():void{}
  pulledUp():void{
    if(this.lane){this.lane.pulledUp();return}
    const l=this.input.learner();
    const faults=judgePullUp(this.input.location,this.junctions,this.input.parked,l.x,l.z,l.heading);
    if(faults.length===0)this.good.push('Final pull-up: close to the kerb, in a safe place.');
    else for(const f of faults)this.workOn(f.text.replace(/^Normal stops: /,''),'the final pull-up');
  }

  fixedUpdate(dt:Seconds):void{
    const now=this.input.now(),l=this.input.learner();
    const evs=this.input.events.events;
    for(let i=evs.length-1;i>=0;i--){
      const e=evs[i] as SimEvent;
      if(Number(e.id.slice(3))<=this.lastEvent)break;
      // Safety faults the marking records as they happen: corrected at once (whatever the level), and remembered
      // so the junction is not praised.
      if(e.type==='assessment.finding'&&!e.payload['upgraded']){
        const c=CORRECTIONS[String(e.payload['ruleId'])]?.(String(e.payload['severity']),this.limitHere(l));
        if(c){
          this.mistakes.push(c.lesson);
          // Once in the report however often it happens (with a count), and not said again within 20 s.
          this.workOn(c.lesson,undefined,true);
          if(now-(this.corrections.get(c.lesson)??-99)>20){this.corrections.set(c.lesson,now);this.lastPrompt=now;this.input.say(c.say)}
        }
      }
      if(e.type==='observation.dwell'){
        const target=String(e.payload['target']);
        this.looks.unshift({time:e.time,target});
        if(this.watch&&LOOK_TARGETS[this.watch.step.turn].includes(target))this.watch.mirror=true;
      }
    }
    if(evs.length)this.lastEvent=Math.max(this.lastEvent,Number(evs.at(-1)!.id.slice(3)));
    // (And those since the junction coming up was asked for, however long the wait at its lights: as mockTest.ts.)
    const since=Math.min(now-30,(this.watch?.directionAt??now)-LOOKS_BEFORE);
    this.looks=this.looks.filter(k=>k.time>since);
    const fwd={x:Math.sin(l.heading),z:-Math.cos(l.heading)};
    if(l.speed<.3)this.stood=true;
    if(l.speed>.5&&!this.moved){this.moved=true;if(this.stood)this.judgeOff(-Infinity,'at the start')}
    this.lane?.update(dt);

    const w=this.watch;
    if(w){
      const s=w.step,out=Math.hypot(l.x-s.at.x,l.z-s.at.z),d=Math.max(0,out-w.edge),turning=s.turn!=='ahead';
      // (The approach to a big roundabout ends at its edge: the way off it, as far out again, is not the approach.)
      // (Nor is the way off a mini, where the signal is left whichever way it was on the approach.)
      const approach=w.turnAt===null;
      if(d<10)w.turnAt??=now;
      if(l.indicator==='off'){w.carried=false;w.leftover=undefined}
      if(l.indicator!=='off'&&d<60){
        if(s.kind==='roundabout'){if(d>8&&d<35&&approach)w.approachSignal=l.indicator}
        else if(turning&&l.indicator===s.turn){
          if(w.signalAt===null&&!w.carried){
            w.signalAt=now;
            // Signalled before any mirror check: said at once, so the order is learnt.
            if(!this.lookedSince(w.directionAt-4,['interior',`${s.turn}-door`]))this.prompt('mirrors-first','Mirrors before you signal: interior mirror, then the side mirror, then signal.');
          }
          w.signal='right';
        }
        else if(l.indicator!==w.leftover&&!this.pullingUp(now))w.signal='wrong';
      }else if(s.kind==='roundabout'&&d>8&&d<35&&approach&&w.approachSignal===null)w.approachSignal='off';
      // (On to a big roundabout, not round it: going round is faster than a turn.)
      if(d<12&&(!w.edge||out>w.edge))w.maxSpeed=Math.max(w.maxSpeed,l.speed);
      // Reminders, only when something is not yet done (and there has been a moment to do it: the turn before may be
      // only just made).
      const sideMirror=`${s.turn}-door`,looked=(t:string)=>this.lookedSince(w.directionAt-4,[t]),signalled=()=>w.signalAt!==null;
      const slow=(to:number)=>()=>this.input.learner().speed<=to;
      if(this.asked?.done())this.takeBack();
      if(now-w.givenAt<1.5){/* a moment to do it */}
      else if(turning&&s.kind!=='roundabout'&&!signalled()&&d<55&&d>30&&!looked('interior'))
        this.prompt('mirrors',`Interior mirror first, then your ${s.turn} mirror.`,()=>signalled()||looked('interior')&&looked(sideMirror));
      else if(turning&&s.kind!=='roundabout'&&!signalled()&&d<50&&d>25&&!looked(sideMirror))
        this.prompt('side-mirror',`Now your ${s.turn} mirror, then signal.`,()=>signalled()||w.carried&&looked(sideMirror));
      else if((!turning||s.kind==='roundabout')&&d<55&&d>30&&approach&&!w.mirror)this.prompt('mirrors','Check your mirrors.',()=>w.mirror);
      else if(turning&&s.kind!=='roundabout'&&d<42&&d>18&&w.signal==='off'&&w.mirror)this.prompt('signal',`Signal ${s.turn} now.`,()=>w.signal!=='off');
      else if(!turning&&s.kind!=='roundabout'&&w.signal!=='off'&&d<40)this.prompt('no-signal','No need to signal: we are going straight ahead.',()=>this.input.learner().indicator==='off');
      else if(w.edge&&d<30&&d>10&&l.speed>RING_SPEED+1.5)this.prompt('speed','Slow down for the roundabout.',slow(RING_SPEED));
      else if(turning&&!w.edge&&d<30&&d>10&&l.speed>TURN_SPEED+1.5)this.prompt('speed','Slow down for the turn.',slow(TURN_SPEED));
      // Turning right into a side road: position, and oncoming traffic.
      if(s.turn==='right'&&s.kind==='side'){
        if(d<25&&d>8&&!this.input.assisted?.()){
          const near=sampleRoad(s.from.road,l.x,l.z);
          const dir=near.direction.x*fwd.x+near.direction.z*fwd.z>=0?1:-1;
          const left=-near.lateral*dir;
          w.position.push(left);w.offset=left;
          if(this.has('right-turn')&&left>1.6&&d<20)this.prompt('position','Move over to just left of the middle of the road.');
        }
        const oncoming=this.input.traffic().find(t=>{const dx=t.x-l.x,dz=t.z-l.z,a=dx*fwd.x+dz*fwd.z;return Math.cos(t.heading-l.heading)<-.7&&a>0&&a<45&&Math.abs(dx*fwd.z-dz*fwd.x)<5&&t.speed>1.5});
        if(oncoming&&d<22&&this.has('right-turn'))this.prompt('oncoming','Give way to the oncoming car: it has priority when you are turning right.');
        if(oncoming&&d<6&&l.speed>1&&Math.hypot(oncoming.x-l.x,oncoming.z-l.z)<25)w.conflict??='you turned across an oncoming vehicle: wait for it to pass when turning right';
      }
      // Emerging, where the learner is the one to give way: look right, left, right. (Coming out in front of someone is the
      // marking's to see, at the line painted there: CORRECTIONS.)
      if(this.has('emerge')&&w.emerges&&d<18&&d>6)this.prompt('emerge','Look right, left, and right again before you go.');
      if(s.kind==='roundabout'&&this.has('roundabout')&&d<15&&d>6)this.prompt('give-way-right','Give way to traffic from the right.');
      // On to a roundabout of two lanes or more: in the lane for the exit (judged once, on the ring); in the wrong one, keep
      // to it and go round again rather than cut across.
      if(w.lanes&&w.allowed&&w.laneOk===undefined&&onRing(w.lanes,{x:l.x,z:l.z},0)&&out<w.edge-3){
        const lane=laneAt(w.lanes,{x:l.x,z:l.z});
        if(lane){w.laneOk=w.allowed.includes(lane);if(!w.laneOk&&this.has('roundabout'))this.prompt('wrong-lane','That lane is not for our exit: stay in it, and go round again if you need to.')}
      }
      // Round a big roundabout, the exit next: signal left to leave (rule 186).
      // (On the ring in any of its lanes: the left lane, the outside, is beyond the ring's own radius.)
      if(w.edge&&(w.lanes?onRing(w.lanes,{x:l.x,z:l.z},1):out<w.edge)&&s.turn!=='left'){
        if(l.indicator==='left')w.leftToLeave=true;
        else if(this.has('roundabout')){
          const e=s.to.road.centreline[s.to.dir>0?0:s.to.road.centreline.length-1]!;
          if(Math.hypot(l.x-e.x,l.z-e.z)<w.edge)this.prompt('leave-left',w.lanes&&w.allowed?.some(n=>n>1)
            ?'Left mirror, signal left, and into the left lane: ours is the next exit.':'Signal left now: ours is the next exit.');
        }
      }
    }

    // Traffic lights ahead at red or amber. Red and amber together (about to go green) says nothing new, and once a
    // light warned about goes green (or red and amber) the warning is taken back: "the lights are red" said or shown
    // when they are not would be wrong. Warned again only on a new red.
    if(this.has('lights')&&this.input.reminders!==false)for(const st of this.input.signals()){
      const warned=this.lightsWarned.get(st.id);
      if(st.state==='green'||st.state==='red-amber'){
        if(warned){this.lightsWarned.delete(st.id);if(!this.warnedOf(warned.say))this.input.unsay?.(warned.say)}
        continue;
      }
      if(warned?.state===st.state||Math.cos(st.heading-l.heading)<.8)continue;
      const dx=st.lane.x-l.x,dz=st.lane.z-l.z,a=dx*fwd.x+dz*fwd.z;
      if(a>8&&a<45&&Math.abs(dx*fwd.z-dz*fwd.x)<4&&l.speed>2){
        const say=st.state==='amber'?'Amber: stop at the line if you safely can.':'The lights are red: stop at the line.';
        this.lightsWarned.delete(st.id);
        if(warned&&!this.warnedOf(warned.say))this.input.unsay?.(warned.say);
        // (Two sets close together, both red: said once.)
        const last=this.warnedOf(say),again=last>0&&last>now-LIGHTS_AGAIN;
        this.lightsWarned.set(st.id,{state:st.state,say,at:again?last:now});
        if(!again)this.input.say(say);
      }
    }
    // Pedestrian crossings ahead.
    if(this.has('crossings')&&this.input.reminders!==false)for(const c of this.input.location.crossings){
      const road=this.input.location.roads.find(r=>r.id===c.roadId);
      if(!road||this.crossingsWarned.has(c.id))continue;
      const s=sampleRoad(road,l.x,l.z);
      if(s.distance>5)continue;
      const ahead=(c.along-s.along)*(s.direction.x*fwd.x+s.direction.z*fwd.z>=0?1:-1);
      if(ahead>15&&ahead<50){
        // (On the way out of a junction, people cross there but no lights face the learner.)
        if(c.kind!=='zebra'&&!this.input.signals().some(st=>{
          const dx=st.lane.x-l.x,dz=st.lane.z-l.z,a=dx*fwd.x+dz*fwd.z;
          return Math.cos(st.heading-l.heading)>.8&&a>ahead-30&&a<ahead+4&&Math.abs(dx*fwd.z-dz*fwd.x)<8;
        }))continue;
        this.crossingsWarned.add(c.id);
        this.input.say(c.kind==='zebra'?'Zebra crossing ahead: look for people waiting, and be ready to stop.':'Crossing with lights ahead: be ready to stop.');
      }
    }

    // Moving off and stopping: a pull-up on the left every STOP_EVERY metres or so (away from junctions), and moving off again.
    if(this.has('stops')&&(this.stops<3||this.stopPhase!=='driving')&&!this.manoeuvring){
      if(this.stopPhase==='driving'){
        this.sinceStop+=l.speed*dt;
        // (None to come: the lesson's own last pull-up is next.)
        const next=this.watch?.step.at??this.input.next?.();
        if(this.sinceStop>STOP_EVERY&&(next===undefined||next!==null&&Math.hypot(l.x-next.x,l.z-next.z)>STOP_ROOM)){
          this.stopPhase='asked';this.stoppedFor=0;
          this.input.say('Pull up on the left at the next safe place, please: mirrors, signal if it helps, and stop close to the kerb.');
        }
      }else if(this.stopPhase==='asked'){
        const place=stopPlace(this.input.location,l.x,l.z,l.heading);
        this.stoppedFor=l.speed<.3&&place&&place.kerbGap<1.6?this.stoppedFor+dt:0;
        if(this.stoppedFor>1.5){
          this.stops++;this.stopPhase='stopped';this.stoppedAt=now;this.input.pulledUp?.();
          const faults=judgePullUp(this.input.location,this.junctions,this.input.parked,l.x,l.z,l.heading);
          if(faults.length===0){this.good.push(`Pull-up ${this.stops}: close to the kerb, in a safe place.`);this.input.say('Good stop. When you are ready, move off safely.')}
          else{
            for(const f of faults)this.workOn(f.text.replace(/^Normal stops: /,''),`pull-up ${this.stops}`);
            this.input.say(`${faults[0]!.text.replace(/^Normal stops: /,'').replace(/ \(.*\)\.?$/,'.')} When you are ready, move off safely.`);
          }
        }
      }else if(this.stopPhase==='stopped'&&l.speed>.5){
        this.stopPhase='driving';this.sinceStop=0;this.offAgain=now;
        this.judgeOff(this.stoppedAt,`after pull-up ${this.stops}`);
      }
    }
  }

  /** Moving off: a look all round, and a current one to the right just before going (routine.ts). */
  private judgeOff(since:number,when:string):void{
    const m=judgeMoveOff(this.looks,this.input.now(),since);
    if(m.allRound&&m.fresh)this.good.push(`Moving off ${when}.`);
    else if(m.allRound){this.workOn('look right again just before you move off',`moving off ${when}`);this.input.say('Look right again just before you move off: things change while you wait.')}
    else{this.workOn(`before moving off, check ${m.missing.join(', ')}`,`moving off ${when}`);this.input.say('Next time, look all round, both blind spots too, before you move off.')}
  }

  /** The speed limit where the car is (30 where none is mapped: the usual limit in towns). */
  private limitHere(l:{x:number;z:number}):number{
    let best:{limit:number;d:number}|null=null;
    for(const r of this.input.location.roads){const d=sampleRoad(r,l.x,l.z).distance;if(!best||d<best.d)best={limit:r.speedLimitMph??30,d}}
    return best?.limit??30;
  }

  /** The lesson report notes: what went well, what to work on. */
  notes():string[]{
    // (Safety first, then what was needed most often.)
    const work=[...this.improve].sort(([,a],[,b])=>Number(b.safety)-Number(a.safety)||b.count-a.count)
      .map(([line,w])=>`${IMPROVE}${line}${w.count>1?` (${w.count} times)`:w.places.length?` (${w.places[0]})`:''}.`);
    const out=[...work,...this.lane?.summary()??[],...this.good,...this.apart];
    if(this.manoeuvres===0&&this.stops===0&&out.length===0)out.push(`${INFO}The lesson ended before any junctions were reached.`);
    return out;
  }

  get counts(){return {manoeuvres:this.lane?this.lane.tally.bends*Number(this.has('bends'))+this.lane.tally.met:this.manoeuvres,good:this.good.length,improve:this.improve.size}}

  /**
   * The routine for what is coming up, step by step, as it stands: looking round before moving off, or the mirrors,
   * signal, position and speed for the next junction. Null: nothing coming up, no reminders at this level, or the
   * lesson is the one driven with less help.
   */
  routine():RoutineStep[]|null{
    if(this.input.reminders===false||this.input.lesson.id==='mixed'||this.manoeuvring)return null;
    const l=this.input.learner(),now=this.input.now(),steps:RoutineStep[]=[];
    const add=(label:string,done:boolean,wrong=false)=>steps.push({label,state:wrong?'wrong':done?'done':'todo'});
    if(l.speed<.5&&(!this.moved||this.stopPhase==='stopped')){
      const m=judgeMoveOff(this.looks,now,this.moved?this.stoppedAt:-Infinity);
      for(const [target,label] of LOOK_ROUND)add(label,this.looks.some(k=>k.target===target&&k.time>=now-20&&(!this.moved||k.time>=this.stoppedAt)));
      if(m.allRound&&!m.fresh)add('Look right again',false);
      // (Any order will do for the look round, so none is picked out; what follows it is.)
      if(m.allRound)steps.push({label:'Move off',state:m.fresh?'next':'todo'});
      if(m.allRound&&!m.fresh)steps.at(-2)!.state='next';
      return steps;
    }
    if(this.lane)return this.lane.steps();
    const w=this.watch;
    if(!w)return null;
    const s=w.step,turn=s.turn,d=Math.max(0,Math.hypot(l.x-s.at.x,l.z-s.at.z)-w.edge);
    const slow=d<45&&l.speed<=(w.edge?RING_SPEED:TURN_SPEED)+.4;
    // (Not the signal still on from the turn just made: that is only a moment late going off. Nor one for pulling up.)
    const on=l.indicator!=='off'&&(l.indicator!==w.leftover||now-w.givenAt>LEFT_LATE)&&!this.pullingUp(now);
    if(s.kind==='roundabout'){
      add('Mirrors',w.mirror);
      if(turn==='ahead')add('No signal yet',l.indicator==='off',on&&w.turnAt===null);
      else add(`Signal ${turn}`,l.indicator===turn||w.approachSignal===turn,on&&l.indicator!==turn&&w.turnAt===null);
      add('Slow down',slow);
    }else if(turn==='ahead'){
      add('Mirrors',w.mirror);
      if(on)add('No signal',false,true);
    }else{
      // (As judged at the junction: mirrors looked at shortly before the signal, not long before or after it.)
      const at=w.signalAt??now,from=Math.max(w.directionAt-4,at-MIRRORS_BEFORE_SIGNAL,w.directionAt<w.givenAt?-Infinity:this.turnedAt);
      const looked=(target:string)=>this.looks.some(k=>k.target===target&&k.time>=from&&k.time<=at+.05);
      const late=w.signalAt!==null;
      add('Interior mirror',looked('interior'),late&&!looked('interior'));
      add(`${capital(turn)} mirror`,looked(`${turn}-door`),late&&!looked(`${turn}-door`));
      add(`Signal ${turn}`,w.signalAt!==null||w.carried&&d<LEFT_ON,on&&l.indicator!==turn);
      if(turn==='right'&&s.kind==='side'&&!this.input.assisted?.())add('Left of the middle',w.offset!==null&&w.offset<1.3);
      add('Slow down',slow);
    }
    const next=steps.find(k=>k.state==='todo');
    if(next)next.state='next';
    return steps;
  }

  dispose():void{}
}
