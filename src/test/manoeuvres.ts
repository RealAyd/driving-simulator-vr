import type {Bay,Location,Road,Vec2} from '../contracts';
import {BAY_CORRECTIONS_ALLOWED,judgeAngle,judgeBay,judgeKerbGap} from '../examiner/rules';
import {BAY_TURN,aislePosition,bayFit,bayPaths,freeBays,type BayFit} from '../world/carPark';
import {nearRoad,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {judgeMoveOff,judgeTurn,type Look} from '../assessment/routine';
import {junctionPoints} from './pullUp';
import {ownWay} from './ownWay';
import {routeLanePath} from './routePath';

/**
 * The test's manoeuvres, asked for by the examiner part-way through the drive (DVSA: one of parallel parking, bay
 * parking or pulling up on the right and reversing; the emergency stop on about one test in three), each judged on
 * control and observation as the marking sheet heads them:
 *
 * - Emergency stop: pull up; a briefing; once moving at a fair speed on a clear straight, "Stop!"; marked on how
 *   quickly the brakes went on (promptness) and whether the car stopped straight on the road (control); then a look
 *   all round before moving off again.
 * - Pull up on the right and reverse: mirrors (interior, then right) and a right signal before crossing, no one
 *   made to slow; stopped close to the right kerb; a look round before reversing and looks while reversing about
 *   two car lengths close to the kerb; a look all round before rejoining.
 * - Parallel park: alongside the car ahead, then reverse in behind it within about two car lengths, parallel to and
 *   close to the kerb; a look round before reversing and looks while reversing.
 *
 * - Forward bay park (a car park): drive forwards into a marked bay, within the lines and straight, then reverse out
 *   into the aisle with a look all round before and while reversing.
 * - Reverse bay park: drive past the bay, then reverse into it, within the lines and straight; a look round before
 *   reversing and looks while reversing; then a look all round before driving out.
 *
 * The examiner hands control here and back (examiner.ts); the faults go to the marking and the instructor.
 */

export type ManoeuvreKind='emergency-stop'|'pull-up-right'|'parallel-park'|'forward-bay'|'reverse-bay';
export const MANOEUVRE_NAMES:Readonly<Record<ManoeuvreKind,string>>={'emergency-stop':'Emergency stop','pull-up-right':'Pulling up on the right and reversing','parallel-park':'Parallel parking',
  'forward-bay':'Forward bay park','reverse-bay':'Reverse bay park'};
/** The bay parks (in a car park): asked for at once, from a standstill in the aisle. */
export const BAY_KINDS:readonly ManoeuvreKind[]=['forward-bay','reverse-bay'];
export const isBayPark=(k:ManoeuvreKind)=>BAY_KINDS.includes(k);
export interface ManoeuvreFault{rule:string;severity:'minor'|'serious'|'dangerous';text:string;
  /** What the instructor says about it ("Next time, …"). */
  coach:string}

export interface ManoeuvreLearner{x:number;z:number;heading:number;
  /** Signed: negative while reversing (m/s). */
  speed:number;indicator:'off'|'left'|'right'}

export interface ManoeuvreInput{
  location:Location;
  /** Cars parked at the kerb (the parallel park is behind one). */
  parked:readonly Vec2[];
  learner():ManoeuvreLearner;
  looks():readonly Look[];
  traffic():ReadonlyArray<{x:number;z:number;heading:number;speed:number}>;
  now():number;
  say(text:string):void;
  /** Shown big on screen at once (the emergency stop's "Stop!", for a muted phone too). */
  flash?(text:string):void;
  /** Paths for assisted steering during the manoeuvre (forwards, and for reversing); null: the route's. */
  setPath?(forward:Vec2[]|null,reverse:Vec2[]|null,
    /** Reversing round a tight turn (into or out of a bay): the assistance aims nearer behind the car. */
    tight?:boolean):void;
  /** Shown on screen only, not spoken (a sentence with no recorded clip). */
  show?(text:string):void;
  /** The bay to park in (highlighted in practice), and null once done. */
  target?(bay:Bay|null):void;
}

// What the examiner says (also in the recorded voice's sentence list).
export const PULL_IN='Please pull up on the left at the next safe and convenient place.';
/** What the instructor says to begin a lesson, after its opening words (on its own for a manoeuvre on its own). */
export const MOVE_OFF_WORDS='When you\'re ready: mirrors, look over your right shoulder, and move off.';
/** A manoeuvre on its own: its briefing's opening line (on the screen), and the paragraphs of the manoeuvres lesson's briefing it uses. */
export const MANOEUVRE_BRIEFING:Readonly<Record<ManoeuvreKind,{say:string;notes:readonly number[]}>>={
  'emergency-stop':{say:'Today we\'ll practise the emergency stop. First I\'ll ask you to pull up on the left; then, when I say stop, stop as quickly and safely as you can.',notes:[1]},
  'pull-up-right':{say:'Today we\'ll practise pulling up on the right and reversing. I\'ll ask you to pull up on the right soon after we move off.',notes:[3,2]},
  'parallel-park':{say:'Today we\'ll practise parallel parking. I\'ll ask you to park behind a car at the kerb as soon as there is one.',notes:[2]},
  'forward-bay':{say:'Today we\'ll practise forward bay parking in a car park: into the green bay, then reversing out.',notes:[2]},
  'reverse-bay':{say:'Today we\'ll practise reverse bay parking in a car park: past the green bay, then reversing into it.',notes:[2]}
};
export const STOP_BRIEFING='Shortly, I\'ll ask you to carry out an emergency stop. When I say stop, stop the car as quickly and safely as you can, as if a child had run out. Move off when you\'re ready.';
export const STOP_NOW='Stop!';
export const STOP_DONE='Thank you. I won\'t ask you to do that again. Move off when you\'re ready.';
export const RIGHT_ASK='Please pull up on the right-hand side of the road, when it\'s safe to do so.';
export const RIGHT_REVERSE='Now reverse for about two car lengths, keeping reasonably close to the kerb.';
export const RIGHT_DONE='Thank you. Rejoin the traffic and carry on along the road when you\'re ready.';
export const PARK_ASK='I\'d like you to park behind the car ahead. Pull up alongside it, then reverse in behind it, within about two car lengths, reasonably close to the kerb.';
export const PARK_DONE='Thank you. Move off when you\'re ready.';
// The bay parks' requests: on screen only (no recorded clip yet; the phone's own voice can stall the rest on iPhone).
export const FORWARD_BAY_ASK='Drive forwards into the green bay.';
export const FORWARD_BAY_OUT='Now reverse out into the aisle.';
export const REVERSE_BAY_ASK='Stop by the green pin, then reverse into the bay.';
/** Spoken (recorded): parked forwards, before the request to reverse out (shown). */
export const BAY_THANKS='Thank you.';
/** Shown, not spoken: no clip of them yet. */
export const BAY_SHOWN:readonly string[]=[FORWARD_BAY_ASK,FORWARD_BAY_OUT,REVERSE_BAY_ASK];
/** The bay parks' coaching lines with no recorded clip: shown after "Next time," rather than spoken. */
export const BAY_COACHING:readonly string[]=[
  'check the mirror on the side of the bay before you turn in',
  'drive right into the bay',
  'finish between the lines of the bay',
  'reverse right into the bay',
  'straighten up so the car is square in the bay',
  'take it slowly so you need fewer corrections'
];
/** What the instructor says after a manoeuvre with a fault ("Next time, …"): every coaching line used below. */
export const MANOEUVRE_COACHING:readonly string[]=[
  'brake as soon as I say stop',
  'brake at once when I say stop: foot straight to the brake',
  'check the interior mirror after you stop, then look all round before moving off',
  'check the interior mirror, then the right mirror, before signalling and crossing',
  'check the right mirror too before you cross',
  'come back slowly and steer away from the kerb in time',
  'finish closer to the kerb',
  'finish within about two car lengths of the car in front',
  'keep both hands on the wheel and the car straight while you stop',
  'keep looking all round while you reverse',
  'keep reasonably close to the kerb as you reverse',
  'keep the steering straight while you brake hard',
  'leave room in front of you to drive out',
  'look all round before you reverse, over both shoulders',
  'look all round, both blind spots too, before you move off',
  'look right again just before you move off',
  'reverse about two car lengths',
  'reverse slowly, keeping a little away from the kerb',
  'signal right before you move across',
  'stop after about two car lengths',
  'stop closer to the kerb',
  'straighten up so the car is parallel to the kerb',
  'wait for oncoming traffic to pass before you cross to the right'
];
export const MANOEUVRE_SENTENCES=[PULL_IN,STOP_BRIEFING,STOP_NOW,STOP_DONE,RIGHT_ASK,RIGHT_REVERSE,RIGHT_DONE,PARK_ASK,PARK_DONE];

const CAR_LENGTH=4.2,HALF_WIDTH=.9;
/** Reversing in behind a parked car: this far out from it (middle to middle), turning in once this far behind it, over this much
 * of the way (metres). */
const BESIDE=2.4,TURN_IN=1,INTO_SPACE=9;
/** The kerb is this far from the side of the car where the way in ends: followed right to its end, the wheels do not touch it. */
const FROM_KERB=.2;
/** Standing this long while reversing is having finished (s), wherever the car is: before that, waiting for someone to come by. */
const GIVEN_UP=20;
/** Room behind the car to park behind: no other parked car nearer to it than this (middle to middle, metres). */
const PARK_ROOM=15.5;
/** Pulling up on the right: across between these (metres on from where it is asked), and along the right kerb to the last. Asked at
 * speed, all of it further on: time for the mirrors, the signal and to slow down before the way goes across (seconds). */
const CROSS_FROM=8,CROSS_TO=28,RIGHT_END=45,BEFORE_CROSSING=2.5;
const crossing=(speed=0)=>{const on=Math.max(0,speed*BEFORE_CROSSING-CROSS_FROM);return {from:CROSS_FROM+on,to:CROSS_TO+on,end:RIGHT_END+on}};
/** Nowhere for a manoeuvre: this near a junction, on a crossing or its zig-zags, or at a bus stop (metres). */
/** The road turns by no more than this in the stretch for a manoeuvre (the cosine; about 17°). */
const STRAIGHT=.955;
/** The car goes along a road when it points no further from its way than this (radians). */
const ALONG=.25;
/** And this near another road's edge. */
const OFF_ROAD=4;
const OFF_JUNCTION=12,OFF_CROSSING=20,OFF_STOP=14;
/** How judgeMoveOff names the interior mirror among the looks missing. */
const INTERIOR='the interior mirror';
/** Brakes on within this long after "Stop!" (s): later is a driving fault; over STOP_SERIOUS, serious. */
export const STOP_PROMPT=1.6,STOP_SERIOUS=2.6;

/** Where the car is on the nearest road: along it, which way it faces, and its gaps to the kerbs (metres). */
export function kerbPosition(location:Location,x:number,z:number,heading:number):{road:Road;along:number;dir:1|-1;left:number;right:number;angle:number}|null{
  let best:{road:Road;s:ReturnType<typeof sampleRoad>}|null=null;
  for(const road of location.roads){const s=sampleRoad(road,x,z);if(!best||s.distance<best.s.distance)best={road,s}}
  if(!best||best.s.distance>12)return null;
  const fwd={x:Math.sin(heading),z:-Math.cos(heading)};
  const dot=best.s.direction.x*fwd.x+best.s.direction.z*fwd.z;
  const dir=dot>=0?1:-1;
  const right=best.s.lateral*dir,half=roadHalfWidth(best.road);
  return {road:best.road,along:best.s.along,dir,left:half+right-HALF_WIDTH,right:half-right-HALF_WIDTH,angle:Math.acos(Math.min(1,Math.abs(dot)))};
}

/** A point `left` metres left of the centreline at `along`, for travel in direction `dir`. */
function at(road:Road,along:number,dir:1|-1,left:number):Vec2{
  const p=pointAtAlong(road,along),t={x:p.direction.x*dir,z:p.direction.z*dir};
  return {x:p.x+t.z*left,z:p.z-t.x*left};
}
const meeting=new WeakMap<Location,Vec2[]>();
/** Whether a stretch of a road is straight: round a bend, the way across it would cut the corner or run wide. */
function straight(road:Road,a:number,b:number):boolean{
  const end=pointAtAlong(road,b).direction,way=b>a?1:-1;
  for(let d=a;(b-d)*way>0;d+=5*way){const p=pointAtAlong(road,d).direction;if(p.x*end.x+p.z*end.z<STRAIGHT)return false}
  return true;
}
/** Whether a stretch of a road is clear of junctions, crossings and bus stops, for a manoeuvre. */
function clearOf(location:Location,road:Road,a:number,b:number):boolean{
  const from=Math.min(a,b),to=Math.max(a,b),half=roadHalfWidth(road),near=(p:Vec2,off:number,wide:number)=>{const s=sampleRoad(road,p.x,p.z);return s.distance<half+wide&&s.along>from-off&&s.along<to+off};
  let points=meeting.get(location);if(!points)meeting.set(location,points=junctionPoints(location));
  // (Nor where another road goes straight over this one: neither has an end there.)
  for(let d=from;d<=to;d+=3){const p=pointAtAlong(road,Math.max(0,Math.min(roadLength(road),d)));if(location.roads.some(o=>o!==road&&o.level===road.level&&nearRoad(o,p.x,p.z,roadHalfWidth(o)+OFF_ROAD)&&sampleRoad(o,p.x,p.z).distance<roadHalfWidth(o)+OFF_ROAD))return false}
  return !points.some(p=>near(p,OFF_JUNCTION,3))&&!location.crossings.some(c=>c.roadId===road.id&&c.along>from-OFF_CROSSING&&c.along<to+OFF_CROSSING)
    &&!location.furniture.some(f=>f.kind==='bus-stop'&&near(f.position,OFF_STOP,5));
}
const roadLength=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);

