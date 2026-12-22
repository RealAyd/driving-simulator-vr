import type {Vec2} from '../contracts';
import type {Controls,VehicleParams} from '../vehicle/kinematics';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {assessStage,summarise,type DecisionResult,type Stage,type StageVerdict} from './assess';
import {ACTION_SIGNAL} from './actions';
import {placeRoutePoints} from './routePoints';
import {PACE_BRAKE} from '../actors/passingVehicle';
import {pointAt} from './passing';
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
  /** How hard it may brake down to its pace (m/s²). */
  paceBrake?:number;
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
  signals?():ReadonlyArray<{id:string;lane:{x:number;z:number};heading:number;state:string}>;
  /** Holds the lights at a stop line (near `at`) green for the car (or red: people crossing), or releases the hold
   * (null). */
  holdLights?(at:Vec2|null,aspect?:'green'|'red'|'all-green'):void;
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
/** Stood this long (s) at red lights no challenge is about: they change for the car. */
const RED_WAIT=12;
/** Past its own lights by this much (metres), a challenge in hand no longer keeps other lights from changing for the car. */
const PAST_OWN_LIGHTS=15;
/** The car stood at its line this long (seconds) for a road user stood still short of its point: that road user is put there. */
const WAIT_GIVE_UP=8;
/** With at least this much room from background traffic (metres). */
const PLACE_CLEAR=1;
/** Held by one standing background road user this long (seconds), whatever it waits for, it turns off. */
export const JAM_AFTER=45;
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
/** And after this long (seconds), once the car has stood RETIRE_AFTER already. */
const RETIRE_NEXT=6;
/** Got this much further on (path metres) than where it was held, the car has moved on. */
const MOVED_ON=4;
/** Still held by it this long (seconds), the car backs up this far (metres) to make room. */
const BACK_AFTER=12,BACK_DISTANCE=3.5;
/** The car's body as it will really go: kept this far from traffic (metres), looked at this far ahead in steps of this many
 * metres, and stopped this far short. */
const BODY_BY=.32,BODY_AHEAD=2.5,BODY_STEP=.25,BODY_STOP=.5;
/** Braked for this hard (a share of full braking) once its body is about to touch. */
const BODY_BRAKE=.6;
/** Backing, the car's body comes no nearer than this to traffic beside it (metres: with the room it takes to stop, a hand's
 * breadth at a walking pace, and the other moving up as it does; at 0.4 it was 0.24 m off when stopped). */
const BACK_CLEARANCE=.7;
/** On the way back, the junctions within this far ahead (metres) are kept clear. */
const RETURN_CLEAR=90;
/** The car's planned way given to background traffic (plannedWay): this far ahead (metres: as far as a car
 * going its way ahead of it is let on through a junction kept clear), in steps of this many metres. */
