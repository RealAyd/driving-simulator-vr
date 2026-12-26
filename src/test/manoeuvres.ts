import type {Bay,Location,Road,Vec2} from '../contracts';
import {BAY_CORRECTIONS_ALLOWED,judgeAngle,judgeBay,judgeKerbGap} from '../examiner/rules';
import {BAY_TURN,aislePosition,bayFit,bayPaths,freeBays,type BayFit} from '../world/carPark';
import {nearRoad,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {judgeMoveOff,judgeTurn,type Look} from '../assessment/routine';
import {junctionsOf,safeToStop} from './pullUp';
import {ownWay} from './ownWay';
import {routeLanePath} from './routePath';
import type {KerbFootprint} from '../world/townscape';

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
/** Standing this long while reversing is having finished (s), wherever the car is: before that, waiting for someone to come by. */
const GIVEN_UP=20;
/** Asked at speed to pull up on the right, there is this long for the mirrors, the signal and to slow down before the way goes
 * across (seconds). */
const BEFORE_CROSSING=2.5;
/** The car goes along a road when it points no further from its way than this (radians). */
const ALONG=.25;
/** Another road's edge this near is a junction there, though neither road ends (metres). */
const OFF_ROAD=4;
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
/** Which way a car faces along a road there. */
const headingOn=(road:Road,along:number,dir:1|-1)=>{const d=pointAtAlong(road,along).direction;return Math.atan2(d.x*dir,-d.z*dir)};
/** In a free stretch of kerb, the car stops this far along it (metres). */
const GAP_STOP=11;
/** Room beside the car past anything parked (metres), and past its ends, for a way to be clear; and beside it going across to the
 * other kerb, where it is not yet slow and straight. */
const BESIDE=.2,PAST_ENDS=.3,ACROSS=.6;
/** Pulling up on the right: over in RIGHT_ACROSS metres, RIGHT_ALONG along the kerb, then back RIGHT_BACK; and RIGHT_AHEAD in front
 * to drive out again. */
const RIGHT_ACROSS=20,RIGHT_ALONG=12,RIGHT_BACK=CAR_LENGTH*2.2,RIGHT_AHEAD=8;
/** Whether the car keeps to the road, clear of every parked car, along a way. */
function wayClear(location:Location,way:readonly Vec2[],parked:readonly Vec2[],beside=BESIDE):boolean{
  return way.every((p,i)=>{
    if(surfaceAt(location,p.x,p.z)?.kind!=='carriageway')return false;
    const q=way[i+1]??p,o=way[i+1]?p:way[i-1]??p,l=Math.hypot(q.x-o.x,q.z-o.z)||1,f={x:(q.x-o.x)/l,z:(q.z-o.z)/l};
    return !parked.some(c=>{
      const dx=c.x-p.x,dz=c.z-p.z;
      if(Math.abs(dx)>9||Math.abs(dz)>9)return false;
      const {halfWidth=.9,halfLength=2.2,heading}=c as Vec2&Partial<KerbFootprint>,h=heading===undefined?f:{x:Math.sin(heading),z:-Math.cos(heading)};
      const cos=Math.abs(h.x*f.x+h.z*f.z),sin=Math.abs(h.x*f.z-h.z*f.x);
      return Math.abs(dx*f.x+dz*f.z)<halfLength*cos+halfWidth*sin+CAR_LENGTH/2+PAST_ENDS&&Math.abs(dx*f.z-dz*f.x)<halfWidth*cos+halfLength*sin+HALF_WIDTH+beside;
    });
  });
}
/** Whether the road hardly bends between two places (a car reversing along the kerb would leave it, or come over it). */
const straightKerb=(road:Road,[a,b]:readonly number[]):boolean=>{const p=pointAtAlong(road,a!).direction,q=pointAtAlong(road,b!).direction,m=pointAtAlong(road,(a!+b!)/2).direction;return p.x*q.x+p.z*q.z>STRAIGHT&&p.x*m.x+p.z*m.z>STRAIGHT};
const STRAIGHT=.997;
/** Whether a road turns by more than GENTLE anywhere from one place to another: the way across would cut the bend or run wide. */
function bends(road:Road,a:number,b:number):boolean{
  const end=pointAtAlong(road,b).direction,way=b>a?1:-1;
  for(let d=a;(b-d)*way>0;d+=5*way){const p=pointAtAlong(road,d).direction;if(p.x*end.x+p.z*end.z<GENTLE)return true}
  return false;
}
/** The cosine of about 17°. */
const GENTLE=.955;
/** Whether another road goes over a stretch of a road, or comes right up to it: often neither has an end there. */
function crossed(location:Location,road:Road,a:number,b:number):boolean{
  const len=roadLength(road);
  for(let d=Math.max(0,Math.min(a,b));d<=Math.min(len,Math.max(a,b));d+=3){
    const p=pointAtAlong(road,d);
    if(location.roads.some(o=>o!==road&&o.level===road.level&&nearRoad(o,p.x,p.z,roadHalfWidth(o)+OFF_ROAD)&&sampleRoad(o,p.x,p.z).distance<roadHalfWidth(o)+OFF_ROAD))return true;
  }
  return false;
}
const roadLength=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);