export class Manoeuvre{
  phase='start';
  readonly faults:ManoeuvreFault[]=[];
  done=false;
  /** Notes for the report (what was measured). */
  readonly notes:string[]=[];
  private since=0;
  private stillFor=0;
  private stoppedAt=0;
  private askedAt=0;
  private signalAt:number|null=null;
  private crossAt:number|null=null;
  private reverseFrom:{along:number;time:number}|null=null;
  private lastLookCheck=0;
  private looksMissed=false;
  private worstKerb={min:Infinity,max:-Infinity};
  private stop:{at:number;speed:number;heading:number;braked:number|null;prev:number;offRoad:boolean;drift:number}|null=null;
  private fastFor=0;
  private target:{road:Road;dir:1|-1;along:number;left:number}|null=null;
  private moveOffFrom=0;
  private junctions:Vec2[]|null=null;
  /** What the emergency stop is waiting for (diagnostics). */
  waiting='';
  /** The bay parks: the bay, the way along the aisle the car came, and the changes of direction so far. */
  bay:Bay|null=null;
  /** Which way along the aisle the car came (+1: towards the bay's right, looking into it). */
  along:1|-1=1;
  corrections=0;
  private lastDir=0;
  private turnedIn=false;
  /** Where the car is in the bay now (null: no bay, or not a bay park). */
  fit():BayFit|null{
    if(!this.bay)return null;
    const l=this.input.learner();
    return bayFit(this.bay,l,HALF_WIDTH,CAR_LENGTH/2);
  }

