import type {Vec2} from '../contracts';
import type {Controls,VehicleParams} from '../vehicle/kinematics';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {assessStage,summarise,type DecisionResult,type Stage,type StageVerdict} from './assess';
import {ACTION_SIGNAL} from './actions';
import {placeRoutePoints} from './routePoints';
import {pointAt} from './passing';
import {plainGreen} from './plainGreen';
import type {ChallengeDef,DecisionRoute,StagePlace} from './route';
import {gapSeconds,metresToMeet,samples,type JudgedGap} from './gap';
import {commitReason,commitSequence,judgeCommit,type Commit,type CommitAnswer,type CommitVerdict} from './commit';

/** The record of the lane and signal chosen before a junction (not one of the challenge's stages). */
export const COMMIT_STAGE='commit';

/**
 * Plays a decision mock test: drives the car along the route (assisted steering, and speed: gently, slowing for
 * bends, stopping at give way lines, keeping back from road users ahead), says each direction in good time, starts
 * the road users scripted for each challenge, and pauses the whole scene at each decision. A choice is judged when
 * submitted (assess.ts); Continue then plays on from it: waiting lets the traffic pass and pauses again for a fresh
 * decision; going drives on. Going where it was unsafe is not driven: the car is held (an intervention, recorded) and
 * the decision comes again once the traffic has passed. Nothing here touches the screen: the app wires it up.
 */

/** A road user the runner can start (a scenario's passing vehicle). */
export interface RunnerActor{
  readonly pose:{position:{x:number;z:number}};
  readonly started:boolean;
  /** Metres driven along its path. */
  readonly travelled:number;
  readonly path:readonly Vec2[];
  setTiming(delaySeconds:number,speed?:number):void;
  reset():void;
  /** Put it this far along its path (metres), at a standstill. */
  placeAt?(travelled:number):void;
  /** Set off from this far along its path (metres), at its speed (after reset). */
  startFrom?(travelled:number):void;
  /** Its speed held to at most this now (m/s), or null: paced to meet the car at the moment depicted. */
  pace?:number|null;
  /** Seen waiting at the start of its path before it moves (set while its challenge is in hand). */
  shownWaiting?:boolean;
  /** On the road (false once gone at the end of its path). */
  readonly present?:boolean;
  readonly speed?:number;
}

export interface RunnerScene{
  car():{x:number;z:number;heading:number;speed:number;steerAngle:number};
  actor(id:string):RunnerActor|undefined;
  setSignal(side:'left'|'right'|'off'):void;
  say(text:string):void;
  /** Stop or restart everything (the car, traffic, people, lights): the decision is made with the scene still. */
  freeze(on:boolean):void;
  /** The scene is paused for a decision (the buttons to show); null when it plays on. */
  paused(p:PausedAt|null):void;
  finished(result:DecisionRunResult):void;
  /** Background traffic (where each is now, and which way and how fast it is going): the car keeps back from any
   * ahead on its way, as from the route's own, and gives way to any on or coming on to a junction it drives through. */
  traffic?():ReadonlyArray<{id:string;x:number;z:number;heading:number;speed:number;halfWidth?:number;halfLength?:number;
    /** What it is waiting for (diagnostics: 'learner' when it waits for the car). */
    why?:string}>;
  /** Waves on a background road user the car has stood waiting for a while (each waiting for the other). */
  waveOn?(id:string):void;
  /** Takes a background road user off the road (it comes back elsewhere): the last resort when it and the car are
   * stuck face to face with no way past. */
  retire?(id:string):void;
  /** The junctions on the place's roads (mini-roundabouts and roundabouts, as discs). */
  junctions?():ReadonlyArray<{x:number;z:number;radius:number}>;
  /** Traffic lights (each stop line's lane, the heading it stops and its aspect): the car stops at red, and at amber
   * when it can. */
  signals?():ReadonlyArray<Light>;
  /** Holds the lights at a stop line (near `at`) green for the car (or red: people crossing), or releases the hold
   * (null). */
  holdLights?(at:Vec2|null,aspect?:'green'|'red'|'all-green'):void;
  /** Whether the car can be put here without touching anything fixed (a bollard, a parked car, a wall). */
  canStand?(at:{x:number;z:number;heading:number}):boolean;
}

/** A traffic light as the car sees it: `lanes`, where its road has several that way (world/trafficSignals.ts). */
export interface Light{id:string;lane:{x:number;z:number};lanes?:{from:number;to:number}|undefined;heading:number;state:string}
/** Whether the car's way is at a light's line here: near the middle of the lane it is placed by, or in any of the lanes that way.
 * (By that lane alone, the car in another lane of a wide road never saw its light, and drove on at red.) */
export function atLight(p:Vec2,st:Light):boolean{
  const dx=p.x-st.lane.x,dz=p.z-st.lane.z;
  if(Math.hypot(dx,dz)<=2.5)return true;
  if(!st.lanes)return false;
  const fx=Math.sin(st.heading),fz=-Math.cos(st.heading),left=dx*fz-dz*fx;
  return Math.abs(dx*fx+dz*fz)<=2.5&&left>=st.lanes.from-.3&&left<=st.lanes.to+.3;
}

export interface PausedAt{challenge:ChallengeDef;stage:Stage;place:StagePlace;index:number;of:number}

export interface StageRecord{challengeId:string;stageId:string;sequence:string[];verdict:StageVerdict;
  /** What was right there, where the stage has no explanation of its own (the lane and signal). */
  explain?:string
  /** The road user the decision was about, and how far off it was. */
  gap?:JudgedGap}
export interface DecisionRunResult extends DecisionResult{
  route:DecisionRoute;
  /** The challenges driven, in order (one when practising). */
  driven:ChallengeDef[];
  records:StageRecord[];
  practice:boolean;
}

/** Cruising speed between challenges (m/s, 25 mph), sideways acceleration round bends and braking (m/s²). */
const CRUISE=11.2,LATERAL=1.6,BRAKING=1.6;
/** A road user started nearer (startNearer): due at its point this long after the car's estimated arrival (pacing
 * holds it back if early), and never started nearer than START_LEAD_S of its travel, at most START_LEAD_M metres; the
 * car, more than START_FAR metres off, taken to come at about its cruising speed; no background traffic within
 * NEARER_CLEAR metres of where it is set down. */
const START_SLACK=1,START_LEAD_S=2.5,START_LEAD_M=30,START_FAR=30,NEARER_CLEAR=30;
/** The car's way ahead a road user's is checked against for the gap (metres), and the longest gap shown (seconds). */
const GAP_AHEAD=35,GAP_SHOWN=20;
/** How much of the car's way ahead (metres) a road user it waits for must be clear of to count as gone by. */
const GONE_AHEAD=20;
/** Gap kept behind a road user ahead on the path (metres, front to its middle). */
const FOLLOW=7;
/** The car's front is this far ahead of its middle (metres). */
const HALF_LENGTH=2.15;
/** Background traffic keeps out of a challenge's quiet circles from this far (path metres) before its direction is
 * given until the car is past it. */
const QUIET_BEFORE=150;
/** A challenge's lights are held for the car from this far (path metres) before them. */
const LIGHTS_HOLD=90;
/** A road user standing on a junction this long (seconds) is waiting for the car: the car goes. */
const STANDING_WAITS=4;
/** Stood this long (seconds) held by one background road user, the car waves it on. */
const WAVE_AFTER=8;
/** A background road user stood this long (seconds) blocked by a route's road user turns off. */
const ACTOR_KNOT=8;
/** How far short of a moment on the move (m) a background car standing in its junction ahead of the car turns off. */
const LEAD_CLEAR=60;
/** A question asked on the move is about what lies ahead of the car: nobody of the everyday traffic drives between the two. For one in
 * front the car hangs back, from this far before the question's point (metres) and no slower than this (m/s), until it is this far
 * past what the question is about (metres). One with any of its body this near the middle of the car's way (metres) is on it. */
const FIRST_FROM=150,FIRST_SLOWEST=4.5,FIRST_PAST=2,FIRST_BESIDE=1.6;
/** What a question on the move is about is looked for this far on from its point (metres), and one in front that stands is taken to go on at this (m/s). */
const FIRST_REACH=70,FIRST_GOES=3;
/** One in front that does not get on: the question comes all the same after this long (s). */
const FIRST_WAIT=30;
/** One in front stood this long (s) with the car's own lights green for it waits at those of the lane beside: they change for it. */
const FIRST_STANDS=3;
/** Someone on foot waiting for one in front sets off once it will be through this long (s) before they are at their point. */
const FIRST_SPARE=1;
/** Still on their way as the car passes the question's point: it comes on no slower than this (m/s), and is this far short of its line (metres)
 * as they get to theirs. */
const FIRST_ROLLS=2.2,FIRST_SHORT=2;
/** One kept off someone on foot has its middle this near them (metres; a bus is 11 m long). */
const KEPT_OFF=8;
/** A road user held short of its point while the car stands short of its line slows no harder than this for it (m/s²). */
const EASE=1.2;
/** The car this near its line (metres), waiting for a busy junction: no road user is set going to meet it there yet. */
const START_AT_LINE=8;
/** Stood this long (s) at red lights no challenge is about: they change for the car. */
const RED_WAIT=12;
/** Two stop lines this close together on the car's way are the same lights' (metres). */
const SAME_LIGHTS=12;
/** Past its own lights by this much (metres), a challenge in hand no longer keeps other lights from changing for the car. */
const PAST_OWN_LIGHTS=15;
/** The car stood at its line this long (seconds) for a road user stood still short of its point: that road user is put there. */
const WAIT_GIVE_UP=8;
/** Held by one standing background road user this long (seconds), whatever it waits for, it turns off. */
export const JAM_AFTER=45;
/** That one gone and the car held standing by the next of them this long (seconds): all the traffic round it turns off. */
const JAM_AGAIN=1.5;
/** Driving back to the centre: lights this far ahead (metres) are held green for the car. */
const RETURN_LIGHTS=120;
/** Driving back to the centre: the road this far ahead (metres) is kept clear of traffic. */
const RETURN_AHEAD=40;
/** Driving back to the centre, stood this long (seconds) short of the end: traffic within BACK_CLEAR turns off. */
const BACK_STAND=20;
const BACK_CLEAR=30;
/** A route's road user sets off only with no background car this near the start of its way (metres; further for a
 * longer vehicle, as a bus, its middle a good way from its ends). */