/** Room between the learner's car and the one it stops alongside, to park behind it (metres). */
const ALONGSIDE=.5;
/** Reversing in: straight back this far with the cars' middles level, before turning in (metres). */
const STRAIGHT_BACK=.6;
/** And along the kerb at the end, so the car finishes level with it (metres). */
const LEVEL=1.6;
/** More than three car lengths from the car parked in front to the next one behind: the space, and a gap (metres). */
const PARK_SPARE=4;
/** The car to park behind: where it is, and half its width and length. */
interface ParkTarget{road:Road;dir:1|-1;along:number;left:number;wide:number;long:number}
/** Parallel parking, assisted: along the lane (past parked cars) to alongside the car at the kerb, then back in behind it on an
 * S-curve. (The path aims at the kerb line: following it, the car settles about 25 cm out, inside the 30 cm the examiner engine
 * calls good.) */
function parkWays(t:ParkTarget,from:number,parked:readonly Vec2[]):{fwd:Vec2[];rev:Vec2[]}{
  const half=roadHalfWidth(t.road),beside=t.left-t.wide-HALF_WIDTH-ALONGSIDE,kerb=half-HALF_WIDTH,startBack=t.along+t.dir*CAR_LENGTH*.3,endBack=t.along-t.dir*(CAR_LENGTH*2+.8+t.long-CAR_LENGTH/2+LEVEL),
    // (Straight back until the front is nearly past its rear, then in, the last of it along the kerb.)
    whole=Math.abs(startBack-endBack),straight=(CAR_LENGTH*.3+t.long-CAR_LENGTH/2+STRAIGHT_BACK)/whole,level=1-LEVEL/whole;
  const fwd=routeLanePath([{road:t.road,dir:t.dir,from,to:startBack}],parked).map(p=>{
    const s=sampleRoad(t.road,p.x,p.z).along,f=Math.min(1,Math.max(0,1-((t.along-s)*t.dir-CAR_LENGTH)/12)),e=f*f*(3-2*f),q=at(t.road,s,t.dir,Math.min(beside,half/2));
    return {x:p.x+(q.x-p.x)*e,z:p.z+(q.z-p.z)*e};
  });
  const rev:Vec2[]=[];
  for(let i=0;i<=16;i++){const f=i/16,g=Math.min(1,Math.max(0,(f-straight)/(level-straight))),e=g*g*(3-2*g);rev.push(at(t.road,startBack+(endBack-startBack)*f,t.dir,beside+(kerb-beside)*e))}
  return {fwd,rev};
}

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
  private reverseFrom:{x:number;z:number;time:number}|null=null;
  private lastLookCheck=0;
  private looksMissed=false;
  private worstKerb={min:Infinity,max:-Infinity};
  private stop:{at:number;speed:number;heading:number;braked:number|null;prev:number;offRoad:boolean;drift:number}|null=null;
  private fastFor=0;
  private target:ParkTarget|null=null;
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
          const stopAt=spot.start+k.dir*GAP_STOP;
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
        this.junctions??=junctionsOf(loc);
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
        // Assisted: across to the right kerb and along it, then straight back along it. (A place that was just there when it was
        // asked for may be missed by a hair a moment later: then the nearest one from a slower start.)
        const way=k&&(Manoeuvre.rightWay(this.input.location,this.input.parked,k,l.speed)??Manoeuvre.rightWay(this.input.location,this.input.parked,k)??Manoeuvre.rightWay(this.input.location,[],k,l.speed,false));
        if(way)this.input.setPath?.(way,null);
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
          const fwd={x:Math.sin(l.heading),z:-Math.cos(l.heading)};
          if(this.input.traffic().some(t=>{const dx=t.x-l.x,dz=t.z-l.z,a=dx*fwd.x+dz*fwd.z;return Math.cos(t.heading-l.heading)<-.7&&a>0&&a<30&&Math.abs(dx*fwd.z-dz*fwd.x)<8&&t.speed>2}))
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
          this.reverseFrom={x:l.x,z:l.z,time:now};this.stillFor=0;
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault('reverse-right-observation','minor','Reverse / right – observation: no look round (over the shoulders) before reversing.','look all round before you reverse, over both shoulders');
        }
        this.watchReversing(l);
        if(this.reverseFrom){this.worstKerb.min=Math.min(this.worstKerb.min,k.right);this.worstKerb.max=Math.max(this.worstKerb.max,k.right)}
        const back=this.reverseFrom?Math.hypot(l.x-this.reverseFrom.x,l.z-this.reverseFrom.z):0;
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

  /** Whether a manoeuvre can be done from here (the examiner asks for one only where it can): a stretch of kerb free of parked
   * cars, junctions, zig-zags and bus stops, and a way there clear of every parked car. */
  static canAsk(kind:ManoeuvreKind,location:Location,parked:readonly Vec2[],l:{x:number;z:number;heading:number;speed?:number}):boolean{
    if(isBayPark(kind))return true;
    const k=kerbPosition(location,l.x,l.z,l.heading);
    // (Going along the road, not over it or round a corner: the nearest road there can be another one.)
    if(!k||k.angle>ALONG)return false;
    if(kind==='parallel-park')return !!Manoeuvre.parkingTarget(location,parked,l);
    // (Nor round a bend on the way in to the kerb: over the corner of the pavement. Newton Abbot, Andy Bush Close.)
    if(kind==='emergency-stop'){const spot=Manoeuvre.kerbGapAhead(location,parked,k);return !!spot&&!bends(k.road,k.along,spot.end)}
    // (On its own side: out past parked cars in a narrow street, it is over the middle before it is asked.)
    return k.right>=k.left+.5&&!!Manoeuvre.rightWay(location,parked,k,l.speed);
  }

  /** The way across to the right-hand kerb and along it to where the car stops, with room to reverse two car lengths and to
   * drive out again (null: none on this road; `strict` false: wherever the road goes). */
  static rightWay(location:Location,parked:readonly Vec2[],k:{road:Road;along:number;dir:1|-1;left:number},speed=0,strict=true):Vec2[]|null{
    if(strict&&(k.road.oneway||k.road.lanes.count>2))return null;
    const half=roadHalfWidth(k.road),len=roadLength(k.road),kerb=-(half-HALF_WIDTH-.35),room=k.dir>0?len-k.along:k.along;
    const first=Math.max(8,speed*BEFORE_CROSSING);
    for(let from=first;from<=(strict?90:first);from+=4){
      const stop=from+RIGHT_ACROSS+RIGHT_ALONG;
      if(strict&&stop+RIGHT_AHEAD>room)return null;
      // Along the lane (past parked cars as the lane path goes), then over.
      const lane=routeLanePath([{road:k.road,dir:k.dir,from:k.along,to:k.along+k.dir*Math.min(room,stop)}],parked);
      const way=lane.map(p=>{
        const s=sampleRoad(k.road,p.x,p.z).along,f=Math.min(1,Math.max(0,((s-k.along)*k.dir-from)/RIGHT_ACROSS)),e=f*f*(3-2*f),q=at(k.road,s,k.dir,kerb);
        return {x:p.x+(q.x-p.x)*e,z:p.z+(q.z-p.z)*e};
      });
      if(!strict)return way.length>1?way:null;
      // Clear on from the crossing, and along the kerb behind and in front of where it stops.
      const kerbside:Vec2[]=[];
      for(let d=stop-RIGHT_BACK;d<=stop+RIGHT_AHEAD;d+=2)kerbside.push(at(k.road,k.along+k.dir*d,k.dir,kerb));
      const stops=[stop,stop-RIGHT_BACK].map(d=>k.along+k.dir*d);
      if(way.length>1&&wayClear(location,way.filter(p=>(sampleRoad(k.road,p.x,p.z).along-k.along)*k.dir>=from),parked,ACROSS)&&straightKerb(k.road,stops)&&wayClear(location,kerbside,parked)&&!bends(k.road,k.along,stops[0]!)&&!crossed(location,k.road,k.along+k.dir*(first+8),k.along+k.dir*(stop+RIGHT_AHEAD))
        &&stops.every(a=>{const p=at(k.road,a,k.dir,kerb);return safeToStop(location,p.x,p.z,headingOn(k.road,a,k.dir))}))return way;
    }
    return null;
  }

  /** The next free stretch of left kerb ahead on this road (no parked car, at least 20 m long, from 20 m on). */
  static kerbGapAhead(location:Location,parked:readonly Vec2[],k:{road:Road;along:number;dir:1|-1}):{start:number;end:number}|null{
    const half=roadHalfWidth(k.road),len=roadLength(k.road);
    const taken=parked.map(c=>{const s=sampleRoad(k.road,c.x,c.z);return s.distance<=half+2&&-s.lateral*k.dir>half-2.2?s.along:null}).filter((a):a is number=>a!==null);
    for(let d=20;d<160;d+=2){
      const start=k.along+k.dir*d,end=start+k.dir*20;
      if(end<4||end>len-12||start<4||start>len-12)break;
      if(taken.some(a=>(a-start)*k.dir>-CAR_LENGTH&&(a-end)*k.dir<CAR_LENGTH))continue;
      // (Where the car stands in it: clear of side roads, zig-zags and bus stops.)
      const p=at(k.road,start+k.dir*GAP_STOP,k.dir,half-HALF_WIDTH-.35);
      if(surfaceAt(location,p.x,p.z)?.kind==='carriageway'&&safeToStop(location,p.x,p.z,headingOn(k.road,start+k.dir*GAP_STOP,k.dir))&&!crossed(location,k.road,start,end))return {start,end};
    }
    return null;
  }

  /** A car parked at the left kerb ahead with room behind it to park in (null: none suitable). */
  static parkingTarget(location:Location,parked:readonly Vec2[],l:{x:number;z:number;heading:number}){
    const k=kerbPosition(location,l.x,l.z,l.heading);
    if(!k)return null;
    const half=roadHalfWidth(k.road),len=roadLength(k.road);
    const row=parked.map(c=>({c,s:sampleRoad(k.road,c.x,c.z)})).filter(({s})=>s.distance<=half+2&&-s.lateral*k.dir>=half-2.2)
      .map(({c,s})=>({c,along:s.along,ahead:(s.along-k.along)*k.dir,left:-s.lateral*k.dir})).sort((a,b)=>a.ahead-b.ahead);
    for(const t of row){
      // (Not behind roadworks, which are among them.)
      if(t.ahead<25||t.ahead>140||'works' in t.c)continue;
      // Room behind it (the space, and the next parked car clear of it), and away from the road's ends.
      if(row.some(o=>o.ahead<t.ahead&&t.ahead-o.ahead<CAR_LENGTH*3+PARK_SPARE+((t.c as Partial<KerbFootprint>).halfLength??CAR_LENGTH/2)-CAR_LENGTH/2))continue;
      const behindEnd=k.dir>0?t.along-CAR_LENGTH*3:len-t.along-CAR_LENGTH*3;
      if(behindEnd<15||(k.dir>0?len-t.along:t.along)<15)continue;
      const target={road:k.road,dir:k.dir,along:t.along,left:t.left,wide:(t.c as Partial<KerbFootprint>).halfWidth??.9,long:(t.c as Partial<KerbFootprint>).halfLength??CAR_LENGTH/2},{fwd,rev}=parkWays(target,k.along,parked),end=rev.at(-1)!;
      const space=[t.along-k.dir*CAR_LENGTH*3,t.along];
      if(straightKerb(k.road,space)&&!crossed(location,k.road,space[0]!,space[1]!+k.dir*CAR_LENGTH*2)&&wayClear(location,fwd,parked)&&wayClear(location,rev.slice(-1),parked)&&safeToStop(location,end.x,end.z,headingOn(k.road,t.along-k.dir*CAR_LENGTH*2,k.dir)))return target;
    }
    return null;
  }

  // ---- Parallel park behind a car at the kerb ----
  private parallelPark(l:ManoeuvreLearner,k:ReturnType<typeof kerbPosition>,now:number){
    switch(this.phase){
      case 'start':{
        this.target=Manoeuvre.parkingTarget(this.input.location,this.input.parked,l);
        if(!this.target){this.notes.push('Parallel parking was not asked for: no parked car with room behind it on this road.');this.skipped=this.done=true;return}
        this.input.say(PARK_ASK);
        const t=this.target,{fwd,rev}=parkWays(t,k?k.along:t.along-t.dir*40,this.input.parked);
        this.input.setPath?.(fwd,rev);
        this.go('approach');return;
      }
      case 'approach':{
        const t=this.target!;
        if(!k)return;
        // (Along its road: another can be the nearer one where they meet.)
        const ahead=(sampleRoad(t.road,l.x,l.z).along-t.along)*t.dir;
        if(this.stillFor>1&&ahead>-CAR_LENGTH&&ahead<CAR_LENGTH*3){this.stoppedAt=now;this.moveOffFrom=now;this.go('reverse')}
        else if(ahead>40){this.notes.push('Drove past the car to park behind.');this.input.setPath?.(null,null);this.skipped=this.done=true}
        return;
      }
      case 'reverse':{
        const t=this.target!;
        if(!k)return;
        if(l.speed<-.2&&!this.reverseFrom){
          // (Standing still is counted from here: however long the look round before it.)
          this.reverseFrom={x:l.x,z:l.z,time:now};this.stillFor=0;
          if(!this.lookedSince(now-6,['left-shoulder','right-shoulder']))this.fault('reverse-park-observation','minor','Reverse park – observation: no look round (over the shoulders) before reversing.','look all round before you reverse, over both shoulders');
        }
        this.watchReversing(l);
        if(this.reverseFrom)this.worstKerb.min=Math.min(this.worstKerb.min,k.left);
        if(this.reverseFrom&&this.stillFor>(k.left<.5?2:GIVEN_UP)){
          const gap=(t.along-sampleRoad(t.road,l.x,l.z).along)*t.dir-CAR_LENGTH/2-t.long;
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
          this.reverseFrom={x:l.x,z:l.z,time:now};this.stillFor=0;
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
        else if(past>BAY_PAST_LIMIT){this.notes.push('Drove on past the bay without reversing into it.');this.input.setPath?.(null,null);this.input.target?.(null);this.skipped=this.done=true}
        return;
      }
      case 'reverse':{
        if(l.speed<-.2&&!this.reverseFrom){
          this.reverseFrom={x:l.x,z:l.z,time:now};this.stillFor=0;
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