  /** Not asked for after all: nowhere suitable came up (no parked car to park behind, no clear straight). */
  skipped=false;
  constructor(readonly kind:ManoeuvreKind,private readonly input:ManoeuvreInput){}

  private fault(rule:string,severity:ManoeuvreFault['severity'],text:string,coach:string){
    if(!this.faults.some(f=>f.rule===rule&&f.text===text))this.faults.push({rule,severity,text,coach});
  }
  private go(phase:string){this.phase=phase;this.since=0;this.stillFor=0}
  private lookedSince(t:number,targets:string[]){return this.input.looks().some(l=>l.time>=t&&targets.includes(l.target))}

  /** Moving off after the manoeuvre: a look all round, and right again just before going. */
  private judgeMovingOff(what:string){
    const m=judgeMoveOff(this.input.looks(),this.input.now(),this.moveOffFrom);
    // After an emergency stop, the interior mirror first: what is behind has changed since before the stop (no
    // mirrors are needed before braking; a look from before the stop does not count).
    if(this.kind==='emergency-stop'&&m.missing.includes(INTERIOR))this.fault('moving-off-safety','minor',
      `Moving off – safety: after ${what}, no check of the interior mirror before moving off${m.missing.length>1?` (nor the ${m.missing.filter(t=>t!==INTERIOR).join(', ')})`:''}. Looks from before the stop don't count: traffic behind may have closed up.`,
      'check the interior mirror after you stop, then look all round before moving off');
    else if(!m.allRound)this.fault('moving-off-safety','minor',`Moving off – safety: after ${what}, no look at ${m.missing.join(', ')} before moving off.`,
      'look all round, both blind spots too, before you move off');
    else if(!m.fresh)this.fault('moving-off-safety','minor',`Moving off – safety: after ${what}, the look round was not current when you moved off.`,
      'look right again just before you move off');
  }

  /** Looks while reversing: one at least every 5 s while the car moves (all round: it is going backwards). */
  private watchReversing(l:ManoeuvreLearner){
    const now=this.input.now();
    if(l.speed<-.2){
      if(now-this.lastLookCheck>5){
        if(!this.lookedSince(now-5,['left-shoulder','right-shoulder','interior','left-door','right-door']))this.looksMissed=true;
        this.lastLookCheck=now;
      }
    }else this.lastLookCheck=now;
  }