const ACTOR_START_CLEAR=8;
/** A car's half-length (metres), the measure ACTOR_START_CLEAR is for. */
const CAR_HALF=2.3;
/** Driving back to the centre, stood this long (seconds) held by background traffic, one road user after another (a
 * stream of it through a junction the car waits to turn across), the spot round the car is kept clear: the next ones
 * wait for it to go. (Between challenges, the junctions ahead are kept clear already.) */
const STREAM_CLEAR=10;
/** How far round the car that spot reaches (metres). */
const STREAM_RADIUS=24;
/** Stuck with one road user this long (seconds, backing up and all), it turns off as a last resort. */
const RETIRE_AFTER=25;
/** Still held by it this long (seconds), the car backs up this far (metres) to make room. */
const BACK_AFTER=12,BACK_DISTANCE=3.5;
/** Having backed to make room, it is on its way again once this much (metres) further on than it stood. */
const ON_AGAIN=2;
/** On the way back, the junctions within this far ahead (metres) are kept clear. */
const RETURN_CLEAR=90;
/** Skip ahead (the learner's choice, on a long way between challenges): offered with more than SKIP_MIN path metres
 * to go to where the car would be put, SKIP_LEAD before the next challenge comes in hand (or the end of the route). */
const SKIP_MIN=80,SKIP_LEAD=30,SKIP_END=70;
/** Pulling out from the start: the road joined, this far along the way (metres), kept clear this wide (metres) until
 * the car is this far along. */
const START_JOIN=22,START_RADIUS=24,START_CLEAR=45;
/** Said between challenges more than ANNOUNCE_AFTER metres apart, and on the way back at the end. */
export const TO_NEXT='Driving to the next scenario.',BACK_TO_CENTRE='Driving back to the test centre.';
const ANNOUNCE_AFTER=150;
/** Stopped at red lights with no one crossing, they change after this long (seconds). */
const RED_AT_LINE=2.5;
/** Practising one challenge, the car pulls up this far past it (metres). */
const PRACTICE_RUNOUT=30;
/** The test can end with the car pulled up this far short of the route's end (path metres). */
const END_REACH=60;
/** And only after standing there this long (seconds): a bus at a stop, or a queue, is waited for first. */
const END_WAIT=30;
/** A road user paced to meet the car eases down to no less than this share of its speed; and reaches its point this
 * long (seconds) after the car is stopped at the line. */
const PACE_LEAST=.4,PACE_MARGIN=.6;
/** The road user a stage waits for stands this far (metres) short of its point until the car is there. */
const HOLD_SHORT=4;
/** Someone on foot the stage waits for stands this far (metres) short of their point until the car is there. */
const HOLD_ON_FOOT=.8;
/** On the move, how far short of its point (metres) the road user a moment waits for may be when it comes. */
const MARK_NEAR=1;
/** The fastest a road user eased to meet the car still stops within HOLD_SHORT (slowing at 1.5 m/s², with half a metre spare). */
const PACE_HOLDABLE=Math.sqrt(2*1.5*(HOLD_SHORT-.5));
/** A pedestrian may be paced down further: people dawdle (a share of their speed). */
const PACE_LEAST_ON_FOOT=.15;
/** Within this far of the start of their path (metres) someone on foot may stand and wait. */
const KERB_WAIT=1.5;
/** The car's half-width (metres). */
const HALF_WIDTH=.9;
/** Stopped this far short of where the car would touch background traffic ahead (metres, along its way). */
const TRAFFIC_GAP=3.5;
/** And kept at least this far from it sideways (metres, beyond a quarter-metre allowance on the car's width). */
const TRAFFIC_MARGIN=.3;
/** Traffic moving more than this off the car's way (radians), either way, is turning across it (not following it round
 * a bend), and kept ACROSS_ROOM further from. */
const TURNING_ACROSS=.9,ACROSS_ROOM=1.2;
/** Extra room (metres) kept from one coming the other way slowly or standing. */
const ONCOMING_ROOM=.35;
/** Extra room (metres) kept from a cyclist just ahead that is stopping or stopped (for a side road's mouth, say): the
 * car holds back behind it rather than pull level with it. */
const CYCLE_STOPPING_ROOM=1;

type Box={x:number;z:number;heading:number;halfWidth:number;halfLength:number};
type Everyday=ReturnType<NonNullable<RunnerScene['traffic']>>[number];
/** Roughly how far apart two boxes are (metres; 0 or less: they touch), from each one's corners and side middles. */
function boxGap(a:Box,b:Box):number{
  const pts=(c:Box)=>{const fx=Math.sin(c.heading),fz=-Math.cos(c.heading),rx=-fz,rz=fx;
    return [-1,0,1].flatMap(i=>[-1,1].map(j=>({x:c.x+fx*i*c.halfLength+rx*j*c.halfWidth,z:c.z+fz*i*c.halfLength+rz*j*c.halfWidth})))};
  const out=(p:{x:number;z:number},c:Box)=>{const dx=p.x-c.x,dz=p.z-c.z,fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
    return Math.max(Math.abs(dx*fx+dz*fz)-c.halfLength,Math.abs(dx*fz-dz*fx)-c.halfWidth)};
  return Math.min(...pts(a).map(p=>out(p,b)),...pts(b).map(p=>out(p,a)));
}
/** Longest wait at a line for background traffic ahead to clear the junction before the scene stops (seconds). */
const CLEARING=6;

/** A stop at a roundabout's give way line is this far short of where the path comes on to the ring (metres: the car's
 * front half and half a metre), and one placed up to LINE_REACH past there is taken as at the line. */
const LINE_BACK=2.65,LINE_REACH=4;
/** The left signal stays on this far past where the car leaves a roundabout (metres). */
const LEAVE_OFF=8;

const along=(path:readonly Vec2[],p:Vec2)=>{
  let best=Infinity,at=0,s=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l/l)),d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
    if(d<best){best=d;at=s+t*l}
    s+=l;
  }
  return at;
};

export class DecisionRunner{
  readonly assist:SteeringAssist;
  readonly records:StageRecord[]=[];
  private phase:'drive'|'paused'|'submitted'|'finished'='drive';
  private challenge=0;
  private stage='';
  /** The stop the car is held at until the challenge's decision lets it go (path metres, its middle). */
  private released=false;
  private said=-1;
  private started=new Set<string>();
  /** Seconds a road user's start has been blocked by background traffic standing on it. */
  private readonly startBlocked=new Map<string,number>();
  private last:StageRecord|null=null;
  private only:number|null=null;
  private ending=false;
  private readonly at=new Map<object,number>();

  /** The stretch of a roundabout where the left signal to leave it is on (an index into `leaves`), -1 off one. */
  private leaving=-1;

  private readonly leaves:ReadonlyArray<{from:number;to:number}>;

  /** `rings`: the car's way round each roundabout on the path (path metres; plan.ts ringWays). */
  constructor(readonly route:DecisionRoute,readonly path:Vec2[],params:VehicleParams,private readonly scene:RunnerScene,
    rings:ReadonlyArray<{on:number;off:number;left?:number}>=[]){
    this.assist=new SteeringAssist(path,params);
    for(const [p,s] of placeRoutePoints(route,path))this.at.set(p,s);
    this.leaves=rings.flatMap(r=>r.left===undefined?[]:[{from:r.left,to:r.off}]);
    // A stop at a roundabout's give way line: with the car's nose short of the ring's carriageway in whichever lane
    // it comes in by (the line curves: the right-hand lane meets the ring sooner than the left).
    for(const c of route.challenges)for(const place of Object.values(c.place)){
      if(place.pause.kind!=='stop')continue;
      const v=this.s(place.pause.at),ring=rings.find(r=>v>r.on-LINE_BACK&&v<r.on+LINE_REACH);
      if(ring)this.at.set(place.pause.at,ring.on-LINE_BACK);
    }
  }

  /** Path metres of a route point: placed in route order (placeRoutePoints), any other point by its nearest. */
  private s(p:Vec2):number{let v=this.at.get(p);if(v===undefined){v=along(this.path,p);this.at.set(p,v)}return v}

  get state(){return this.phase}
  /** Diagnostics: what last held the car to its speed (a bend, a stop, a road user, traffic, a junction, lights). */
  heldBy='';
  /** Each cyclist's speed at the last step (to tell one slowing). */
  private cycleSpeeds=new Map<string,number>();
  get current():{challenge:ChallengeDef;stage:Stage}|null{
    const c=this.route.challenges[this.challenge];
    const st=c?.stages.find(x=>x.id===this.stage);
    return c&&st?{challenge:c,stage:st}:null;
  }
  /** Practising one challenge (from the results) rather than the whole test. */
  get practice(){return this.only!==null}

  /**
   * Where Skip ahead would put the car (path metres), or null when there is nothing to skip: only on a long way
   * between challenges (none in hand) or back to the end of the route. The drive itself always plays at its own speed.
   */
  get skipTo():number|null{
    if(this.phase!=='drive'||this.backTo!==null||this.only!==null)return null;
    const s=this.carS();
    let to:number;
    if(this.ending)to=this.endS()-SKIP_END;
    else{
      const c=this.route.challenges[this.challenge];
      if(!c||this.released||this.inHand().length)return null;
      // (Before the challenge comes in hand, and before any of its road users is set going.)
      to=Math.min(this.s(c.instructAt)-QUIET_BEFORE,...c.starts.map(st=>this.s(st.at)))-SKIP_LEAD;
    }
    return to-s>SKIP_MIN?to:null;
  }
  /** Where the last Skip ahead put the car (path metres). */
  private skipAt:number|null=null;
  /** The car's place and heading after Skip ahead (null: nothing to skip). */
  skipPose():{x:number;z:number;heading:number}|null{
    const far=this.skipTo;
    if(far===null)return null;
    const to=this.standAtS(far);
    this.skipAt=to;
    return this.poseAt(to);
  }
  /** After the car is put there: nothing held over from where it was. */
  skipped():void{
    if(this.skipAt!==null)this.assist.placedAt(this.skipAt);
    this.skipAt=null;
    this.heldFor=0;this.waved=false;this.stuckTime=0;this.stuckWho='';this.jamTime=0;this.jamWho='';this.jamGone=false;this.backedFrom=null;this.endWait=0;this.backStand=0;this.clearing=0;this.redWait=0;this.greenAt=null;
    this.standing.clear();this.standAt.clear();this.actorStand.clear();
  }