const WAY_AHEAD=150,WAY_STEP=3;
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
/** The hardest a road user brakes to its pace (m/s²): firmly, as drivers do for a junction. */
const PACE_BRAKE_MOST=3;
/** Someone on foot the stage waits for stands this far (metres) short of their point until the car is there. */
const HOLD_ON_FOOT=.8;
/** Coming up behind the car, held up on its path: looked for this far back, kept this far short of it (metres). */
const BEHIND_REACH=30,KEEP_BEHIND=2.5;
/** Half a cycle's length (metres). */
const CYCLE_HALF=.9;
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
  constructor(readonly route:DecisionRoute,readonly path:Vec2[],private readonly params:VehicleParams,private readonly scene:RunnerScene,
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
    const to=this.skipTo;
    if(to===null)return null;
    const p=this.assist.pointAt(to),q=this.assist.pointAt(to+2);
    this.skipAt=to;
    return {x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
  }
  /** After the car is put there: nothing held over from where it was. */
  skipped():void{
    if(this.skipAt!==null)this.assist.placedAt(this.skipAt);
    this.skipAt=null;
    this.heldFor=0;this.waved=false;this.stuckFor.clear();this.heldAt=null;this.jamTime=0;this.jamWho='';this.endWait=0;this.backStand=0;this.clearing=0;this.redWait=0;this.greenAt=null;
    this.standing.clear();this.standAt.clear();this.actorStand.clear();
  }

  /** Where the car starts: the route's start, or a little before the challenge practised. */
  startPose(only:number|null=null):{x:number;z:number;heading:number}{
    if(only===null||only===0){const st=this.route.start;return {x:st.x,z:st.z,heading:st.headingDeg*Math.PI/180}}
    const s=this.startS(only),p=this.assist.pointAt(s),q=this.assist.pointAt(s+2);
    return {x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,-(q.z-p.z))};
  }
  /** Path metres where practising challenge `only` starts. */
  private startS(only:number):number{return Math.max(0,this.s(this.route.challenges[only]!.instructAt)-30)}

  /** From the start (the whole test), or practising one challenge, or (staging, for the admins) the whole test from
   * challenge `from` on. The car must already be at `startPose`. */
  begin(only:number|null=null,from=0):void{
    this.only=only;this.challenge=only??from;this.stage=this.route.challenges[this.challenge]!.stages[0]!.id;
    this.phase='drive';this.released=false;this.leaving=-1;this.said=-1;this.clearing=0;this.handAt=null;this.backTo=null;this.heldFor=0;this.waved=false;this.stuckFor.clear();this.heldAt=null;this.jamTime=0;this.jamWho='';this.endWait=0;this.backStand=0;this.started.clear();this.actorStand.clear();this.startBlocked.clear();this.records.length=0;this.last=null;this.ending=false;this.redWait=0;this.greenAt=null;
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
      if(s>this.backTo&&!this.blockedBehind(s)&&!this.closesBacking(car)&&this.phase==='drive'){this.heldBy='backing to make room';return {throttle:.25,brake:0,steer:0,reverse:true}}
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
    this.holders.length=0;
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
          if(d<=TRAFFIC_GAP)this.holders.push(q.id);
          break;
        }
      }
    }
    this.cycleSpeeds=cycleSpeeds;
    let aboutToTouch=false;
    // And its body as it will really go, turning as its wheels stand now: mid-turn it strays a little off its planned line,
    // and its front corner swung past a car standing at a line 0.15 m off (Norris Green 1; Hendon 2, Caversham Road).
    {
      const touch=this.bodyMeets(car);
      aboutToTouch=!!touch&&touch.at<=BODY_STOP;
      if(touch){v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,touch.at-BODY_STOP)),`traffic ${touch.id}`);if(touch.at<=BODY_STOP&&!this.holders.includes(touch.id))this.holders.push(touch.id)}
    }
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
        if(Math.hypot(p.x-st.lane.x,p.z-st.lane.z)>2.5)continue;
        const q=this.assist.pointAt(s+d+1);
        if(Math.cos(st.heading-Math.atan2(q.x-p.x,-(q.z-p.z)))<.8)continue;
        const room=d-HALF_LENGTH-1;
        // (At amber, decided once as it changes: on through if too close to stop then, otherwise stopped for, braking
        // gently; not stopping for it first, then too close to stop later, on into the red.)
        if(st.state==='amber'&&!this.amberGo.has(st.id))this.amberGo.set(st.id,room<car.speed*car.speed/6+1);
        if(!(st.state==='amber'&&this.amberGo.get(st.id)))v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,room)),'lights');
        break;
      }
    }
    const want=(v-car.speed)*2.5;
    if(v<.05&&car.speed<.6)return {throttle:0,brake:1,steer};
    // (About to touch: braked for firmly. Eased off as for a line, it ran on from 1.8 m/s to 0.11 m from a car coming
    // round to it: Leeds, Coldcotes Circus.)
    if(aboutToTouch)return {throttle:0,brake:BODY_BRAKE,steer};
    return want>=0?{throttle:Math.min(1,want/2.4+.04),brake:0,steer}:{throttle:0,brake:Math.min(1,Math.max(0,(-want-.35)/7.5)),steer};
  }

  /**
   * The road user a stage waits for, paced so it reaches its point no sooner than the car reaches the line (held up on
   * the way, by traffic ahead, the car would otherwise find it already gone by): eased down to as little as PACE_LEAST
   * of its speed, never stopped. Free again once the moment has come.
   */
  private paceFor(c:ChallengeDef,stage:string,s:number,speed:number,later=false):void{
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
    // (Not for a later challenge at the same stop (`later`: moving off from where the car pulled up) while the one
    // before it is still in hand: its road user waits short of its point until its own challenge is. Let go as the car
    // stopped, it was past its point when the pull-up's own pause, waiting for traffic the car had followed in to
    // clear, was over: Tolworth 1, Raeburn Avenue, the cyclist, with Skip ahead.)
    const arrived=!later&&place.pause.kind==='stop'&&d<=1.2&&speed<.05;
    // (A car nearly at its point with the learner's not yet there, held up behind traffic: it stands and waits, rather than passing
    // the moment depicted before the car arrives. At a line, until the car has stopped there: braking its last metres to
    // the line, it is not yet there, and a road user let on would be past its point by the time it is.)
    // (Someone on foot stops in a step: held at the point itself, and only for a car stopping at a line. For one on
    // the move they are paced, not held: let go a moment before the car is there, from standing they would not cover
    // the last of it in time, and the moment would come only once the car had reached the line.)
    // (Someone on foot, for a moment on the move, only while traffic holds the car up: with no such hold they walked on across
    // the road and away as the car crept up behind traffic, 26 m off: Stafford 2, the Pans Road lights.)
    const byTraffic=/^(traffic |junction busy)/.test(this.heldBy);
    const hold=def.kind!=='pedestrian'?HOLD_SHORT:place.pause.kind==='stop'||byTraffic?HOLD_ON_FOOT:0;
    // (Nor, already as good as there, while the car, almost at its point on the move, is held by traffic: let go as the car
    // set off, it was 13 m past its point when the car, stopped again a metre short, came to it: Salisbury 1, Bishopdown
    // Road.)
    const heldShort=left<=MARK_NEAR&&/^traffic /.test(this.heldBy);
    // (Eased down gently, but harder where that would take it past its point: the car held up only as it came to its line, one
    // at 10 m/s, 30 m off, slid 2.5 m past it: Grantham Somerby 1, the Somerby roundabout.)
    const going=x.speed??0;
    x.paceBrake=Math.min(PACE_BRAKE_MOST,Math.max(PACE_BRAKE,going*going/(2*Math.max(.5,left-.5))));
    if(left<hold&&(place.pause.kind==='stop'?!arrived:(d>3||heldShort)&&left>0)){x.pace=0;return}
    if(left<=0||arrived){x.pace=null;return}
    // (And with no time of arrival to pace it by, it comes up no faster than it can stop short of its point, slowing at
    // 1.5 m/s²: the car already at the line of a later challenge; or standing short of its line or point, held by
    // traffic (waiting to go on to a roundabout, say). Paced there as if the car were about to arrive, it came on at
    // its full speed and slid 8 m past its point before it could be held: Hendon 2, the Grahame Park Way roundabout.)
    // (And, coming to a line, as soon as it is held so, not once it has stopped: timed for the car's arrival, it came on at
    // 8 m/s as the car, let no further by a car on the roundabout, stopped 1.3 m short: Aberdeen South 2, Wellington Road.)
    const heldUp=/^(traffic |junction busy)/.test(this.heldBy);
    if(def.kind!=='pedestrian'&&(later?speed<.5&&place.pause.kind==='stop'&&d<=1.2:heldUp&&(speed<.5||place.pause.kind==='stop'))){
      x.pace=Math.min(def.speed,Math.sqrt(2*1.5*Math.max(0,left-.5)));return;
    }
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
  }

  /** At each stop line now at amber: whether the car was too close to stop when it changed (on through). */
  private readonly amberGo=new Map<string,boolean>();
  private heldWho='';
  /** Every background road user the car stands for now (not only the first of them, heldBy). */
  private readonly holders:string[]=[];
  /** Where the car was (path metres) when it was first held standing by traffic, until it has moved on from there. */
  private heldAt:number|null=null;
  /** Seconds each of them has stood in the car's way waiting for it, since the car last moved on. */
  private readonly stuckFor=new Map<string,number>();
  private actorStuck=0;
  /** Seconds each of the route's road users has stood (started, not held, not at its path's end). */
  private readonly actorStand=new Map<string,number>();
  private jamTime=0;
  private jamWho='';
  /** Seconds the car has stood held by background traffic (STREAM_CLEAR). */
  private streamTime=0;
  /** Seconds stood on the way back, short of the end (BACK_STAND). */
  private backStand=0;
  private actorStuckWho='';
  private waved=false;
  /** Backing up to here (path metres) to make room, or null. */
  private backTo:number|null=null;

  /** The first traffic the car's body, driven on as its front wheels stand now, comes within BODY_BY of (and nearer than it is
   * now), and how far on that is (metres, up to BODY_AHEAD), or null. */
  private bodyMeets(car:{x:number;z:number;heading:number;steerAngle:number}):{id:string;at:number}|null{
    const near=(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-car.x,q.z-car.z)<BODY_AHEAD+HALF_LENGTH+(q.halfLength??2.2)+1)
      .map(q=>({id:q.id,box:{x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2}}));
    if(!near.length)return null;
    const at={x:car.x,z:car.z,heading:car.heading,halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH},now=near.map(o=>boxGap(at,o.box));
    for(let d=BODY_STEP;d<=BODY_AHEAD;d+=BODY_STEP){
      at.heading+=BODY_STEP/this.params.wheelbase*Math.tan(car.steerAngle);
      at.x+=Math.sin(at.heading)*BODY_STEP;at.z-=Math.cos(at.heading)*BODY_STEP;
      const k=near.findIndex((o,i)=>{const g=boxGap(at,o.box);return g<BODY_BY&&g<now[i]!-.02});
      if(k>=0)return {id:near[k]!.id,at:d};
    }
    return null;
  }

  /** Whether backing a little further, straight back as it stands, would bring the car's body nearer to traffic beside it than
   * BACK_CLEARANCE: backed at an angle towards the one it was making room for, it came within 0.24 m (Avonmouth 2). */
  private closesBacking(car:{x:number;z:number;heading:number}):boolean{
    const at=(back:number)=>({x:car.x-Math.sin(car.heading)*back,z:car.z+Math.cos(car.heading)*back,heading:car.heading,halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH});
    return (this.scene.traffic?.()??[]).some(q=>{
      const o={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2},then=boxGap(at(.5),o);
      return then<BACK_CLEARANCE&&then<boxGap(at(0),o)-1e-3;
    });
  }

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
      // (Whichever of those it stands for is waiting for the car, not only the first of them: with others going by in front
      // of it by turns, the count started again with each, and the car stood 90 s out in the mouth of a side road, nose
      // to nose with one turning in to it: Durham 2, St John's Road, pattern 14.)
      const why0=new Map((this.scene.traffic?.()??[]).map(q=>[q.id,q.why??'']));
      const waiting=[...new Set([this.heldWho,held,...this.holders])].filter(id=>id&&(id===held||this.holders.includes(id))&&/learner/.test(why0.get(id)??''));
      const by=held?waiting[0]??'':'';
      this.heldFor=by&&by===this.heldWho&&car0.speed<.1?this.heldFor+1/60:0;this.heldWho=by;
      if(by&&this.heldFor>WAVE_AFTER&&!this.waved){this.scene.waveOn?.(by);this.waved=true}
      // Still face to face a while later (it cannot get by either): the car backs up a little to make room.
      if(by&&this.heldFor>BACK_AFTER){this.scene.waveOn?.(by);this.backTo=this.carS()-BACK_DISTANCE;this.heldFor=0;this.waved=false}
      if(!by&&car0.speed>1)this.waved=false;
      // Stuck with it longer still (no room behind to back into either): as a last resort it turns off, rather than
      // the test standing still for good.
      if(held)for(const id of waiting)this.stuckFor.set(id,(this.stuckFor.get(id)??0)+1/60);
      // (Counted until the car has got further on than it had when it was first held, not whenever it moves: backing to make
      // room and coming on again to the same spot, it started each count again and stood nose to nose with one car for
      // good, 20 s at a time: Rotherham 1, pattern 14.)
      const s0=this.carS();
      if(held&&car0.speed<.1&&this.heldAt===null)this.heldAt=s0;
      const movedOn=this.heldAt!==null?s0>this.heldAt+MOVED_ON:car0.speed>1;
      if(movedOn){this.stuckFor.clear();this.heldAt=null}
      // (Stood that long in all, the next one stuck with it goes sooner: one after another, each counted from nothing, kept
      // it standing on and on.)
      const after=this.jamTime>RETIRE_AFTER?RETIRE_NEXT:RETIRE_AFTER;
      const stuck=waiting.find(id=>(this.stuckFor.get(id)??0)>after);
      if(held&&stuck){this.scene.retire?.(stuck);this.stuckFor.delete(stuck)}
      // (One itself waiting for one of the route's own road users, standing (a car waiting at a junction's mouth, for the
      // car): neither goes; it turns off too, as a last resort.)
      const why=(this.scene.traffic?.()??[]).find(q=>q.id===held)?.why??'';
      // (Or waiting itself at a junction the car holds busy, or face to face with or blocked by something: each waiting for
      // the other. Not one at red lights or in a queue: those go in time.)
      const forActor=!by&&!!held&&(this.route.actors.some(a=>why.includes(a.id))||/^(junction busy|turning right|crossing |facing |blocked by )/.test(why));
      // (Counted until the car moves on: one creeping to and fro, now and then not waiting as such, still counts.)
      if(forActor&&held!==this.actorStuckWho){this.actorStuckWho=held;this.actorStuck=0}
      else if(this.actorStuckWho&&held===this.actorStuckWho)this.actorStuck+=1/60;
      if(movedOn){this.actorStuck=0;this.actorStuckWho=''}
      if(this.actorStuckWho&&this.actorStuck>RETIRE_AFTER){this.scene.retire?.(this.actorStuckWho);this.actorStuck=0;this.actorStuckWho=''}
      // (Held by background traffic, standing, a long while whatever it waits for (a jam of traffic at a junction ahead):
      // the one holding it turns off as a last resort, rather than the test standing still for good. Counted from when
      // the car stopped, whoever holds it: two in a knot, holding it by turns, otherwise restarted the count, and the car
      // stood on past it: Avonmouth 2, pattern 14.)
      if(held&&car0.speed<.1){this.jamTime+=1/60;this.jamWho=held}else if(movedOn){this.jamTime=0;this.jamWho=''}
      if(this.jamWho&&this.jamTime>JAM_AFTER){this.scene.retire?.(this.jamWho);this.jamTime=0;this.jamWho=''}
      // (Held standing by traffic, whoever holds it from one moment to the next: counted until the car moves on.)
      this.streamTime=held&&car0.speed<.1?this.streamTime+1/60:car0.speed>1?0:this.streamTime;
    }
    // A background road user stood a while blocked by, face to face with, or waiting to cross one of the route's own
    // (each waiting for the other, as on a narrow road or across a junction): it turns off, so the moment depicted still
    // comes. (Or kept off its body: stood so 20 s in the mini-roundabout, in the picture as the moment came: Salisbury 1,
    // Bishopdown Road.)
    for(const q of this.scene.traffic?.()??[]){
      const m=q.why?.match(/^(?:blocked by|facing|crossing|kept off) (\S+)/);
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
      // (A bus by its end, not its middle: 12.1 m off, its back end stood in the way for good: Grantham Somerby 4.)
      const ahead=(this.scene.traffic?.()??[]).filter(q=>q.speed<.5&&Math.hypot(q.x-p.x,q.z-p.z)<12+Math.max(0,(q.halfLength??2.2)-2.2)&&(q.x-p.x)*dx+(q.z-p.z)*dz>0);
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
      for(const n of this.inHand())if(this.route.challenges.indexOf(n)>this.challenge)this.paceFor(n,n.stages[0]!.id,s,car.speed,true);
    }
    this.keepBehind(car);
    this.showWaiting();
    this.holdLights();
    // At the end of the route: pulled up at its end, or stood a moment short of it (behind traffic there).
    if(this.ending){
      // (Stood a while on the way back, short of the end, boxed in by traffic in a big junction: the traffic round the car
      // turns off, rather than the car standing there for good. Nothing is being judged.)
      this.backStand=car.speed<.05&&this.endS()-s>END_REACH?this.backStand+1/60:0;
      if(this.backStand>BACK_STAND){
        for(const q of this.scene.traffic?.()??[])if(Math.hypot(q.x-car.x,q.z-car.z)<BACK_CLEAR)this.scene.retire?.(q.id);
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
    // (Stopped at red lights: the decision comes once they change.)
    if(pause.kind==='stop'&&this.redNow(c))return;
    if(place.when){
      const x=this.scene.actor(place.when.actor),mark=this.actorAt(place.when.actor,place.when.at);
      // (On the move, within MARK_NEAR of it will do: paced to meet the car, a road user eased to a walk may be a step
      // behind it as the car reaches its point, and the moment would come late, the car already braking for the line.)
      if(x&&!(x.started&&x.travelled>=mark-(pause.kind==='moving'?MARK_NEAR:0))){
        // (The car waits at its line for a road user stood still on its way, whatever holds it: after WAIT_GIVE_UP
        // it is put at its point, so the moment comes as depicted rather than the test standing for good.)
        if(pause.kind==='stop'&&x.started&&x.pace!==0&&(this.actorStand.get(place.when.actor)??0)>WAIT_GIVE_UP&&x.placeAt&&this.clearAt(x.path,mark)){
          x.placeAt(mark);this.actorStand.delete(place.when.actor);
        }
        return;
      }
    }
    // Stopped at a line: background traffic ahead in the junction (a car the learner followed in, going on through)
    // is let clear first, for a few seconds at most. (Not where the moment is set by a road user's position.)
    if(pause.kind==='stop'&&!place.when&&this.clearing<CLEARING&&this.trafficAhead(c)){this.clearing+=1/60;return}
    this.clearing=0;
    this.phase='paused';
    // (The lights as the moment shows them: turned green at this very step, they are not left showing red.)
    this.holdLights();
    this.scene.freeze(true);
    const stage=c.stages.find(x=>x.id===this.stage)!;
    this.scene.paused({challenge:c,stage,place,index:this.challenge,of:this.route.challenges.length});
  }

  /**
   * A road user on wheels coming up behind the car, its path running through where the car is, keeps behind it: it slows
   * to the car's speed, or stops, KEEP_BEHIND short of it. (It keeps to its path and would otherwise ride into the car
   * where traffic holds that up short of the moment: Paisley 1, the cyclist on Hillhead Drive.) Where its path goes
   * out round the car, it goes by.
   */
  private keepBehind(car:{x:number;z:number;heading:number;speed:number}):void{
    // (Not the one the car, stood at its own stop, waits for: each would wait for the other, and the test never end:
    // Garretts Green 2, the pull-up on Cockshut Hill.)
    const c=this.route.challenges[this.challenge],place=!this.ending&&!this.released?c?.place[this.stage]:undefined;
    const awaited=place?.pause.kind==='stop'&&car.speed<.05&&Math.abs(this.s(place.pause.at)-this.carS())<=1.2?place.when?.actor:undefined;
    const box={x:car.x,z:car.z,heading:car.heading,halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH};
    for(const a of this.route.actors){
      if(a.id===awaited)continue;
      const x=this.scene.actor(a.id);
      if(a.kind==='pedestrian'||!x?.started||x.present===false||!('pace' in x))continue;
      const p=x.pose.position,cycle=a.kind==='cyclist',half=cycle?CYCLE_HALF:CAR_HALF;
      if(Math.hypot(p.x-car.x,p.z-car.z)>BEHIND_REACH||(p.x-car.x)*Math.sin(car.heading)-(p.z-car.z)*Math.cos(car.heading)>0)continue;
      for(let d=0;d<=BEHIND_REACH;d+=.5){
        const q=pointAt(x.path,x.travelled+half+d),b=pointAt(x.path,x.travelled+half+d-.5),l=Math.hypot(q.x-b.x,q.z-b.z);
        if(l===0)break;
        const heading=Math.atan2(q.x-b.x,-(q.z-b.z));
        if(boxGap({x:q.x,z:q.z,heading,halfWidth:cycle?.35:HALF_WIDTH,halfLength:.1},box)>.25)continue;
        if(Math.cos(heading-car.heading)>.5)x.pace=Math.min(x.pace??Infinity,Math.max(0,car.speed)+Math.sqrt(2*1.5*Math.max(0,d-KEEP_BEHIND)));
        break;
      }
    }
  }

  /** Whether a road user put down at `at` (metres along its path) has no background traffic there: put down on one just
   * moving off in front of it, the two drove on as one (Stafford 2, the Broad Eye roundabout). It waits until that has
   * gone (or, standing there, has turned off). */
  private clearAt(path:readonly Vec2[],at:number):boolean{
    const p=pointAt(path,at),b=pointAt(path,Math.max(0,at-1)),me={x:p.x,z:p.z,heading:Math.atan2(p.x-b.x,-(p.z-b.z)),halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH};
    return (this.scene.traffic?.()??[]).every(q=>boxGap(me,{x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2})>PLACE_CLEAR);
  }

  /** Background traffic in the challenge's quiet circles ahead of the car (not queued behind it), that will clear: not
   * one waiting on one of the route's own road users (queued behind one standing where the moment shows it, it goes
   * nowhere until after the moment; waited for, the moment came late, that road user already set going: Brentwood 2,
   * a car queued behind the brown car standing in Mascalls Lane as the Brook Street lights turn green). */
  private trafficAhead(c:ChallengeDef):boolean{
    const car=this.scene.car(),fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
    const forActor=(why:string|undefined)=>{const who=why?.match(/^(?:behind|crossing|blocked by|facing|waiting for|kept off) (\S+)/)?.[1];return !!who&&this.route.actors.some(a=>a.id===who)};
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
  keepClear():ReadonlyArray<{x:number;z:number;radius:number;junction?:number}>{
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
  private nextJunctions():ReadonlyArray<{x:number;z:number;radius:number;junction:number}>{
    const car=this.scene.car();
    if(this.nextAt&&this.nextAt.x===car.x&&this.nextAt.z===car.z)return this.next;
    this.nextAt={x:car.x,z:car.z};
    const s=this.carS(),out:Array<{x:number;z:number;radius:number;junction:number}>=[];
    for(const j of this.scene.junctions?.()??[])for(let d=0;d<=RETURN_CLEAR;d+=3){
      const p=this.assist.pointAt(s+d);
      if(Math.hypot(p.x-j.x,p.z-j.z)<j.radius+2){out.push({x:j.x,z:j.z,radius:j.radius+10,junction:j.radius});break}
    }
    return this.next=out;
  }
  private next:ReadonlyArray<{x:number;z:number;radius:number;junction:number}>=[];
  private nextAt:{x:number;z:number}|null=null;

  /** Where the car is about to drive: its planned way from where it is, WAY_STEP metres apart, WAY_AHEAD metres on.
   * Background traffic holds back from a turn or a junction the car is due through (traffic.ts, learnerWay), between
   * challenges as in them. Empty while the scene stands still for a decision, and once the test is over. Worked out
   * once a step. */
  plannedWay():ReadonlyArray<Vec2>{
    if(this.phase!=='drive')return [];
    const car=this.scene.car();
    if(this.wayAt&&this.wayAt.x===car.x&&this.wayAt.z===car.z)return this.way;
    this.wayAt={x:car.x,z:car.z};
    const s=this.carS(),out:Vec2[]=[];
    for(let d=0;d<=WAY_AHEAD;d+=WAY_STEP)out.push(this.assist.pointAt(s+d));
    return this.way=out;
  }
  private way:ReadonlyArray<Vec2>=[];
  private wayAt:{x:number;z:number}|null=null;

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
    if(this.greenAt&&car.speed>1){const ahead=this.stopAhead(RETURN_LIGHTS);if(!ahead||ahead.x!==this.greenAt.x||ahead.z!==this.greenAt.z){this.greenAt=null;this.redWait=0}}
    const own=pastOwn&&this.greenAt?null:c;
    const at=own?.lights??(this.ending&&this.phase!=='finished'?this.stopAhead(RETURN_LIGHTS):this.greenAt);
    const red=!!own&&c===this.route.challenges[this.challenge]&&!this.released&&this.redNow(c)&&!this.trafficBefore(c.lights!);
    const aspect=red?'red':own?.lightsAll?'all-green':'green',key=at?`${at.x},${at.z},${aspect}`:'';
    if(key===this.heldKey)return;
    this.heldKey=key;
    this.scene.holdLights?.(at,aspect);
  }
  private heldKey='';
  private redWait=0;
  /** Lights changed for the car after a long wait at red (RED_WAIT), held green until it is past them. */
  private greenAt:Vec2|null=null;

  /** The stop line of the next traffic lights on the car's way within `reach` metres (for the car's direction), or null. */
  private stopAhead(reach:number):Vec2|null{
    const s=this.carS();
    for(let d=0;d<=reach;d+=1.5){
      const p=this.assist.pointAt(s+d),q=this.assist.pointAt(s+d+1);
      for(const st of this.scene.signals?.()??[])
        if(Math.hypot(p.x-st.lane.x,p.z-st.lane.z)<=2.5&&Math.cos(st.heading-Math.atan2(q.x-p.x,-(q.z-p.z)))>=.8)return {x:st.lane.x,z:st.lane.z};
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
  private trafficBefore(line:Vec2):boolean{
    const s=this.carS(),end=this.s(line),traffic=this.scene.traffic?.()??[];
    for(let d=HALF_LENGTH+1;s+d<=end+2;d+=1.5){
      const p=this.assist.pointAt(s+d);
      if(traffic.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.5))return true;
    }
    return false;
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