  update(dt:number):void{
    if(this.done)return;
    const l=this.input.learner(),now=this.input.now(),loc=this.input.location;
    this.since+=dt;
    this.stillFor=Math.abs(l.speed)<.3?this.stillFor+dt:0;
    const k=kerbPosition(loc,l.x,l.z,l.heading);
    switch(this.kind){
      case 'emergency-stop':return this.emergencyStop(l,k,now,dt);
      case 'pull-up-right':return this.pullUpRight(l,k,now);
      case 'parallel-park':return this.parallelPark(l,k,now);
      case 'forward-bay':case 'reverse-bay':return this.bayPark(l,now);
    }
  }

  // ---- Emergency stop ----
  private emergencyStop(l:ManoeuvreLearner,k:ReturnType<typeof kerbPosition>,now:number,dt:number){
    const loc=this.input.location;
    switch(this.phase){
      case 'start':{
        this.input.say(PULL_IN);
        // Assisted: into the next free stretch of kerb (between parked cars, away from junctions).
        const spot=k?Manoeuvre.kerbGapAhead(this.input.location,this.input.parked,k):null;
        if(spot&&k){
          const half=roadHalfWidth(k.road),kerb=half-HALF_WIDTH-.35;
          // Along the lane (out past any parked cars before the gap, as the lane path does), then in to the kerb
          // within the gap, ending in its middle: room in front to pull out again.
          const stopAt=spot.start+k.dir*11;
          const path=ownWay(this.input.location,routeLanePath([{road:k.road,dir:k.dir,from:k.along,to:stopAt}],this.input.parked),this.input.parked).map(p=>{
            const s=sampleRoad(k.road,p.x,p.z).along,f=Math.min(1,Math.max(0,((s-spot.start)*k.dir-1)/8)),e=f*f*(3-2*f);
            const q=at(k.road,s,k.dir,kerb);
            return {x:p.x+(q.x-p.x)*e,z:p.z+(q.z-p.z)*e};
          });
          if(path.length>1)this.input.setPath?.(path,null);
        }
        this.go('pull-in');return;
      }
      case 'pull-in':
        this.waiting=k?`kerb ${k.left.toFixed(2)} m`:'';
        if(this.stillFor>1.5&&k&&k.left<1.6){this.input.say(STOP_BRIEFING);this.stoppedAt=now;this.moveOffFrom=now;this.input.setPath?.(null,null);this.go('brief')}
        return;
      case 'brief':
        if(l.speed>.5){this.judgeMovingOff('pulling up');this.go('arm')}
        return;
      case 'arm':{
        // Up to a fair speed on a clear straight, nobody close behind: then "Stop!".
        this.fastFor=l.speed>6?this.fastFor+dt:0;
        const fwd={x:Math.sin(l.heading),z:-Math.cos(l.heading)};
        // (Following traffic further back has room to stop: the examiner checks behind first, as on the test.)
        const behind=this.input.traffic().some(t=>{const dx=t.x-l.x,dz=t.z-l.z,a=dx*fwd.x+dz*fwd.z;return a<0&&a>-18&&Math.abs(dx*fwd.z-dz*fwd.x)<3});
        // No junction in the next 40 m (road pieces on the map can be short: the junctions are what matter).
        this.junctions??=junctionPoints(loc);
        const roomAhead=!!k&&!this.junctions.some(p=>{const dx=p.x-l.x,dz=p.z-l.z,a=dx*fwd.x+dz*fwd.z;return a>0&&a<40&&Math.abs(dx*fwd.z-dz*fwd.x)<10});
        this.waiting=`fast ${this.fastFor.toFixed(1)} s, traffic close behind: ${behind}, room ahead: ${roomAhead}`;
        if(this.fastFor>1.5&&!behind&&roomAhead){
          this.input.say(STOP_NOW);this.input.flash?.('STOP');
          this.stop={at:now,speed:l.speed,heading:l.heading,braked:null,prev:l.speed,offRoad:false,drift:0};
          this.go('stopping');
        }else if(this.since>45){
          // Nowhere suitable for a long while: not asked on this drive.
          this.notes.push('The emergency stop was not asked for: no clear straight came up.');this.skipped=this.done=true;
        }
        return;
      }
      case 'stopping':{
        const s=this.stop!;
        // Brakes on: slowing at more than 2.5 m/s² (firmer than letting the car roll).
        if(s.braked===null&&(s.prev-l.speed)/Math.max(dt,1e-3)>2.5)s.braked=now;
        s.prev=l.speed;
        s.drift=Math.max(s.drift,Math.abs(Math.atan2(Math.sin(l.heading-s.heading),Math.cos(l.heading-s.heading))));
        if(surfaceAt(loc,l.x,l.z)?.kind!=='carriageway')s.offRoad=true;
        if(l.speed>.2&&now-s.at<8)return;
        const reaction=(s.braked??now)-s.at;
        this.notes.push(`Emergency stop from ${(s.speed*2.237).toFixed(0)} mph: brakes on ${reaction.toFixed(1)} s after "Stop!".`);
        if(reaction>STOP_SERIOUS)this.fault('controlled-stop-promptness','serious',`Controlled stop – promptness: the brakes went on ${reaction.toFixed(1)} s after "Stop!" (a child running out would have been hit).`,
          'brake at once when I say stop: foot straight to the brake');
        else if(reaction>STOP_PROMPT)this.fault('controlled-stop-promptness','minor',`Controlled stop – promptness: the brakes went on ${reaction.toFixed(1)} s after "Stop!" (draft: within ${STOP_PROMPT} s).`,
          'brake as soon as I say stop');
        if(s.offRoad)this.fault('controlled-stop-control','serious','Controlled stop – control: the car left the road while stopping.','keep the steering straight while you brake hard');
        else if(s.drift>.2)this.fault('controlled-stop-control','minor',`Controlled stop – control: the car swung ${(s.drift*57.3).toFixed(0)}° while stopping.`,'keep both hands on the wheel and the car straight while you stop');
        this.input.say(STOP_DONE);this.moveOffFrom=now;this.go('after');
        return;
      }
      case 'after':
        if(l.speed>.5){this.judgeMovingOff('the emergency stop');this.done=true}
        return;
    }
  }