  /** Where the car starts: the route's start, or a little before the challenge practised. */
  startPose(only:number|null=null):{x:number;z:number;heading:number}{
    if(only===null||only===0){const st=this.route.start;return {x:st.x,z:st.z,heading:st.headingDeg*Math.PI/180}}
    return this.poseAt(this.startS(only));
  }
  /** On the way at path metre `s`, facing along it. */
  private poseAt(s:number):{x:number;z:number;heading:number}{
    const p=this.assist.pointAt(s),q=this.assist.pointAt(s+2);
    return {x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
  }
  /** The place nearest `s` to put the car (on first, up to 10 m, past a bollard rather than up to it; then back, up to
   * 30 m) where it touches nothing fixed: put down against a bollard, the car could never move off. */
  private standAtS(s:number):number{
    if(!this.scene.canStand)return s;
    for(let d=0;d<=10;d++)if(this.scene.canStand(this.poseAt(s+d)))return s+d;
    for(let d=1;d<=30&&s-d>=0;d++)if(this.scene.canStand(this.poseAt(s-d)))return s-d;
    return s;
  }
  /** Path metres where practising challenge `only` starts. */
  private startS(only:number):number{return this.standAtS(Math.max(0,this.s(this.route.challenges[only]!.instructAt)-30))}

  /** From the start (the whole test), or practising one challenge, or (staging, for the admins) the whole test from
   * challenge `from` on. The car must already be at `startPose`. */
  begin(only:number|null=null,from=0):void{
    this.only=only;this.challenge=only??from;this.stage=this.route.challenges[this.challenge]!.stages[0]!.id;
    this.phase='drive';this.released=false;this.leaving=-1;this.said=-1;this.clearing=0;this.firstWait=0;this.footHeld=null;this.letGo=null;this.handAt=null;this.backTo=null;this.heldFor=0;this.waved=false;this.stuckTime=0;this.stuckWho='';this.jamTime=0;this.jamWho='';this.jamGone=false;this.backedFrom=null;this.endWait=0;this.backStand=0;this.started.clear();this.actorStand.clear();this.startBlocked.clear();this.records.length=0;this.last=null;this.ending=false;this.redWait=0;this.greenAt=null;
    for(const a of this.route.actors){const x=this.scene.actor(a.id);if(x){x.setTiming(1e9);x.reset()}}
    this.assist.setPath(this.path);
    if(only)this.assist.placedAt(this.startS(only));
    else if(from)this.assist.placedAt(this.startS(from));
    this.showWaiting();
    this.heldKey='-';this.holdLights();
    this.scene.setSignal('off');
    this.scene.freeze(false);
    this.scene.paused(null);
  }

  private carS():number{const c=this.scene.car();return this.assist.progress(c.x,c.z)}

  /** Where the drive ends (path metres): the route's end; practising one challenge, a little past it. */
  private endS():number{
    const full=this.assist.length-12;
    return this.only===null?full:Math.min(full,this.s(this.route.challenges[this.only]!.endAt)+PRACTICE_RUNOUT);
  }

  /** The stop the car is held at for the challenge in hand (its middle, path metres), if any. */
  private stopAt():number|null{
    if(this.ending)return this.endS();
    const c=this.route.challenges[this.challenge];
    if(!c||this.released)return null;
    const from=c.stages.findIndex(x=>x.id===this.stage);
    for(const st of c.stages.slice(Math.max(0,from))){const p=c.place[st.id]!.pause;if(p.kind==='stop')return this.s(p.at)}
    return null;
  }

  /** Pedals and steering for this step (assisted throughout). */
  controls():Controls{
    const car=this.scene.car(),s=this.assist.progress(car.x,car.z);
    // Backing up a few metres to make room (face to face with a road user at a junction): straight back, slowly, and
    // only while the way behind is clear.
    if(this.backTo!==null){
      if(s>this.backTo&&!this.blockedBehind(s)&&this.phase==='drive'){this.heldBy='backing to make room';return {throttle:.25,brake:0,steer:0,reverse:true}}
      this.backTo=null;
    }
    const steer=this.assist.steer({position:{x:car.x,y:0,z:car.z},heading:car.heading,steerAngle:car.steerAngle},car.speed);
    let v=this.phase==='drive'?CRUISE:0;
    // (What holds the car to its speed now: diagnostics.)
    this.heldBy='';
    const lim=(now:number,cap:number,why:string)=>{if(cap<now){this.heldBy=why;return cap}return now};
    // Bends ahead: slow enough to follow each, braking gently to it.
    for(let d=0;d<=50;d+=2){
      const k=Math.abs(this.assist.turnBetween(s+d,s+d+6))/6;
      if(k>1e-3)v=lim(v,Math.sqrt(LATERAL/k+2*BRAKING*d),'bend');
    }
    const stop=this.stopAt();
    if(stop!==null)v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,stop-s-.2)),'stop');
    // (Already stopped there, within the 1.2 m a stop counts from: it stays put for the moment. Held a little short by
    // traffic on a roundabout, it otherwise crept the last half metre once that had gone, just as the road user the
    // moment waits for reached its point, and the moment came late, that road user past it: Brentwood 1, Queen's Road
    // roundabout, pattern 14.)
    if(stop!==null&&!this.ending&&car.speed<.05&&s>=stop-1.2)v=lim(v,0,'stop');
    // Everyday traffic between the car and what the next question on the move is about: hung back for, so that it is through first.
    {
      // (The next scenario's, from the moment the car is told to go on in this one: one comes out of a roundabout just ahead of it.)
      const c=this.ending||this.released&&this.only!==null?undefined:this.route.challenges[this.challenge+(this.released?1:0)],place=c?.place[this.released?c.stages[0]!.id:this.stage];
      if(c&&place?.pause.kind==='moving'){
        const to=this.s(place.pause.at)-s;
        if(to<FIRST_FROM)for(const f of this.inFront(c,place,s))v=lim(v,Math.max(FIRST_SLOWEST,to/f.clear),`behind ${f.id}`);
        // (Someone on foot who waited for it is still on their way: the car is there no sooner than they are.)
        // (Or, where that would be slower than FIRST_SLOWEST, still rolling up to its line as they are. Kept at that speed it stood at the
        // line by then, and was asked whether to stop for the red light once it had: Wolverhampton 1, Knaresborough 1.)
        if(this.footHeld===place){
          const left=this.footLeft(place),slow=stop===null?FIRST_SLOWEST:Math.max(FIRST_ROLLS,Math.min(FIRST_SLOWEST,(stop-FIRST_SHORT-s)/left));
          if(left>0)v=lim(v,Math.max(slow,to/left),'someone on foot');
        }
      }
    }
    // Road users ahead on the way: the route's own (by where they are), and background traffic (by its outline: one
    // alongside, cutting in or turning across is kept clear of too).
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(!x?.started||x.present===false)continue;
      const q=x.pose.position;
      for(let d=HALF_LENGTH;d<=45;d+=1.5){
        const p=this.assist.pointAt(s+d);
        if(Math.hypot(p.x-q.x,p.z-q.z)<2.2){v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,d-FOLLOW)),'road user');break}
      }
    }
    const cycleSpeeds=new Map<string,number>();
    for(const q of this.scene.traffic?.()??[]){
      // (A cyclist, by its size: its speed now, to tell next step whether it is slowing.)
      const cycle=(q.halfWidth??.9)<.5&&(q.halfLength??2.2)<1.3,was=this.cycleSpeeds.get(q.id);
      if(cycle)cycleSpeeds.set(q.id,q.speed);
      if(Math.hypot(q.x-car.x,q.z-car.z)>50)continue;
      // A cyclist just ahead, stopping or stopped: held back behind, not passed close as it pulls up (Chelmsford 1,
      // pattern 14: passing one braking for a side road's mouth, the car stopped beside it a hand's width off).
      const qa=(q.x-car.x)*Math.sin(car.heading)-(q.z-car.z)*Math.cos(car.heading),qs=Math.abs((q.x-car.x)*Math.cos(car.heading)+(q.z-car.z)*Math.sin(car.heading));
      const cycleStopping=cycle&&qa>0&&qa<20&&qs<3&&(q.speed<.3||(q.speed<4&&was!==undefined&&q.speed<was-1e-3));
      // (Where it is, and where it will be in a second.)
      const other={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2};
      const soon={...other,x:q.x+Math.sin(q.heading)*q.speed,z:q.z-Math.cos(q.heading)*q.speed};
      for(let d=0;d<=45;d+=1.5){
        const p=this.assist.pointAt(s+d),r=this.assist.pointAt(s+d+1);
        const me={x:p.x,z:p.z,heading:Math.atan2(r.x-p.x,-(r.z-p.z)),halfWidth:HALF_WIDTH+.25,halfLength:HALF_LENGTH};
        // (Turning across the car's way, as one pulling out of a side road in front of it: its body swings round, off the
        // straight line ahead of it, so it is kept further from.)
        // (Not one coming the other way in its lane.)
        const off=Math.abs(Math.atan2(Math.sin(q.heading-me.heading),Math.cos(q.heading-me.heading))),across=q.speed>.3&&off>TURNING_ACROSS&&off<Math.PI-TURNING_ACROSS;
        // (One coming the other way slowly or standing, waiting for the car on a narrow road: passed with more room, or
        // waited for, as the car eases out round parked cars.)
        const oncoming=off>Math.PI-TURNING_ACROSS&&q.speed<1.5;
        const margin=TRAFFIC_MARGIN+(across?ACROSS_ROOM:0)+(oncoming?ONCOMING_ROOM:0)+(cycleStopping?CYCLE_STOPPING_ROOM:0);
        if(Math.min(boxGap(me,other),boxGap(me,soon))<margin){
          // (Stopped a car's length short of where it would touch; at once, where it already nearly does.)
          v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,d-TRAFFIC_GAP)),`traffic ${q.id}`);
          break;
        }
      }
    }
    this.cycleSpeeds=cycleSpeeds;
    // A mini-roundabout or roundabout on the way (one the car is not already on): given way to traffic on it, or coming
    // on to it, before going on. (One standing on it a while is waiting for the car, so is not waited for.)
    for(const j of this.scene.junctions?.()??[]){
      if(Math.hypot(car.x-j.x,car.z-j.z)<j.radius+2)continue;
      let at=-1;
      for(let d=0;d<=40;d+=1.5){const p=this.assist.pointAt(s+d);if(Math.hypot(p.x-j.x,p.z-j.z)<j.radius+1){at=d;break}}
      if(at<0)continue;
      const busy=(this.scene.traffic?.()??[]).find(q=>{
        const d=Math.hypot(q.x-j.x,q.z-j.z);
        if(d<j.radius+1.5)return (this.standing.get(q.id)??0)<STANDING_WAITS;
        return d<j.radius+12&&q.speed>.5&&(Math.sin(q.heading)*(j.x-q.x)-Math.cos(q.heading)*(j.z-q.z))/d>.5;
      });
      if(busy)v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,at-HALF_LENGTH-1)),`junction busy (${busy.id})`);
    }
    // Traffic lights on the way: stopped for at red (and red and amber), and at amber unless too close to stop.
    // (The way's direction at the line, not the car's now: coming out of a turn, a line just beyond it is stopped for.)
    for(const st of this.scene.signals?.()??[]){
      if(st.state!=='amber')this.amberGo.delete(st.id);
      if(st.state==='green')continue;
      for(let d=0;d<=60;d+=1.5){
        const p=this.assist.pointAt(s+d);
        if(!atLight(p,st))continue;
        const q=this.assist.pointAt(s+d+1);
        if(Math.cos(st.heading-Math.atan2(q.x-p.x,-(q.z-p.z)))<.8)continue;
        // (On a road of several lanes, a challenge's own stop before this line is where the car stands. Stopped a step before it by the
        // light, the car would never be asked about it, and the light, held red until it has been, would never change: Leeds 2, the
        // Selby Road crossing.)
        const own=st.lanes?(this.stopAt()??0)-s:-1,line=d-((p.x-st.lane.x)*Math.sin(st.heading)-(p.z-st.lane.z)*Math.cos(st.heading));
        const room=own+HALF_LENGTH<line?Math.max(own,d-HALF_LENGTH-1):d-HALF_LENGTH-1;
        // (At amber, decided once as it changes: on through if too close to stop then, otherwise stopped for, braking
        // gently; not stopping for it first, then too close to stop later, on into the red.)
        if(st.state==='amber'&&!this.amberGo.has(st.id))this.amberGo.set(st.id,room<car.speed*car.speed/6+1);
        if(!(st.state==='amber'&&this.amberGo.get(st.id)))v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,room)),'lights');
        break;
      }
    }
    const want=(v-car.speed)*2.5;
    if(v<.05&&car.speed<.6)return {throttle:0,brake:1,steer};
    return want>=0?{throttle:Math.min(1,want/2.4+.04),brake:0,steer}:{throttle:0,brake:Math.min(1,Math.max(0,(-want-.35)/7.5)),steer};
  }

  /**
   * The road user a stage waits for, paced so it reaches its point no sooner than the car reaches the line (held up on
   * the way, by traffic ahead, the car would otherwise find it already gone by): eased down to as little as PACE_LEAST
   * of its speed, never stopped. Free again once the moment has come.
   */
  private paceFor(c:ChallengeDef,stage:string,s:number,speed:number):void{
    if(c.passed)return;
    // (A stage with no road user to wait for, as an approach: the next stage's, already on its way.)
    const from=c.stages.findIndex(x=>x.id===stage);
    const place=c.stages.slice(Math.max(0,from)).map(x=>c.place[x.id]).find(q=>q?.when);
    if(!place?.when)return;
    const x=this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when!.actor);
    if(!x?.started||!def||!('pace' in x))return;
    const left=this.actorAt(def.id,place.when.at)-x.travelled,d=Math.max(0,this.s(place.pause.at)-s);
    // (Past its point, or the car already waiting at its line: the moment has come, so the road user comes on at its
    // own speed, released from any hold set while the car was still coming. Paced to the time left, it would ease ever
    // slower towards its point and never reach it; held, it would stand for good.)
    // (As the pause has it (`there`): stopped within 1.2 m of the line. Stopped a little further back, in a queue, it
    // creeps up the last of it first.)
    // (And not while an earlier question of the same stop is still to come, of this challenge or the one before.)
    const now=place===c.place[stage]&&(this.released||c===this.route.challenges[this.challenge]);
    const arrived=now&&place.pause.kind==='stop'&&d<=1.2&&speed<.05;
    // (A car nearly at its point with the learner's not yet there, held up behind traffic: it stands and waits, rather than passing
    // the moment depicted before the car arrives. At a line, until the car has stopped there: braking its last metres to
    // the line, it is not yet there, and a road user let on would be past its point by the time it is.)
    // (Someone on foot stops in a step: held at the point itself, and only for a car stopping at a line. For one on
    // the move they are paced, not held: let go a moment before the car is there, from standing they would not cover
    // the last of it in time, and the moment would come only once the car had reached the line.)
    const hold=def.kind!=='pedestrian'?HOLD_SHORT:place.pause.kind==='stop'?HOLD_ON_FOOT:0;
    // (Everyday traffic between the car and someone on foot not yet off the kerb: they let it go by first, setting off as the last of
    // it will be through by the time they are there. Setting off only then, they were still on their way as the car stood at its line,
    // and it was asked about them there: Wolverhampton 1, Letchworth 1.)
    if(def.kind==='pedestrian'&&place.pause.kind==='moving'&&place===c.place[this.stage]){
      const front=this.inFront(c,place,s);
      if(front.length&&x.travelled<KERB_WAIT){
        this.footHeld=place;
        if(front.some(f=>!f.forThem&&(f.stands||f.clear+FIRST_SPARE>left/def.speed))){x.pace=0;return}
      }
      // (One stands there for them, and the car is past the question's point: they walk on out of its way, so that it can go. A bus whose
      // turn would sweep over them at the kerb and they each waited for the other, and the car stood at its line by the time the
      // question came: Knaresborough 1, York Road.)
      if(d<=0&&front.some(f=>f.forThem)){x.pace=null;return}
    }
    if(left<hold&&(place.pause.kind==='stop'?!arrived:d>3&&left>0)){x.pace=0;return}
    if(left<=0||arrived){x.pace=null;return}
    // When the car is there: on the move, at its speed now; stopping at a line, braking gently (BRAKING) to it.
    const v=Math.max(speed,2),brake=v*v/(2*BRAKING);
    const eta=place.pause.kind==='moving'?d/v:d<=brake?2*d/v:(d-brake)/v+v/BRAKING;
    // (Someone on foot not yet off the kerb waits there while the car is held up well short of the junction: its
    // time to get there is unknown.)
    // (So does a car shown waiting at a junction, edging out.)
    if((def.kind==='pedestrian'?x.travelled<KERB_WAIT:!!def.waits)&&speed<.5&&d>15){x.pace=0;return}
    // (Someone on foot not yet stepped off the kerb waits there, as people do, rather than crossing early.)
    // (A car shown waiting at a junction edges out as slowly as it needs to, as drivers do, rather than early.)
    const least=def.kind==='pedestrian'?(x.travelled<KERB_WAIT?0:PACE_LEAST_ON_FOOT):def.waits?0:PACE_LEAST;
    // (No faster than it can stop from within HOLD_SHORT, should it be held there: a fast road user eased to its
    // least would slide past its point, and the moment would be lost.)
    x.pace=Math.max(Math.min(def.speed*least,PACE_HOLDABLE),Math.min(def.speed,left/(eta+PACE_MARGIN)));
    // (The car stood just short of its line, for traffic already on the roundabout: how long is unknown, so the road user slows to stand
    // where it is held. Timed as if the car were rolling up, it came on at full speed and was past its point: Hendon 2, Grantham Somerby 1.)
    if(hold===HOLD_SHORT&&place.pause.kind==='stop'&&speed<.5){const most=Math.sqrt(2*EASE*Math.max(0,left-hold));x.pace=most<.3?0:Math.min(x.pace,most)}
  }
  /** The question on the move whose someone on foot waited for everyday traffic to be through. */
  private footHeld:StagePlace|null=null;
  /** How long (s) the someone on foot a question waits for still needs to their point. */
  private footLeft(place:StagePlace):number{
    const x=place.when&&this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when?.actor);
    return x&&def?(this.actorAt(def.id,place.when!.at)-x.travelled)/def.speed:0;
  }

  /** At each stop line now at amber: whether the car was too close to stop when it changed (on through). */
  private readonly amberGo=new Map<string,boolean>();
  private heldWho='';
  private actorStuck=0;
  /** Seconds each of the route's road users has stood (started, not held, not at its path's end). */
  private readonly actorStand=new Map<string,number>();
  private jamTime=0;
  private jamWho='';
  private jamGone=false;
  /** Seconds the car has stood held by background traffic (STREAM_CLEAR). */
  private streamTime=0;
  /** Seconds stood on the way back, short of the end (BACK_STAND). */
  private backStand=0;
  private actorStuckWho='';
  private waved=false;
  private stuckWho='';
  private stuckTime=0;
  /** Backing up to here (path metres) to make room, or null. */
  private backTo:number|null=null;
  /** How far along it stood as it last did; null once it is on its way again. */
  private backedFrom:number|null=null;

  /** Anything just behind the car (the way it would back): a road user, background traffic. */
  private blockedBehind(s:number):boolean{
    const others=[...(this.scene.traffic?.()??[]).map(q=>({x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2})),
      ...this.route.actors.flatMap(a=>{const x=this.scene.actor(a.id);return x?.started?[{x:x.pose.position.x,z:x.pose.position.z,heading:0,halfWidth:1.2,halfLength:2.4}]:[]})];
    for(let d=1;d<=4;d+=1){
      const p=this.assist.pointAt(s-d),r=this.assist.pointAt(s-d+1);
      const me={x:p.x,z:p.z,heading:Math.atan2(r.x-p.x,-(r.z-p.z)),halfWidth:HALF_WIDTH+.2,halfLength:HALF_LENGTH};
      if(others.some(o=>boxGap(me,o)<.3))return true;
    }
    return false;
  }
  private heldFor=0;
  /** Seconds each background road user has stood still (one standing on a junction a while is waiting for the car). */
  private readonly standing=new Map<string,number>();
  private readonly standAt=new Map<string,{x:number;z:number}>();

  /** Once a simulation step (after the car and the road users have moved). */
  update():void{
    if(this.phase!=='drive')return;
    // Round a roundabout: past the exit before its own the signal changes to the left, and goes off once the car has
    // left (LEAVE_OFF metres on).
    {
      const s=this.carS(),k=this.leaves.findIndex(l=>s>=l.from&&s<l.to+LEAVE_OFF);
      if(k>=0&&k!==this.leaving)this.scene.setSignal('left');
      else if(k<0&&this.leaving>=0)this.scene.setSignal('off');
      this.leaving=k;
    }
    // (Standing: not 2 m from where it was, creeping to and fro or not.)
    for(const q of this.scene.traffic?.()??[]){
      const at=this.standAt.get(q.id);
      if(!at||Math.hypot(q.x-at.x,q.z-at.z)>2){this.standAt.set(q.id,{x:q.x,z:q.z});this.standing.set(q.id,0)}
      else this.standing.set(q.id,(this.standing.get(q.id)??0)+1/60);
    }
    // Stood a while for one background road user, in the way or on the junction ahead (waiting, it may be, for the
    // car): it is waved on.
    {
      // (Only one waiting in turn for the car: one queuing at red lights, or behind another, is simply waited behind.)
      const held=this.heldBy.match(/^traffic (\S+)$|^junction busy \((\S+)\)$/)?.slice(1).find(Boolean)??'',car0=this.scene.car();
      const by=held&&/learner/.test((this.scene.traffic?.()??[]).find(q=>q.id===held)?.why??'')?held:'';
      this.heldFor=by&&by===this.heldWho&&car0.speed<.1?this.heldFor+1/60:0;this.heldWho=by;
      if(by&&this.heldFor>WAVE_AFTER&&!this.waved){this.scene.waveOn?.(by);this.waved=true}
      // Still face to face a while later (it cannot get by either): the car backs up a little to make room.
      if(by&&this.heldFor>BACK_AFTER){this.scene.waveOn?.(by);this.backTo=this.carS()-BACK_DISTANCE;this.backedFrom=Math.max(this.backedFrom??0,this.carS());this.heldFor=0;this.waved=false}
      if(!by&&car0.speed>1)this.waved=false;
      // (On its way again: not coming up once more after backing to make room, to stand before the same one. Counted from anew
      // each time, the two stood there, it backing and coming up, for good: Norwich Peachman Way 1, Atherton 2.)
      const on=car0.speed>1&&(this.backedFrom===null||this.carS()>this.backedFrom+ON_AGAIN);
      if(on)this.backedFrom=null;
      // Stuck with it longer still (no room behind to back into either): as a last resort it turns off, rather than
      // the test standing still for good.
      if(by){this.stuckTime=by===this.stuckWho?this.stuckTime+1/60:0;this.stuckWho=by}else if(on){this.stuckTime=0;this.stuckWho=''}
      if(by&&this.stuckTime>RETIRE_AFTER){this.scene.retire?.(by);this.stuckTime=0}
      // (One itself waiting for one of the route's own road users, standing (a car waiting at a junction's mouth, for the
      // car): neither goes; it turns off too, as a last resort.)
      const why=(this.scene.traffic?.()??[]).find(q=>q.id===held)?.why??'';
      // (Or waiting itself at a junction the car holds busy, or face to face with or blocked by something: each waiting for
      // the other. Not one at red lights or in a queue: those go in time.)
      const forActor=!by&&!!held&&(this.route.actors.some(a=>why.includes(a.id))||/^(junction busy|crossing |facing |blocked by )/.test(why));
      // (Counted until the car moves on: one creeping to and fro, now and then not waiting as such, still counts.)
      if(forActor&&held!==this.actorStuckWho){this.actorStuckWho=held;this.actorStuck=0}
      else if(this.actorStuckWho&&held===this.actorStuckWho)this.actorStuck+=1/60;
      if(on){this.actorStuck=0;this.actorStuckWho=''}
      if(this.actorStuckWho&&this.actorStuck>RETIRE_AFTER){this.scene.retire?.(this.actorStuckWho);this.actorStuck=0;this.actorStuckWho=''}
      // (Held by background traffic, standing, a long while whatever it waits for (a jam of traffic at a junction ahead):
      // the one holding it turns off as a last resort, rather than the test standing still for good. Counted from when
      // the car stopped, whoever holds it: two in a knot, holding it by turns, otherwise restarted the count, and the car
      // stood on past it: Avonmouth 2, pattern 14.)
      if(held&&car0.speed<.1){this.jamTime+=1/60;this.jamWho=held}else if(on){this.jamTime=0;this.jamWho='';this.jamGone=false}
      // (The next of a stream, or of a knot round the car, in its place already: one at a time, 45 s each, the car stood there
      // for good: Belvedere 2.)
      if(this.jamWho&&this.jamTime>(this.jamGone?JAM_AGAIN:JAM_AFTER)){
        if(this.jamGone)this.clearRound(car0);else this.scene.retire?.(this.jamWho);
        this.jamGone=true;this.jamTime=0;this.jamWho='';
      }
      // (Held standing by traffic, whoever holds it from one moment to the next: counted until the car moves on.)
      this.streamTime=held&&car0.speed<.1?this.streamTime+1/60:on?0:this.streamTime;
    }
    // A background road user stood a while blocked by, face to face with, or waiting to cross one of the route's own
    // (each waiting for the other, as on a narrow road or across a junction): it turns off, so the moment depicted still
    // comes.
    for(const q of this.scene.traffic?.()??[]){
      const m=q.why?.match(/^(?:blocked by|facing|crossing) (\S+)/);
      if(m&&this.route.actors.some(a=>a.id===m[1])&&(this.standing.get(q.id)??0)>ACTOR_KNOT){this.scene.retire?.(q.id);this.standing.set(q.id,0)}
    }
    // And the other way about: one of the route's own stood a while behind a background road user standing just ahead
    // on its way (that one waiting for the car, the car for it): the background one turns off, so the moment comes
    // rather than the test standing for good. (Not one the runner holds short of its point, nor one at its path's end.)
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(!x?.started||x.present===false||x.pace===0||(x.speed??1)>.1||x.travelled>=along(x.path,x.path.at(-1)!)-1){this.actorStand.delete(a.id);continue}
      const t=(this.actorStand.get(a.id)??0)+1/60;this.actorStand.set(a.id,t);
      if(t<ACTOR_KNOT)continue;
      const p=x.pose.position,i=Math.max(1,x.path.findIndex((_,k)=>k>0&&along(x.path,x.path[k]!)>x.travelled)),u=x.path[i]!,v=x.path[i-1]!;
      const dl=Math.hypot(u.x-v.x,u.z-v.z)||1,dx=(u.x-v.x)/dl,dz=(u.z-v.z)/dl;
      const ahead=(this.scene.traffic?.()??[]).filter(q=>q.speed<.5&&Math.hypot(q.x-p.x,q.z-p.z)<12&&(q.x-p.x)*dx+(q.z-p.z)*dz>0);
      for(const q of ahead)this.scene.retire?.(q.id);
      if(ahead.length)this.actorStand.set(a.id,0);
    }
    const car=this.scene.car(),s=this.carS();
    // Paced: the road user the stage in hand waits for, and that of the next challenge's first stage (already on its
    // way while this one finishes).
    for(const a of this.route.actors){const x=this.scene.actor(a.id);if(x&&'pace' in x)x.pace=null}
    if(!this.ending){
      const c=this.route.challenges[this.challenge];
      if(c&&!this.released)this.paceFor(c,this.stage,s,car.speed);
      for(const n of this.inHand())if(this.route.challenges.indexOf(n)>this.challenge)this.paceFor(n,n.stages[0]!.id,s,car.speed);
    }
    this.showWaiting();
    this.holdLights();
    // At the end of the route: pulled up at its end, or stood a moment short of it (behind traffic there).
    if(this.ending){
      // (Stood a while on the way back, short of the end, boxed in by traffic in a big junction: the traffic round the car
      // turns off, rather than the car standing there for good. Nothing is being judged.)
      this.backStand=car.speed<.05&&this.endS()-s>END_REACH?this.backStand+1/60:0;
      if(this.backStand>BACK_STAND){
        this.clearRound(car);
        this.backStand=0;
      }
      this.endWait=car.speed<.05?this.endWait+1/60:0;
      const end=this.endS();
      if(car.speed<.05&&(s>=end-1||s>=end-END_REACH&&this.endWait>END_WAIT))this.finish();
      return;
    }
    const c=this.route.challenges[this.challenge];
    if(!c){this.ending=true;return}
    if(this.said<this.challenge&&s>=this.s(c.instructAt)){this.said=this.challenge;this.scene.say(c.instruction)}
    // Road users set going: the challenge's, and those of the next one in hand (already on their way while this one
    // finishes, where junctions come close together).
    for(const ch of new Set([c,...this.inHand()]))for(const st of ch.starts){
      const key=`${ch.id}/${st.actor}`;
      if(!this.started.has(key)&&s>=this.s(st.at)){
        // (One already set going by another challenge, as a road user that two challenges share, goes on as it is.)
        if([...this.started].some(k=>k.endsWith(`/${st.actor}`))){this.started.add(key);continue}
        // (Not while the junction is busy and the car waits for that, a step short of its line: it came on all the same, and had gone by as
        // the car stood at its line and was asked about it. Grantham 1, the Somerby Hill roundabout: 12 m past.)
        if(ch===c&&this.heldBy.startsWith('junction busy')&&(this.stopAt()??Infinity)-s<START_AT_LINE)continue;
        // (Not on top of background traffic at the start of its way: it sets off once the spot is clear.)
        const from=this.route.actors.find(a=>a.id===st.actor)?.path[0];
        const onStart=from&&!this.route.actors.find(a=>a.id===st.actor)?.waits?(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-from.x,q.z-from.z)<ACTOR_START_CLEAR+Math.max(0,(q.halfLength??CAR_HALF)-CAR_HALF)):[];
        if(onStart.length){
          // (Traffic standing there a while, parked or queued, so it would never set off: that traffic turns off.)
          const t=(this.startBlocked.get(key)??0)+1/60;this.startBlocked.set(key,t);
          if(t<ACTOR_KNOT)continue;
          for(const q of onStart)this.scene.retire?.(q.id);
        }
        this.startBlocked.delete(key);
        this.started.add(key);
        const x=this.scene.actor(st.actor);
        if(x){x.setTiming(st.delay);x.reset();this.startNearer(ch,st.actor,st.delay,s)}
      }
    }
    if(this.released){
      // Past the challenge: the signal goes off, and the next challenge (or the end of the route) is in hand.
      if(s>=this.s(c.endAt)){
        if(c.selfCancel!==false)this.scene.setSignal('off');
        if(this.only!==null||this.challenge+1>=this.route.challenges.length){
          this.ending=true;
          if(this.only===null&&this.endS()-s>ANNOUNCE_AFTER)this.scene.say(BACK_TO_CENTRE);
          return;
        }
        this.challenge++;this.released=false;this.stage=this.route.challenges[this.challenge]!.stages[0]!.id;
        // (A long way to the next one: said so, rather than the drive just carrying on.)
        if(this.s(this.route.challenges[this.challenge]!.instructAt)-s>ANNOUNCE_AFTER)this.scene.say(TO_NEXT);
      }
      return;
    }
    const place=c.place[this.stage]!,pause=place.pause;
    const there=pause.kind==='moving'?s>=this.s(pause.at):car.speed<.05&&s>=this.s(pause.at)-1.2;
    this.atLine=there&&pause.kind==='stop'?this.atLine+1/60:0;
    // Coming to a moment on the move: a background car going the car's way, standing just ahead in the challenge's
    // junction (waiting there, as often for the route's own road user the moment is about, which is timed to meet the
    // car, so it would not go before the moment came): it turns off, so the car comes to the moment on the move and
    // first in line, as depicted. (Brentwood 1, King Edward Road: the car came to it at a crawl behind one.)
    if(pause.kind==='moving'&&!there){
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading),to=this.s(pause.at)-s;
      if(to<LEAD_CLEAR)for(const q of this.scene.traffic?.()??[]){
        const dx=q.x-car.x,dz=q.z-car.z,along=dx*fx+dz*fz;
        if(along>0&&along<to+25&&Math.abs(dx*fz-dz*fx)<3.5&&q.speed<1&&Math.cos(q.heading-car.heading)>.5&&c.quiet.some(z=>Math.hypot(q.x-z.x,q.z-z.z)<z.radius))this.scene.retire?.(q.id);
      }
    }
    if(!there)return;
    // (Everyday traffic still between the car and what it is asked about: asked once that is through, the car coming on slowly, and at the
    // latest at the line it stops at next. A bus on the crossing in front of it, the lights green for that bus, the learner was asked
    // about people crossing at red, and "go on" was marked as dangerous: Cambridge 1, Kings Hedges Road, the owner's drive.)
    if(pause.kind==='moving'&&this.firstWait<FIRST_WAIT&&this.stopAt()!==null&&this.canWait(place)&&this.inFront(c,place,s).length){this.firstWait+=1/60;return}
    this.firstWait=0;
    // (Stopped at red lights: the decision comes once they change.)
    if(pause.kind==='stop'&&this.redNow(c))return;
    if(place.when){
      const x=this.scene.actor(place.when.actor),mark=this.actorAt(place.when.actor,place.when.at);
      // (On the move, within MARK_NEAR of it will do: paced to meet the car, a road user eased to a walk may be a step
      // behind it as the car reaches its point, and the moment would come late, the car already braking for the line.)
      if(x&&!(x.started&&x.travelled>=mark-(pause.kind==='moving'?MARK_NEAR:0))){
        // (The car waits at its line for a road user stood still on its way, whatever holds it: after WAIT_GIVE_UP
        // it is put at its point, so the moment comes as depicted rather than the test standing for good.)
        if(pause.kind==='stop'&&x.started&&x.pace!==0&&(this.actorStand.get(place.when.actor)??0)>WAIT_GIVE_UP&&x.placeAt){
          x.placeAt(mark);this.actorStand.delete(place.when.actor);
        }
        return;
      }
    }
    // Stopped at a line: background traffic ahead in the junction (a car the learner followed in, going on through)
    // is let clear first, for a few seconds at most. (Not where the moment is set by a road user's position, nor as the one the next
    // question here is about comes up: pulled up at the kerb with a car ahead, it was asked once the cyclist it was then to give way to
    // had gone by. Enfield Innova 2, Longcroft Drive; Stafford 2, Mahogany Drive.)
    if(pause.kind==='stop'&&!place.when&&this.clearing<CLEARING&&!this.nextComing(c)&&this.trafficAhead(c)){this.clearing+=1/60;return}
    this.clearing=0;
    if(plainGreen(c,this.stage)){this.released=true;return}
    this.phase='paused';
    // (The lights as the moment shows them: turned green at this very step, they are not left showing red.)
    this.holdLights();
    this.scene.freeze(true);
    const stage=c.stages.find(x=>x.id===this.stage)!;
    this.scene.paused({challenge:c,stage,place,index:this.challenge,of:this.route.challenges.length});
  }

  /** What a question on the move is about, on the car's way (path metres): its lights, the line the car stops at next, or where the road
   * user it waits for comes to that way. Null: nothing ahead (pulling up: one in front is no matter). */
  private about(c:ChallengeDef,place:StagePlace):number|null{
    const k=c.stages.findIndex(x=>c.place[x.id]===place);
    if(c.stages[k]!.safe==='approach')return null;
    const from=this.s(place.pause.at),next=c.stages.slice(k+1).map(x=>c.place[x.id]!.pause).find(p=>p.kind==='stop');
    const who=place.when?this.path.reduce((best,p,i)=>{const d=Math.hypot(p.x-place.when!.at.x,p.z-place.when!.at.z);return d<best.d&&this.s(this.path[i]!)>=from?{d,s:this.s(this.path[i]!)}:best},{d:8,s:-1}).s:-1;
    const list=[...(place.lights&&c.lights?[this.s(c.lights)]:[]),...(next?[this.s(next.at)+HALF_LENGTH]:[]),...(who>=0?[who]:[])].filter(v=>v>=from&&v<from+FIRST_REACH);
    return list.length?Math.max(...list):null;
  }

  /** The everyday traffic on the car's way between it and what a question on the move is about, how long each will take to be past
   * that (seconds), and whether it stands there for the road user the question waits for. */
  private inFront(c:ChallengeDef,place:StagePlace,s:number):Array<{id:string;clear:number;stands:boolean;forThem:boolean}>{
    const to=this.aboutOf(c,place),car=this.scene.car();
    if(to===null)return [];
    const end=to+FIRST_PAST-s,near=(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-car.x,q.z-car.z)<end+(q.halfLength??CAR_HALF));
    if(!near.length||end<=0)return [];
    const way:Array<{x:number;z:number;d:number}>=[];for(let d=HALF_LENGTH+.5;d<=end;d+=1.5){const p=this.assist.pointAt(s+d);way.push({x:p.x,z:p.z,d})}
    return near.flatMap(q=>{
      const half=q.halfLength??CAR_HALF,body=[-1,-.5,0,.5,1].map(k=>({x:q.x+Math.sin(q.heading)*half*k,z:q.z-Math.cos(q.heading)*half*k}));
      const k=way.findIndex(w=>body.some(b=>Math.hypot(b.x-w.x,b.z-w.z)<FIRST_BESIDE));
      if(k<0)return [];
      // (Not one coming the other way: it is not going to be through, and hanging back for it is no help.)
      const on=way[k]!,a=way[Math.max(0,k-1)]!,b=way[Math.min(way.length-1,k+1)]!;
      if(a!==b&&Math.cos(q.heading-Math.atan2(b.x-a.x,-(b.z-a.z)))<-.5)return [];
      return [{id:q.id,clear:(end-on.d)/Math.max(FIRST_GOES,q.speed)+.5,stands:q.speed<FIRST_GOES,forThem:this.standsFor(place,q)}];
    });
  }
  /** Whether one of the everyday traffic cannot go on for the someone on foot a question waits for (its turn would sweep over them), and is
   * not in their way. (One that waits short of their way is waited for: let by first, they were across by the time the question came:
   * Tottenham 1, Wilbury Way.) */
  private standsFor(place:StagePlace,q:Everyday):boolean{
    const x=place.when&&this.scene.actor(place.when.actor);
    if(!x||q.speed>=.5||!q.why?.startsWith('kept off')||Math.hypot(x.pose.position.x-q.x,x.pose.position.z-q.z)>KEPT_OFF)return false;
    const body={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??HALF_WIDTH,halfLength:q.halfLength??CAR_HALF};
    return ![0,1,2,3,4,5].some(d=>{const p=pointAt(x.path,x.travelled+d);return boxGap({x:p.x,z:p.z,heading:0,halfWidth:.3,halfLength:.3},body)<.2});
  }
  private readonly abouts=new Map<StagePlace,number|null>();
  private firstWait=0;
  private aboutOf(c:ChallengeDef,place:StagePlace):number|null{
    if(!this.abouts.has(place))this.abouts.set(place,this.about(c,place));
    return this.abouts.get(place)!;
  }
  /** Whether a question on the move can come a little later: it names nobody, or somebody on foot (who waits at the kerb). */
  private canWait(place:StagePlace):boolean{return !place.when||this.route.actors.find(a=>a.id===place.when!.actor)?.kind==='pedestrian'}

  /** Whether one that a later question asked where the car stands now is about is coming up to its point already. */
  private nextComing(c:ChallengeDef):boolean{
    const here=this.s(c.place[this.stage]!.pause.at),next=this.only===null?this.route.challenges[this.challenge+1]:undefined;
    const later=[...c.stages.slice(c.stages.findIndex(q=>q.id===this.stage)+1).map(q=>c.place[q.id]),...next?.stages.map(q=>next.place[q.id])??[]];
    return later.some(p=>p?.when&&p.pause.kind==='stop'&&Math.abs(this.s(p.pause.at)-here)<1.2&&(this.scene.actor(p.when.actor)?.speed??0)>.5);
  }

  /** Background traffic in the challenge's quiet circles ahead of the car (not queued behind it), that will clear: not
   * one waiting on one of the route's own road users (queued behind one standing where the moment shows it, it goes
   * nowhere until after the moment; waited for, the moment came late, that road user already set going: Brentwood 2,
   * a car queued behind the brown car standing in Mascalls Lane as the Brook Street lights turn green). */
  private trafficAhead(c:ChallengeDef):boolean{
    const car=this.scene.car(),fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
    const forActor=(why:string|undefined)=>{const who=why?.match(/^(?:behind|crossing|blocked by|facing|waiting for) (\S+)/)?.[1];return !!who&&this.route.actors.some(a=>a.id===who)};
    return (this.scene.traffic?.()??[]).some(q=>(q.x-car.x)*fx+(q.z-car.z)*fz>3&&!(q.speed<.3&&forActor(q.why))&&c.quiet.some(z=>Math.hypot(q.x-z.x,q.z-z.z)<z.radius));
  }
  private clearing=0;
  private endWait=0;

  /**
   * A road user set going too far off to reach its moment before the car does (pacing only ever slows it): started
   * further along its way, so it comes about as the car reaches its line rather than the car standing there for it
   * (Bredbury 1 and 2: 12 to 24 s at a line). Still at least START_LEAD of its own travel short of its point.
   */
  private startNearer(c:ChallengeDef,id:string,delay:number,s:number):void{
    const x=this.scene.actor(id),def=this.route.actors.find(a=>a.id===id);
    const place=c.stages.map(st=>c.place[st.id]).find(q=>q?.when?.actor===id);
    if(!x?.startFrom||!def||!place?.when||def.waits)return;
    // (When the car is there, as paceFor has it, braking to a line: at its speed now, at least a crawl; or, a way off
    // (setting off from the test centre), at about its cruising speed.)
    const d=Math.max(0,this.s(place.pause.at)-s),v=Math.max(this.scene.car().speed,d>START_FAR?CRUISE*.8:2),brake=v*v/(2*BRAKING);
    const eta=place.pause.kind==='moving'?d/v:d<=brake?2*d/v:(d-brake)/v+v/BRAKING;
    const mark=this.actorAt(id,place.when.at),lead=Math.max(def.speed*(eta+START_SLACK-delay),Math.min(START_LEAD_M,def.speed*START_LEAD_S));
    // (Not set down by background traffic: started nearer only where its way there is clear, stepping back towards the
    // start of its path until it is. Put down beside one, the two met.)
    const traffic=this.scene.traffic?.()??[];
    for(let at=mark-lead;at>1;at-=10){
      const q=pointAt(x.path,at);
      if(traffic.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>NEARER_CLEAR)){x.startFrom(at);return}
    }
  }

  private actorAt(id:string,p:Vec2):number{
    const key=`${id}@${p.x},${p.z}`;
    let v=this.actorMarks.get(key);
    if(v===undefined){v=along(this.scene.actor(id)?.path??this.route.actors.find(a=>a.id===id)?.path??[],p);this.actorMarks.set(key,v)}
    return v;
  }
  private readonly actorMarks=new Map<string,number>();

  /** Where background traffic keeps out now: the quiet circles of each challenge in hand (from a little before its
   * direction is given until the car is past it). */
  keepClear():ReadonlyArray<{x:number;z:number;radius:number}>{
    if(this.phase==='finished')return [];
    // (And the junctions just ahead of the car: traffic coming to one waits for the car to go through, rather than a
    // stream of it crossing in front of the car standing at the line.)
    if(this.ending)return [...this.nextJunctions(),...this.streamClear(),...this.wayAhead()];
    return [...this.inHand().flatMap(c=>c.quiet),...this.nextJunctions(),...this.wayOut()];
  }

  /** Driving back to the centre, nothing left to decide: the road just ahead, kept clear of traffic coming the other
   * way (met face to face on a narrow street with cars parked along it, there is no room to pass). */
  private wayAhead():ReadonlyArray<{x:number;z:number;radius:number}>{
    const p=this.assist.pointAt(this.carS()+RETURN_AHEAD);
    return [{x:p.x,z:p.z,radius:RETURN_AHEAD}];
  }

  /** The everyday traffic round the car turns off. */
  private clearRound(car:{x:number;z:number}):void{
    for(const q of this.scene.traffic?.()??[])if(Math.hypot(q.x-car.x,q.z-car.z)<BACK_CLEAR)this.scene.retire?.(q.id);
  }
  /** Long held standing by a stream of traffic: the spot round the car, kept clear (STREAM_CLEAR). */
  private streamClear():ReadonlyArray<{x:number;z:number;radius:number}>{
    if(this.streamTime<STREAM_CLEAR)return [];
    const car=this.scene.car();
    return [{x:car.x,z:car.z,radius:STREAM_RADIUS}];
  }

  /** While the car is pulling out from where the drive starts (a test centre's way out): the road it joins, kept clear
   * (traffic waiting there for it stood close enough to touch as it swung out). */
  private wayOut():ReadonlyArray<{x:number;z:number;radius:number}>{
    if(this.only!==null||this.carS()>START_CLEAR)return [];
    const p=this.assist.pointAt(START_JOIN);
    return [{x:p.x,z:p.z,radius:START_RADIUS}];
  }

  /** The junctions just ahead of the car, kept clear of traffic coming to them (it waits short of them for the car to
   * go through: the car is never kept standing at a junction by a stream of it). Worked out once a step. */
  private nextJunctions():ReadonlyArray<{x:number;z:number;radius:number}>{
    const car=this.scene.car();
    if(this.nextAt&&this.nextAt.x===car.x&&this.nextAt.z===car.z)return this.next;
    this.nextAt={x:car.x,z:car.z};
    const s=this.carS(),out:Array<{x:number;z:number;radius:number}>=[];
    for(const j of this.scene.junctions?.()??[])for(let d=0;d<=RETURN_CLEAR;d+=3){
      const p=this.assist.pointAt(s+d);
      if(Math.hypot(p.x-j.x,p.z-j.z)<j.radius+2){out.push({x:j.x,z:j.z,radius:j.radius+10});break}
    }
    return this.next=out;
  }
  private next:ReadonlyArray<{x:number;z:number;radius:number}>=[];
  private nextAt:{x:number;z:number}|null=null;

  /** The challenges in hand: from a little before each direction is given until the car is past it. (Worked out once
   * a step: traffic asks often.) */
  private inHand():ChallengeDef[]{
    const car=this.scene.car();
    if(this.handAt&&this.handAt.x===car.x&&this.handAt.z===car.z)return this.hand;
    const s=this.carS(),list=this.only!==null?[this.route.challenges[this.only]!]:this.route.challenges;
    this.handAt={x:car.x,z:car.z};
    return this.hand=list.filter(c=>s>=this.s(c.instructAt)-QUIET_BEFORE&&s<=this.s(c.quietUntil??c.endAt)+5);
  }
  private hand:ChallengeDef[]=[];
  private handAt:{x:number;z:number}|null=null;

  /** The lights of a challenge in hand held green for the car (or red, in a stage that shows people crossing),
   * released once it is past. */
  private holdLights():void{
    // (From LIGHTS_HOLD before them, not from when the challenge comes in hand: held for longer, the other ways' red
    // kept a car already waiting there, in the junction kept clear, standing in view for the whole approach: Hendon's
    // Aerodrome Road lights, Enfield's Ordnance Road lights. Until then they change as lights do, and it goes.)
    const s=this.carS();
    // (Or from a little before its first pause, where that is further back: Salisbury's Manor Road, 130 m off.)
    const from=(x:ChallengeDef)=>Math.min(this.s(x.lights!)-LIGHTS_HOLD,...Object.values(x.place).map(pl=>this.s(pl.pause.at)-30));
    const c=this.phase==='finished'?null:this.inHand().find(x=>x.lights&&s>=from(x))??null;
    // (Driving back to the centre, nothing left to decide: lights the car comes to are held green for it, rather than it
    // standing through a long cycle at a big junction.)
    // (Stood at red lights that no challenge is about, a while: they change for the car, rather than it standing through
    // a long cycle with nothing to decide (Cardiff's Ty Glas Road lights, 38 s). Held green until it is past them.)
    const car=this.scene.car();
    // (Or past the lights of the challenge in hand, waiting at other lights it runs on to: Avonmouth 2, from the Crowley
    // Way crossing on through the St Andrews roundabout's lights.)
    const pastOwn=!!c&&s>this.s(c.lights!)+PAST_OWN_LIGHTS;
    if((!c||pastOwn)&&!this.ending&&this.phase==='drive'){
      // (Or queued behind traffic waiting there: Salisbury 2, Sheffield 2.)
      const ahead=this.heldBy.match(/^traffic (\S+)$/)?.[1],queued=!!ahead&&/^(lights|behind )/.test((this.scene.traffic?.()??[]).find(q=>q.id===ahead)?.why??'');
      this.redWait=(this.heldBy==='lights'||queued)&&car.speed<.05?this.redWait+1/60:car.speed>1?0:this.redWait;
      if(this.redWait>RED_WAIT&&!this.greenAt)this.greenAt=this.stopAhead(RETURN_LIGHTS);
    }
    // (Until past the second, where two lines of the set are close together: Loughborough 1, King Street, 5 m apart, where it turned
    // red in front of the car. Not one red with the first green, for another way in: that is waited at as any other.)
    const was=this.greenAt;
    if(was&&car.speed>1){
      const ahead=this.stopAhead(RETURN_LIGHTS),far=ahead?Math.hypot(ahead.x-was.x,ahead.z-was.z):Infinity;
      if(far>0&&!(far<=SAME_LIGHTS&&ahead!.state==='green')){this.greenAt=null;this.redWait=0}
    }
    const own=pastOwn&&this.greenAt?null:c;
    const at=own?.lights??(this.ending&&this.phase!=='finished'?this.stopAhead(RETURN_LIGHTS):this.greenAt);
    const redNext=!!own&&c===this.route.challenges[this.challenge]&&!this.released&&this.redNow(c),first=redNext?this.trafficBefore(c.lights!):null;
    // (One before the line that stands although the car's own lights are green for it is in a queue for the lane beside, whose lights
    // these keep red: that lane's go green until it is out of the way. Kettering 2, Windmill Avenue: it stood there for good.)
    if(this.letGo&&this.letGo.who!==first)this.letGo=null;
    if(first&&!this.letGo&&(this.standing.get(first)??0)>FIRST_STANDS){const line=this.lightsOf(first);if(line)this.letGo={who:first,at:line}}
    const red=redNext&&!first,to=this.letGo?.at??at;
    const aspect=red?'red':own?.lightsAll?'all-green':'green',key=to?`${to.x},${to.z},${aspect}`:'';
    if(key===this.heldKey)return;
    this.heldKey=key;
    this.scene.holdLights?.(to,aspect);
  }
  /** One of the everyday traffic let go by the lights of the lane beside the car's, and its stop line. */
  private letGo:{who:string;at:Vec2}|null=null;
  /** The red stop line a background road user stands at, itself or as the last of those behind one another there; null: none. */
  private lightsOf(id:string):Vec2|null{
    const traffic=this.scene.traffic?.()??[];
    let q=traffic.find(o=>o.id===id);
    for(let k=0;k<6&&q;k++){
      const who=q.why?.match(/^behind (\S+)/)?.[1];
      if(!who)break;
      q=traffic.find(o=>o.id===who);
    }
    if(q?.why!=='lights')return null;
    const half=q.halfLength??CAR_HALF,fx=Math.sin(q.heading),fz=-Math.cos(q.heading),nose={x:q.x+fx*half,z:q.z+fz*half};
    let best:{at:Vec2;d:number}|null=null;
    for(const st of this.scene.signals?.()??[]){
      const d=Math.hypot(st.lane.x-nose.x,st.lane.z-nose.z);
      if(st.state==='red'&&d<8&&Math.cos(st.heading-q.heading)>.7&&(!best||d<best.d))best={at:{x:st.lane.x,z:st.lane.z},d};
    }
    return best?.at??null;
  }
  private heldKey='';
  private redWait=0;
  /** Lights changed for the car after a long wait at red (RED_WAIT), held green until it is past them. */
  private greenAt:Vec2|null=null;

  /** The stop line of the next traffic lights on the car's way within `reach` metres (for the car's direction), or null. */
  private stopAhead(reach:number):(Vec2&{state:string})|null{
    const s=this.carS();
    for(let d=0;d<=reach;d+=1.5){
      const p=this.assist.pointAt(s+d),q=this.assist.pointAt(s+d+1);
      for(const st of this.scene.signals?.()??[])
        if(atLight(p,st)&&Math.cos(st.heading-Math.atan2(q.x-p.x,-(q.z-p.z)))>=.8)return {x:st.lane.x,z:st.lane.z,state:st.state};
    }
    return null;
  }

  /**
   * Whether the stage in hand shows its lights red: on the move, throughout; stopped at the line after it, until its
   * road user is clear (people crossing) or, with none, a moment after the car has stopped: then green, and the
   * decision comes.
   */
  private redNow(c:ChallengeDef):boolean{
    const place=c.place[this.stage];
    if(place?.lights!=='red')return false;
    if(place.pause.kind==='moving')return true;
    if(place.when){const x=this.scene.actor(place.when.actor);return !(x?.started&&x.travelled>=this.actorAt(place.when.actor,place.when.at))}
    return this.atLine<RED_AT_LINE;
  }
  /** Seconds the car has stood at the stop of the stage in hand. */
  private atLine=0;

  /** Background traffic on the car's way between it and a stop line (queued there, it would keep the car from the
   * line while the lights are held red): the lights let it through first. */
  private trafficBefore(line:Vec2):string|null{
    const s=this.carS(),end=this.s(line),traffic=this.scene.traffic?.()??[];
    for(let d=HALF_LENGTH+1;s+d<=end+2;d+=1.5){
      const p=this.assist.pointAt(s+d),q=traffic.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<2.5);
      if(q)return q.id;
    }
    return null;
  }

  /** A road user seen waiting (a car at a junction) is there only while its challenge is in hand: from out of the
   * learner's sight, while the junction is kept clear (traffic going by it before then would have to get past it). */
  private showWaiting():void{
    const shown=new Set(this.inHand().flatMap(c=>c.starts.map(st=>st.actor)));
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(x&&a.waits&&'shownWaiting' in x)x.shownWaiting=shown.has(a.id);
    }
  }

  /** The learner's answer for the paused stage (buttons pressed, in order): judged now. */
  submit(sequence:readonly string[]):StageVerdict{
    const c=this.route.challenges[this.challenge]!;
    if(this.phase!=='paused')throw new Error('Not paused for a decision');
    // (The lane and signal committed to before the junction are marked on their own: never a stage's checks.)
    const history=new Map(this.records.filter(r=>r.challengeId===c.id&&r.stageId!==COMMIT_STAGE).map(r=>[r.stageId,r.sequence] as const));
    const verdict=assessStage(c,this.stage,sequence,history,this.gone(c,this.stage));
    const st=c.stages.find(x=>x.id===this.stage),gap=st&&sequence.some(x=>x===st.go||x===st.wait)?this.judged():null;
    this.last={challengeId:c.id,stageId:this.stage,sequence:[...sequence],verdict,...gap?{gap}:{}};
    this.records.push(this.last);
    // The signal shown is the last one chosen (a wrong one stays on: it is what the other road users would see).
    const signal=[...sequence].reverse().map(a=>ACTION_SIGNAL[a]).find(Boolean);
    if(signal)this.scene.setSignal(signal);
    this.phase='submitted';
    return verdict;
  }

  /**
   * Whether the road user a wait is for has already gone by (the moment came late): started, past its point, and its
   * way no longer meets the car's next GONE_AHEAD metres. Going is then safe, as it would be on the road. (Not at
   * lights: a red one is waited at whoever has gone.)
   */
  private gone(c:ChallengeDef,stage:string):boolean{
    const st=c.stages.find(x=>x.id===stage),place=c.place[stage];
    if(st?.safe!=='wait'||!place?.when||place.lights)return false;
    const x=this.scene.actor(place.when.actor);
    if(!x?.started)return false;
    if(x.present===false)return true;
    const s=this.carS();
    return x.travelled>this.actorAt(place.when.actor,place.when.at)&&metresToMeet(samples(this.path,s,s+GONE_AHEAD),x.path,x.travelled)===null;
  }

  /**
   * The road user the decision in hand is about and how long until it reaches the car's way (the nearest in time of
   * the challenge's own, on the move); null between decisions, once the car is let go, or with no one coming.
   */
  judged():JudgedGap|null{
    const c=this.route.challenges[this.challenge];
    if(!c||this.phase==='finished'||this.released||this.ending)return null;
    const car=this.scene.car();
    if(this.phase==='drive'&&car.speed>.5)return null;
    const s=this.carS(),ahead=samples(this.path,s,s+GAP_AHEAD);
    let best:JudgedGap|null=null;
    for(const st of c.starts){
      const def=this.route.actors.find(a=>a.id===st.actor),a=this.scene.actor(st.actor);
      if(!def||!a||def.yields||!a.started||a.present===false)continue;
      const m=metresToMeet(ahead,a.path,a.travelled);
      // (Already at the car's way: in it, not coming to it.)
      if(m===null||m<1)continue;
      const seconds=gapSeconds(m,Math.max(a.speed??0,def.speed*.5));
      if(Number.isFinite(seconds)&&seconds<=GAP_SHOWN&&(!best||seconds<best.seconds))best={id:def.id,name:def.name,seconds};
    }
    return best;
  }

  /** The lane and signal chosen before this challenge's junction: marked and kept with its decisions. */
  commit(commit:Commit,answer:CommitAnswer):CommitVerdict{
    const c=this.route.challenges[this.challenge]!;
    const verdict=judgeCommit(commit,answer);
    this.records.push({challengeId:c.id,stageId:COMMIT_STAGE,sequence:commitSequence(answer),explain:commitReason(commit),
      verdict:{decision:'none',intervened:false,next:this.stage,faults:verdict.faults.map(f=>({...f,challengeId:c.id,stageId:COMMIT_STAGE,ruleId:`commit-${f.heading}`,at:null}))}});
    return verdict;
  }

  /** The gap kept with the decision just marked. */
  get lastGap():JudgedGap|null{return this.last?.gap??null}

  /** Plays on from the last decision. */
  continue():void{
    if(this.phase!=='submitted'||!this.last)return;
    const {verdict}=this.last;
    if(verdict.next==='done')this.released=true;
    else this.stage=verdict.next;
    this.phase='drive';
    this.scene.paused(null);
    this.scene.freeze(false);
  }

  private finish():void{
    this.phase='finished';
    this.holdLights();
    const driven=this.only!==null?[this.route.challenges[this.only]!]:this.route.challenges.slice();
    const result=summarise(driven.map(c=>c.id),this.records.map(r=>({challengeId:r.challengeId,verdict:r.verdict})));
    this.scene.freeze(true);
    this.scene.finished({...result,route:this.route,driven,records:[...this.records],practice:this.only!==null});
  }
}