  // ---- Pull up on the right, reverse about two car lengths, rejoin ----
  private pullUpRight(l:ManoeuvreLearner,k:ReturnType<typeof kerbPosition>,now:number){
    switch(this.phase){
      case 'start':{
        this.input.say(RIGHT_ASK);this.askedAt=now;
        // Assisted: across to the right kerb and along it, then straight back along it.
        if(k){
          const half=roadHalfWidth(k.road),o=-(half-HALF_WIDTH-.35),c=crossing(l.speed);
          const fwd:Vec2[]=[];
          for(let d=0;d<=c.end;d+=3){const blend=Math.min(1,Math.max(0,(d-c.from)/(c.to-c.from)));fwd.push(at(k.road,k.along+k.dir*d,k.dir,(half/2)*(1-blend)+o*blend))}
          this.input.setPath?.(fwd,null);
        }
        this.go('crossing');return;
      }
      case 'crossing':{
        if(l.indicator==='right')this.signalAt??=now;
        if(k&&k.right<k.left&&this.crossAt===null){
          this.crossAt=now;
          const j=judgeTurn('right',this.input.looks(),this.askedAt-4,this.signalAt,now);
          if(!j.interior&&!j.side)this.fault('reverse-right-observation','minor','Reverse / right – observation: no mirror check before crossing to the right-hand side.','check the interior mirror, then the right mirror, before signalling and crossing');
          else if(!j.side)this.fault('reverse-right-observation','minor','Reverse / right – observation: no check of the right mirror before crossing to the right.','check the right mirror too before you cross');
          if(this.signalAt===null)this.fault('signals-necessary','minor','Signals – necessary: no right signal before crossing to the right-hand side.','signal right before you move across');
          // Crossed in front of someone coming the other way.
          if(this.input.traffic().some(t=>{const o=kerbPosition(this.input.location,t.x,t.z,t.heading),a=o&&o.road===k.road?(o.along-k.along)*k.dir:0;return a>0&&a<30&&o!.dir!==k.dir&&t.speed>2}))
            this.fault('reverse-right-observation','serious','Reverse / right – observation: crossed to the right in front of an oncoming vehicle.','wait for oncoming traffic to pass before you cross to the right');
        }
        // (Out from the kerb still, it may be waiting for someone to come by.)
        if(k&&k.right<k.left&&this.stillFor>(k.right<=1.2?1.5:8)){
          if(k.right>1.2)this.fault('reverse-right-control','minor',`Reverse / right – control: stopped ${k.right.toFixed(1)} m from the right kerb (draft: within 1.2 m).`,'stop closer to the kerb');
          this.input.say(RIGHT_REVERSE);this.stoppedAt=now;
          const half=roadHalfWidth(k.road),o=-(half-HALF_WIDTH-.35),rev:Vec2[]=[];
          // About two car lengths back along the kerb (the assisted path ends there).
          for(let d=0;d<=CAR_LENGTH*2.2;d+=1.5)rev.push(at(k.road,k.along-k.dir*d,k.dir,o));
          this.input.setPath?.(null,rev);
          this.go('reverse');
        }
        return;
      }
      case 'reverse':{
        if(!k)return;
        if(l.speed<-.2&&!this.reverseFrom){
          // (Standing still is counted from here: however long the look round before it.)
          this.reverseFrom={along:k.along,time:now};this.stillFor=0;
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault('reverse-right-observation','minor','Reverse / right – observation: no look round (over the shoulders) before reversing.','look all round before you reverse, over both shoulders');
        }
        this.watchReversing(l);
        if(this.reverseFrom){this.worstKerb.min=Math.min(this.worstKerb.min,k.right);this.worstKerb.max=Math.max(this.worstKerb.max,k.right)}
        const back=this.reverseFrom?Math.abs(k.along-this.reverseFrom.along):0;
        if(this.reverseFrom&&this.stillFor>(back>=CAR_LENGTH?1.5:GIVEN_UP)){
          this.notes.push(`Reversed ${back.toFixed(1)} m (about ${(back/CAR_LENGTH).toFixed(1)} car lengths).`);
          if(back<CAR_LENGTH)this.fault('reverse-right-control','minor',`Reverse / right – control: reversed only ${back.toFixed(1)} m (about two car lengths asked).`,'reverse about two car lengths');
          if(back>CAR_LENGTH*3.5)this.fault('reverse-right-control','minor',`Reverse / right – control: reversed ${back.toFixed(1)} m, much further than asked.`,'stop after about two car lengths');
          const kerb=judgeKerbGap(this.worstKerb.min<0?this.worstKerb.min:k.right);
          if(kerb.severity)this.fault('reverse-right-control',kerb.severity,`Reverse / right – control: ${kerb.text}.`,kerb.text.includes('kerb (')?'finish about 30 cm from the kerb':'reverse slowly, keeping a little away from the kerb');
          else if(this.worstKerb.max>1.6)this.fault('reverse-right-control','minor','Reverse / right – control: the car drifted away from the kerb while reversing.','keep reasonably close to the kerb as you reverse');
          if(this.looksMissed)this.fault('reverse-right-observation','minor','Reverse / right – observation: not looking round while reversing.','keep looking all round while you reverse');
          this.input.say(RIGHT_DONE);this.moveOffFrom=now;this.input.setPath?.(null,null);this.go('rejoin');
        }
        return;
      }
      case 'rejoin':
        if(l.speed>.5){this.judgeMovingOff('reversing on the right');this.done=true}
        return;
    }
  }

  /** The next free stretch of left kerb ahead on this road (no parked car, at least 20 m long, from 20 m on). */
  static kerbGapAhead(location:Location,parked:readonly Vec2[],k:{road:Road;along:number;dir:1|-1}):{start:number;end:number}|null{
    const half=roadHalfWidth(k.road),len=roadLength(k.road);
    const taken=parked.map(c=>{const s=sampleRoad(k.road,c.x,c.z);return s.distance<=half+2&&-s.lateral*k.dir>half-2.2?s.along:null}).filter((a):a is number=>a!==null);
    for(let d=20;d<160;d+=2){
      const start=k.along+k.dir*d,end=start+k.dir*20;
      if(end<4||end>len-12||start<4||start>len-12)break;
      if(!taken.some(a=>(a-start)*k.dir>-CAR_LENGTH&&(a-end)*k.dir<CAR_LENGTH))return {start,end};
    }
    return null;
  }

  /**
   * Whether a manoeuvre can be done from here: the examiner asks for one only where it can. The parallel park: a car to park
   * behind. Pulling up on the right: a two-way street with its right kerb free where the car stops and reverses. The emergency
   * stop: a free stretch of kerb to pull in to for its briefing. None by a junction, a crossing or a bus stop.
   */
  static canAsk(kind:ManoeuvreKind,location:Location,parked:readonly Vec2[],l:{x:number;z:number;heading:number;speed?:number}):boolean{
    if(isBayPark(kind))return true;
    const k=kerbPosition(location,l.x,l.z,l.heading);
    // (Going along the road, not over it or round a corner: the nearest road there can be another one.)
    if(!k||k.angle>ALONG)return false;
    if(kind==='parallel-park')return !!Manoeuvre.parkingTarget(location,parked,l);
    if(kind==='emergency-stop'){const spot=Manoeuvre.kerbGapAhead(location,parked,k);return !!spot&&clearOf(location,k.road,spot.start,spot.end)}
    const x=crossing(l.speed),from=k.along+k.dir*x.from,to=k.along+k.dir*(x.end+3),half=roadHalfWidth(k.road);
    // (On its own side: out past parked cars in a narrow street, it is over the middle before it is asked.)
    if(k.right<k.left+.5||k.road.oneway||k.road.lanes.count!==2||Math.min(from,to)<4||Math.max(from,to)>roadLength(k.road)-4||!clearOf(location,k.road,k.along+k.dir*(x.from+8),to)||!straight(k.road,k.along,to))return false;
    // (Nobody parked on the left up to there, where the car is out past them and the way across begins beside them.)
    if(parked.some(c=>{const s=sampleRoad(k.road,c.x,c.z),on=(s.along-k.along)*k.dir;return s.distance<=half+2&&s.lateral*k.dir<=0&&on>-CAR_LENGTH*1.5&&on<x.to}))return false;
    // (Nobody parked at the right kerb from where the car comes across to where it stops; and road under it there.)
    if(parked.some(c=>{const s=sampleRoad(k.road,c.x,c.z),on=(s.along-k.along)*k.dir;return s.distance<=half+2&&s.lateral*k.dir>0&&on>x.from&&on<x.end+CAR_LENGTH*1.5}))return false;
    for(let d=x.to;d<=x.end;d+=3){const p=at(k.road,k.along+k.dir*d,k.dir,-(half-.3));if(surfaceAt(location,p.x,p.z)?.kind!=='carriageway')return false}
    return true;
  }

  /** A car parked at the left kerb ahead with room behind it to park in (null: none suitable). */
  static parkingTarget(location:Location,parked:readonly Vec2[],l:{x:number;z:number;heading:number}){
    const k=kerbPosition(location,l.x,l.z,l.heading);
    if(!k)return null;
    const half=roadHalfWidth(k.road),len=roadLength(k.road);
    let best:{road:Road;dir:1|-1;along:number;left:number}|null=null;
    for(const c of parked){
      // (Not behind roadworks, which are among them.)
      if('works' in c)continue;
      const s=sampleRoad(k.road,c.x,c.z);
      if(s.distance>half+2)continue;
      const ahead=(s.along-k.along)*k.dir;
      const left=-s.lateral*k.dir;
      if(ahead<25||ahead>140||left<half-2.2)continue;
      // Room behind it (no other parked car within three car lengths), and away from the road's ends.
      if(parked.some(o=>o!==c&&(()=>{const so=sampleRoad(k.road,o.x,o.z);const back=(s.along-so.along)*k.dir;return so.distance<=half+2&&-so.lateral*k.dir>half-2.2&&back>0&&back<PARK_ROOM})()))continue;
      const behindEnd=k.dir>0?s.along-PARK_ROOM:len-s.along-PARK_ROOM;
      if(!clearOf(location,k.road,s.along-k.dir*PARK_ROOM,s.along)||!straight(k.road,s.along-k.dir*PARK_ROOM,s.along+k.dir*5))continue;
      if(behindEnd<15||(k.dir>0?len-s.along:s.along)<15)continue;
      if(!best||ahead<(best.along-k.along)*k.dir)best={road:k.road,dir:k.dir,along:s.along,left};
    }
    return best;
  }

  // ---- Parallel park behind a car at the kerb ----
  private parallelPark(l:ManoeuvreLearner,k:ReturnType<typeof kerbPosition>,now:number){
    switch(this.phase){
      case 'start':{
        this.target=Manoeuvre.parkingTarget(this.input.location,this.input.parked,l);
        if(!this.target){this.notes.push('Parallel parking was not asked for: no parked car with room behind it on this road.');this.skipped=this.done=true;return}
        this.input.say(PARK_ASK);
        const t=this.target,half=roadHalfWidth(t.road);
        // Assisted: alongside the parked car, then reversing in behind it on an S-curve to the kerb.
        // (Followed to its end or stopped a metre short of it, the car is 20 to 30 cm out: inside the 30 cm the examiner engine calls good.)
        // (Out far enough, and turned in late enough, that the front clears the parked car as the back goes in: 0.4 m. From nearer and
        // sooner it was struck every time.)
        const beside=t.left-BESIDE,kerb=half-HALF_WIDTH-FROM_KERB;
        const here=k?k.along:t.along-t.dir*40;
        const fwd:Vec2[]=[];
        for(let s=here;(s-t.along)*t.dir<CAR_LENGTH*.3;s+=t.dir*2)fwd.push(at(t.road,s,t.dir,Math.min(beside,half/2)));
        const rev:Vec2[]=[];
        for(let d=CAR_LENGTH*.3;d>-TURN_IN;d-=.5)rev.push(at(t.road,t.along+t.dir*d,t.dir,beside));
        const startBack=t.along-t.dir*TURN_IN,endBack=startBack-t.dir*INTO_SPACE;
        for(let i=0;i<=12;i++){
          const f=i/12,e=f*f*(3-2*f);
          rev.push(at(t.road,startBack+(endBack-startBack)*f,t.dir,beside+(kerb-beside)*e));
        }
        // (And straight on along the kerb a little: the car is square to it by the time it stops.)
        rev.push(at(t.road,endBack-t.dir*1.5,t.dir,kerb));
        this.input.setPath?.(fwd,rev,true);
        this.go('approach');return;
      }
      case 'approach':{
        const t=this.target!;
        if(!k)return;
        const ahead=(k.along-t.along)*t.dir;
        if(this.stillFor>1&&ahead>-CAR_LENGTH&&ahead<CAR_LENGTH*3){this.stoppedAt=now;this.moveOffFrom=now;this.go('reverse')}
        else if(ahead>40){this.notes.push('Drove past the car to park behind.');this.input.setPath?.(null,null);this.done=true}
        return;
      }
      case 'reverse':{
        const t=this.target!;
        if(!k)return;
        if(l.speed<-.2&&!this.reverseFrom){
          // (Standing still is counted from here: however long the look round before it.)
          this.reverseFrom={along:k.along,time:now};this.stillFor=0;
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault('reverse-park-observation','minor','Reverse park – observation: no look round (over the shoulders) before reversing.','look all round before you reverse, over both shoulders');
        }
        this.watchReversing(l);
        if(this.reverseFrom)this.worstKerb.min=Math.min(this.worstKerb.min,k.left);
        if(this.reverseFrom&&this.stillFor>(k.left<.5?2:GIVEN_UP)){
          const gap=(t.along-k.along)*t.dir-CAR_LENGTH;
          this.notes.push(`Parked ${gap.toFixed(1)} m behind the car, ${Math.max(0,k.left).toFixed(2)} m from the kerb, at ${(k.angle*57.3).toFixed(0)}° to it.`);
          if(gap<.3)this.fault('reverse-park-control','minor','Reverse park – control: too close to the parked car to drive out.','leave room in front of you to drive out');
          else if(gap>CAR_LENGTH*2.3)this.fault('reverse-park-control','minor',`Reverse park – control: ${gap.toFixed(1)} m behind the car (within about two car lengths asked).`,'finish within about two car lengths of the car in front');
          // (The examiner engine's tolerances: 30 cm from the kerb is good, up to 45 cm allowed; straight to within 12°.)
          const kerb=judgeKerbGap(Math.min(this.worstKerb.min,k.left)<0?Math.min(this.worstKerb.min,k.left):k.left),angle=judgeAngle(k.angle*57.3);
          if(kerb.severity)this.fault('reverse-park-control',kerb.severity,`Reverse park – control: ${kerb.text}.`,kerb.text.includes('kerb (')?'finish about 30 cm from the kerb':'come back slowly and steer away from the kerb in time');
          if(angle.severity)this.fault('reverse-park-control',angle.severity,`Reverse park – control: finished ${angle.text}.`,'straighten up so the car is parallel to the kerb');
          if(this.looksMissed)this.fault('reverse-park-observation','minor','Reverse park – observation: not looking round while reversing.','keep looking all round while you reverse');
          this.input.say(PARK_DONE);this.moveOffFrom=now;this.input.setPath?.(null,null);this.go('after');
        }
        return;
      }
      case 'after':
        if(l.speed>.5){this.judgeMovingOff('parking');this.done=true}
        return;
    }
  }

  /** The free bay to park in: the practice bay if it is free, else the nearest free bay ahead with room to turn in. */
  static bayTarget(location:Location,parked:readonly Vec2[],l:{x:number;z:number;heading:number},kind:ManoeuvreKind):Bay|null{
    const free=freeBays(location.bays,parked);
    const fits=(b:Bay)=>{const p=aislePosition(b,l);const ahead=-p.v*p.along;return p.u<-3&&p.u>-7&&ahead>(kind==='reverse-bay'?6:9)&&ahead<45};
    const practice=free.find(b=>b.practice&&fits(b));
    if(practice)return practice;
    return free.filter(fits).sort((a,b)=>{const pa=aislePosition(a,l),pb=aislePosition(b,l);return -pa.v*pa.along-(-pb.v*pb.along)})[0]??null;
  }

  /** Counts the changes between forwards and reverse (shuffles) from when it is called. */
  private trackDirection(l:ManoeuvreLearner){
    const d=l.speed>.25?1:l.speed<-.25?-1:0;
    if(d!==0){if(this.lastDir!==0&&d!==this.lastDir)this.corrections++;this.lastDir=d}
  }

  /** The finished position in the bay: faults, and a note of where it ended. */
  private judgeInBay(heading:string,rule:string){
    const fit=this.fit()!,bay=this.bay!;
    const cm=(m:number)=>`${Math.round(m*100)} cm`;
    this.notes.push(`In the bay: ${cm(fit.left)} from the left line, ${cm(fit.right)} from the right, ${Math.round(fit.angle)}° off straight; ${this.corrections} correction${this.corrections===1?'':'s'}.`);
    for(const f of judgeBay(fit,bay.width)){
      const coach=/straight/.test(f.text)?'straighten up so the car is square in the bay':/fully in/.test(f.text)?(this.kind==='reverse-bay'?'reverse right into the bay':'drive right into the bay'):'finish between the lines of the bay';
      this.fault(`${rule}-control`,f.severity,`${heading} – control: ${f.text}.`,coach);
    }
    if(this.corrections>BAY_CORRECTIONS_ALLOWED)this.fault(`${rule}-control`,'minor',`${heading} – control: ${this.corrections} corrections (shuffles) to get into the bay (up to ${BAY_CORRECTIONS_ALLOWED} allowed).`,'take it slowly so you need fewer corrections');
  }

  // ---- Bay parks (a car park) ----
  private bayPark(l:ManoeuvreLearner,now:number){
    const reverse=this.kind==='reverse-bay',heading=reverse?'Reverse park':'Forward park',rule=reverse?'reverse-park':'forward-park';
    const show=(t:string)=>(this.input.show??this.input.say)(t);
    switch(this.phase){
      case 'start':{
        this.bay=Manoeuvre.bayTarget(this.input.location,this.input.parked,l,this.kind);
        if(!this.bay){this.notes.push(`${MANOEUVRE_NAMES[this.kind]} was not asked for: no free bay ahead.`);this.skipped=this.done=true;return}
        this.along=aislePosition(this.bay,l).along;
        const p=bayPaths(this.bay,l,CAR_LENGTH/2,this.along);
        this.input.target?.(this.bay);
        show(reverse?REVERSE_BAY_ASK:FORWARD_BAY_ASK);
        this.askedAt=now;this.moveOffFrom=now;
        if(reverse){this.input.setPath?.(p.passBay,p.reverseIn,true);this.go('approach')}
        else{this.input.setPath?.(p.forwardIn,null);this.go('in')}
        return;
      }
      // Forward: into the bay, then reversing out.
      case 'in':{
        const fit=this.fit()!;
        this.trackDirection(l);
        if(!this.turnedIn&&fit.inside>-2.5){
          this.turnedIn=true;
          const side=this.along<0?'right':'left';
          if(!this.lookedSince(this.askedAt-3,[`${side}-door`,`${side}-shoulder`]))this.fault(`${rule}-observation`,'minor',`${heading} – observation: no check of the ${side} mirror before turning into the bay.`,'check the mirror on the side of the bay before you turn in');
        }
        if(this.stillFor>1.5&&fit.inside>-.3||this.stillFor>6&&fit.inside>-2){
          this.judgeInBay(heading,rule);
          this.input.say(BAY_THANKS);show(FORWARD_BAY_OUT);
          this.input.setPath?.(null,bayPaths(this.bay!,l,CAR_LENGTH/2,this.along).reverseOut(l),true);
          this.lastDir=0;this.go('out');
        }
        return;
      }
      case 'out':{
        // (Standing still is counted from here: however long the look round before it.)
        if(l.speed<-.2&&!this.reverseFrom){
          this.reverseFrom={along:0,time:now};this.stillFor=0;
          // (DVSA: reversing out of a bay without looking round is serious: people walk behind parked cars.)
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault(`${rule}-observation`,'serious',`${heading} – observation: reversed out of the bay without looking round over the shoulders.`,'look all round before you reverse, over both shoulders');
        }
        this.watchReversing(l);
        if(this.reverseFrom&&this.stillFor>1.5&&this.fit()!.inside<-1.5){
          if(this.looksMissed)this.fault(`${rule}-observation`,'minor',`${heading} – observation: not looking round while reversing out.`,'keep looking all round while you reverse');
          this.notes.push('Reversed out of the bay into the aisle.');
          this.input.setPath?.(null,null);this.input.target?.(null);this.done=true;
        }
        return;
      }
      // Reverse: past the bay, stop, reverse in, then drive out.
      case 'approach':{
        const p=aislePosition(this.bay!,l),past=p.v*this.along;
        // (How far past the bay's middle line the car is, and where to stop: the diagnostics show it.)
        this.waiting=`past ${past.toFixed(2)} m, stop at ${(BAY_TURN+.6).toFixed(1)} m`;
        if(this.stillFor>1&&past>.5){
          this.stoppedAt=now;this.lastDir=0;
          // (From where the car stopped: a little short of the place or past it.)
          this.input.setPath?.(null,bayPaths(this.bay!,l,CAR_LENGTH/2,this.along).reverseInFrom(l),true);
          this.go('reverse');
        }
        else if(past>BAY_PAST_LIMIT){this.notes.push('Drove on past the bay without reversing into it.');this.input.setPath?.(null,null);this.input.target?.(null);this.done=true}
        return;
      }
      case 'reverse':{
        if(l.speed<-.2&&!this.reverseFrom){
          this.reverseFrom={along:0,time:now};this.stillFor=0;
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault(`${rule}-observation`,'minor',`${heading} – observation: no look round (over the shoulders) before reversing.`,'look all round before you reverse, over both shoulders');
        }
        if(this.reverseFrom)this.trackDirection(l);
        this.watchReversing(l);
        const fit=this.fit()!;
        if(this.reverseFrom&&(this.stillFor>2&&fit.inside>-1||this.stillFor>6)){
          this.judgeInBay(heading,rule);
          if(this.looksMissed)this.fault(`${rule}-observation`,'minor',`${heading} – observation: not looking round while reversing.`,'keep looking all round while you reverse');
          this.input.say(PARK_DONE);this.moveOffFrom=now;this.input.setPath?.(null,null);this.input.target?.(null);this.go('after');
        }
        return;
      }
      case 'after':
        if(l.speed>.5){this.judgeMovingOff('parking');this.done=true}
        return;
    }
  }
}
/** Driven on this far past the bay (m) without reversing: the reverse bay park is given up. */
const BAY_PAST_LIMIT=25;
