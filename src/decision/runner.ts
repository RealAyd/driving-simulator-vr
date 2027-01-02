import type {RightWay,RingWay} from './plan';
import type {Vec2} from '../contracts';
import type {Controls,VehicleParams} from '../vehicle/kinematics';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {assessStage,summarise,type DecisionResult,type Stage,type StageVerdict} from './assess';
import {ACTION_SIGNAL} from './actions';
import {amberRoom,isAmber} from './amber';
import {placeRoutePoints} from './routePoints';
import {pointAt} from './passing';
import {comingNear,laneAhead,type Passer} from './comingNear';
import {counted} from './marks';
import type {Moment} from '../actors/traffic';
import {plainGreen,unasked} from './plainGreen';
import type {ChallengeDef,DecisionRoute,StagePlace} from './route';
import type {Subject} from './framing';
import {colourOf,type ColourName} from '../actors/colourNames';
import {JAM_AFTER,Jam,RETIRE_AGAIN,STOOD_BY,headOf,lastSeconds} from '../actors/jam';
import {gapSeconds,metresToMeet,samples,type JudgedGap} from './gap';
import {ringGiveWay} from './ringGiveWay';
import {signalOffAt} from './signalOff';
import type {WayTurn} from './ownTurns';
import {AMBER,RED_AMBER} from '../world/trafficSignals';
import {laneOffset,onRing,pointAt as ringPoint,project,type RingLanes} from '../world/roundaboutLanes';
import {commitFor,commitReason,commitSequence,judgeCommit,type Commit,type CommitAnswer,type CommitVerdict} from './commit';

export {JAM_AFTER};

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
  /** On foot: how far along their way they next step out into the road (null: they have), and kept at the kerb there. */
  readonly kerb?:number|null|undefined;
  waitAtKerb?:boolean;
  /** Its moments over and the learner's car in front, going its way: stops behind it. */
  behindLearner?:boolean;
  /** Held, it does not keep the way ahead of it from everyday traffic. */
  letsCross?:boolean;
  /** At lights, there: they step out only while the traffic has red. */
  readonly crossesAtLights?:boolean;
  /** Seen waiting at the start of its path before it moves (set while its challenge is in hand). */
  shownWaiting?:boolean;
  /** On foot, standing where they set off from (set while their challenge is in hand). */
  standing?:boolean;
  /** On the road (false once gone at the end of its path). */
  readonly present?:boolean;
  readonly speed?:number;
  readonly size?:{halfWidth:number;halfLength:number};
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
    why?:string;
    /** Going by: its way never comes near the car's, or its road users'. Not given way to, or waited for. */
    goingBy?:boolean}>;
  /** The way a background road user is about to drive, as it knows it itself: round the corner it is turning at too. */
  trafficWay?(id:string):ReadonlyArray<Vec2>;
  /** Where the car is to wait for traffic coming through a narrow place ahead (past parked cars, room for one): its
   * front, in metres along its way, and who for; null: on it goes. */
  narrowStop?():{at:number;who:string}|null;
  /** Waves on a background road user the car has stood waiting for a while (each waiting for the other). */
  waveOn?(id:string):void;
  /** Takes a background road user off the road (it comes back elsewhere): the last resort when it and the car are
   * stuck face to face with no way past. */
  retire?(id:string,inView?:boolean,by?:string):void;
  /** The junctions on the place's roads (mini-roundabouts and roundabouts, as discs; a roundabout with its lanes). */
  junctions?():ReadonlyArray<{x:number;z:number;radius:number;ring?:RingLanes}>;
  /** The driver looks that way, before the car goes on by itself (null: ahead again). */
  look?(side:'right'|'left'|null):void;
  /** Traffic lights (each stop line's lane, the heading it stops and its aspect): the car stops at red, and at amber
   * when it can. */
  signals?():ReadonlyArray<{id:string;group:string;lane:{x:number;z:number};reach?:number;heading:number;state:string}>;
  /** Holds the lights at a stop line (near `at`) green for the car (or red: people crossing), or releases the hold
   * (null). `others`: stop lines on the ways of road users about to be met, green for them. `red`: those of the set that stay red, all the
   * rest of it green. */
  holdLights?(at:Vec2|null,aspect?:'green'|'red'|'all-green',others?:readonly Vec2[],red?:readonly Vec2[]):void;
  /** Where the head of the traffic light at a stop line (near `at`) stands. */
  lightHead?(at:Vec2):Vec2|null;
  /** Whether the car can be put here without touching anything fixed (a bollard, a parked car, a wall). */
  canStand?(at:{x:number;z:number;heading:number}):boolean;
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

/** A route's start this near its way (metres), facing along it, is on it. */
const START_BESIDE=4;
/** The first challenge practised by itself starts where the drive does if it would start this near it anyway (metres). */
const START_NEAR=60;
/** And no nearer than this to where one of the route's own road users stands or sets off (metres). */
const START_CLEAR_OF=8;
/** Any but the first starts no further back than this for it (metres). */
const BACK_MOST=140;
/** Cruising speed between challenges (m/s, 25 mph), sideways acceleration round bends and braking (m/s²). */
const CRUISE=11.2,LATERAL=1.6,BRAKING=1.6;
/** The fastest it goes with the wheel right over (m/s). */
const FULL_LOCK=3;
/** The second road user waited for at a line comes this long after the first (seconds): time for that one to have gone by. */
const AFTER_FIRST=5;
/** A road user started nearer (setDownAt): due at its point this long after the car's estimated arrival (pacing
 * holds it back if early), and never started nearer than START_LEAD_S of its travel, at most START_LEAD_M metres; the
 * car, more than START_FAR metres off, taken to come at about its cruising speed; no background traffic within
 * NEARER_CLEAR metres of where it is set down. */
const START_SLACK=1,START_LEAD_S=2.5,START_LEAD_M=30,START_FAR=30,NEARER_CLEAR=30;
/** One coming the other way in its own lane, at least OWN_LANE metres to the side of the road user's way, only goes by: it need be no
 * further off than this (metres). At 30, as for any other, a road user was put up to 90 m further back for every car passing it
 * (Isleworth 2, 10 s at the line in place of 2; Bodmin 4, 12 s). */
const PASSING_CLEAR=10,OWN_LANE=2;
/** Nor nearer the learner's car than this (metres): one coming up behind appeared in the mirror a car's length or two off, or
 * on top of the car (Llantrisant 1, Ashford Middlesex 1). */
const NEARER_CAR=40,DRIVING_ON=1;
/** Everyday traffic this near the learner's way (metres) is on it. */
const LEARNER_BESIDE=2.6;
/** One of the route's own, its moments over, looks this far ahead of its nose for traffic (metres), stops this far short of it, braking so
 * (m/s2). */
const BEHIND_REACH=35,BEHIND_GAP=1.5,BEHIND_BRAKE=2.5;
/** Someone on foot this little on their way (metres) has not set off. */
const NOT_OFF=.5;
/** One coming up behind is set down once the car is this near its stop (metres): set down that far back sooner, a cyclist was left behind
 * by the car, which then stood 8 to 13 s at the kerb for it (85 move-offs). */
const BEHIND_FROM=20,BEHIND_BESIDE=6;
/** With everyday traffic where it would be set down, one held back so waits for that to go by, up to HELD_S seconds, rather
 * than start over HELD_BACK seconds of its travel further off (Hendon 1: 24 s at the kerb for a cyclist from 180 m back). */
const HELD_S=6,HELD_BACK=2;
/** One set going for the challenge after (a cyclist, as the car pulls up, for when it moves off again): due this much
 * later (seconds), for the direction to be heard and the mirrors looked in. */
const NEXT_SLACK=2.5;
/** The car's way that everyday traffic is kept off (metres): this far past where it next stops or decides, or ahead of
 * it on the way there; each point worked out every WAYS_STEP metres, this often (steps). */
const WAYS_PAST=45,WAYS_AHEAD=95,WAYS_STEP=2,WAYS_EVERY=6;
/** The car's way ahead a road user's is checked against for the gap (metres), and the longest gap shown (seconds). */
const GAP_AHEAD=35,GAP_SHOWN=20;
/** The picture at a question shows whoever comes into the car's way within this (metres); once they have gone by, their
 * road this far back from where they crossed. */
const SUBJECT_AHEAD=80,COMES_FROM=25;
/** Said of what the lights show (not a road's name: "on Green Lane"). */
const LIGHTS_SAID=/\b(?:are|is|at|on|to|turned|gone|stay) (?:red|green|amber)\b(?! [A-Z])/;
/** A light's lamps, from the lowest to the highest (metres above the road). A place asked about, with nothing to say where: this
 * far ahead. The car has turned once its heading is TURNED (radians) from now, within TURN_REACH metres; the road it turned
 * into is shown INTO metres on. */
const RING_NEAR=9,RING_NEARING=25,LIGHT_UP:readonly [number,number]=[2.1,3.05],PLACE_AHEAD=16,TURNED=.75,TURN_REACH=62,INTO=9,STREET=[6,10,14,18,22] as const;
/** Where the next one would come from is shown where it would cross the car's next this many metres, if it would. */
const GONE_REACH=30;
/** How much of the car's way ahead (metres) a road user it waits for must be clear of to count as gone by. */
const GONE_AHEAD=20;
/** A road user the car is to wait for is at least this long (seconds) from the car's way when the question comes. */
const TIME_TO_JUDGE=1.2;
/** A road user this far (metres) on along the car's own way, going its way, has gone by. */
const OFF_AHEAD=5;
/** Lights on the way of a road user a question waits for are green for it, up to this far past its last moment,
 * until it is this far over them (m). */
const LIGHTS_PAST=15,LIGHTS_OVER=6;
/** A road user sets off no more than this long (seconds) before it needs to, unless the car is within SEEN_TO_APPEAR of the
 * start of its way (metres). */
const START_EARLY=3,SEEN_TO_APPEAR=120;
/** Someone on foot of a scenario still to come stands there once the car is this near in a straight line (metres). */
const SEEN_FROM=200;
/** How a car standing within START_FAR of its next moment sets off (m/s²). */
const SETTING_OFF=2.5;
/** On the car's way: within this of it (metres, middle to middle); and gone by, this far on from there (metres). */
const GONE_NEAR=2.4,GONE_PAST=8;
/** A mini-roundabout is no larger than this (radius, metres), and the line it is waited at no further from its edge. */
const MINI=9,MINI_NEAR=8;
/** One that comes on towards the car after crossing its way has gone by once it is this far past it (metres, middle to middle). */
const GONE_BY=4;
/** One less than this in front of the learner's car (metres, middle to middle: its nose is past the learner's middle) is beside it. */
const GONE_BESIDE=2.4;
/** Gap kept behind a road user ahead on the path (metres, front to its middle). */
const FOLLOW=7;
/** The car stops at its line for someone crossing beyond it if its front is then at least this far (metres) from their middle. */
const WALKER_CLEAR=1;
/** The car's front is this far ahead of its middle (metres). */
const HALF_LENGTH=2.15;
/** Background traffic keeps out of a challenge's quiet circles from this far (path metres) before its direction is
 * given until the car is past it. */
const QUIET_BEFORE=150;
/** A challenge's lights are held for the car from this far (path metres) before them. */
const LIGHTS_HOLD=90;
/** A road user standing on a junction this long (seconds) is waiting for the car: the car goes. */
const STANDING_WAITS=4;
/** Stood this long (seconds), the car waves on the road user holding it. */
const WAVE_AFTER=8;
/** An everyday car stood this long (seconds) for the one a question waits for, its nose in that one's way this near ahead of it (metres):
 * each stops for the other. */
const NOSE_IN=1,NOSE_AHEAD=24;
/** A background road user stood this long (seconds) blocked by a route's road user turns off. */
const ACTOR_KNOT=8;
/** One of the route's own stood behind everyday traffic looks this far ahead for whoever holds it, and a metre further each second it goes
 * on standing, up to this (metres): it stands as far short of them as the place has it. */
const KNOT_REACH=12,KNOT_FAR=45;
/** One of the route's own no faster than this (m/s), and no further on than this (metres), is standing. */
const ACTOR_CREEP=.5;
/** How far short of a moment on the move (m) a background car standing in its junction ahead of the car turns off. */
const LEAD_CLEAR=60;
/** A question asked on the move is about what lies ahead of the car: nobody of the everyday traffic drives between the two. For one in
 * front the car hangs back, from this far before the question's point (metres) and no slower than this (m/s), until it is this far
 * past what the question is about (metres). One with any of its body this near the middle of the car's way (metres) is on it. */
const FIRST_FROM=150,FIRST_SLOWEST=4.5,FIRST_PAST=2,FIRST_BESIDE=1.6;
/** Over the last of it, this far before the question (metres), it goes as slowly as those do who queue there (m/s). */
const FIRST_NEAR=60,FIRST_QUEUE=3;
/** For someone on foot still on their way it goes slower yet where that brings it to its line rolling, not standing: no slower than this
 * (m/s), and this far short of the line (metres) as they are there. */
const FOOT_SLOWEST=2,FOOT_SHORT=2.5;
/** One of the everyday traffic that stands for someone on foot is no further from them than this (metres). */
const STANDS_NEAR=8;
/** The road user a question is about stands this long at the most (s) for one ahead of the car that stopped for them. */
const LET_BY=12;
/** What a question on the move is about is looked for this far on from its point (metres), and one in front that stands is taken to go
 * on at this (m/s). */
const FIRST_REACH=90,FIRST_GOES=3;
/** One in front that does not get on: the question comes all the same after this long (s). */
const FIRST_WAIT=30;
/** One in front stood this long (s) with the car's own lights green for it waits at those of the lane beside: they change for it. */
const FIRST_STANDS=3;
/** Someone on foot waiting for one in front sets off once it will be through this long (s) before they are at their point. */
const FIRST_SPARE=1;
/** A road user held short of its point while the car stands short of its line slows no harder than this for it (m/s²). */
const EASE=1.2;
/** Stood this long (s) at red lights no challenge is about: they change for the car. */
const RED_WAIT=12;
/** Who holds a background road user, from its reason: the one it is behind; or that one or another across its way. */
const BEHIND=/^behind (\S+)/,IN_THE_WAY=/^(?:behind|crossing|blocked by) (\S+)/;
/** A second stop line of the same set this near the first (metres) goes with it: they stay green until the car is past both. */
const SAME_LIGHTS=12;
/** Lights this far past a challenge's last question (metres) are still in its picture, close by. */
const NOT_ASKED=15;
/** Past its own lights by this much (metres), a challenge in hand no longer keeps other lights from changing for the car. */
const PAST_OWN_LIGHTS=15;
/** The car's middle this far past a stop line (metres), all of it is over it. */
const OVER_LINE=3;
/** The car stood at its line this long (seconds) for a road user stood still short of its point: that road user is put there. */
const WAIT_GIVE_UP=8;
/** An everyday car stood this long (s), this near (metres, past its own half length) the way of one held for the learner, up to this far ahead of it, stands off it. */
const CROSS_STOOD=3,CROSS_NEAR=2,CROSS_AHEAD=16;
/** The learner's car slower than this (m/s) short of its line is held up there. One waiting for it at a roundabout's line stands this far
 * short of the circle (metres). */
const HELD_UP=.5,SHORT_OF_RING=1;
/** One this far on in a single step (metres) was taken off and has come back. */
const CAME_BACK=5;
/** Everyday traffic this near the way of the road user a question waits for (metres) is on it, up to this far past its point
 * (metres); looked for once in this many steps. */
const WAY_BESIDE=2.6,WAY_PAST=6,WAY_EVERY=15;
/** This near a circle kept clear (metres), it waits short of it. */
const KEPT_SHORT=20;
/** With the one the question waits for slower than this behind such a one (m/s), and this far on its way (metres), that one goes in after all. */
const CREEPS=1,WELL_ON=5;
/** Behind the learner's car, traffic this near is seen in its mirrors (metres). */
const IN_MIRROR=60;
/** Ahead of it, this near (metres). */
const IN_SIGHT=120;
/** Stood this long (seconds), everyday traffic in a circle to be kept clear is not just passing through. */
const STOOD_THERE=2;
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
/** And with this much room (metres) to one that only goes by, in the other lane. */
const START_ROOM=.3;
/** A car's half-length (metres), the measure ACTOR_START_CLEAR is for. */
const CAR_HALF=2.3;
/** Driving back to the centre, stood this long (seconds) held by background traffic, one road user after another (a
 * stream of it through a junction the car waits to turn across), the spot round the car is kept clear: the next ones
 * wait for it to go. (Between challenges, the junctions ahead are kept clear already.) */
const STREAM_CLEAR=10;
/** And on the way, held as long (seconds) at a narrow place: Goodmayes 1, 106 s there. */
const STREAM_LONG=15;
/** Or anywhere, by so many going by one after another: at a mini-roundabout, from the side that gives way to it, 65 s (Shrewsbury 1). */
const STREAM_OF=4;
/** A cyclist in the next lane is stayed behind where its way comes into the car's within this far (metres). */
const JOINS_WITHIN=30;
/** What stands in the car's lane at a question is this far past where it is asked, from and to, and this near the car's way (metres). */
const IN_LANE_FROM=10,IN_LANE_WITHIN=80,IN_LANE=4;
/** How far round the car that spot reaches (metres). */
const STREAM_RADIUS=24;
/** Still held this long (seconds), the car backs up this far (metres) to make room; again after as long, this often. */
const BACK_AFTER=12,BACK_DISTANCE=3.5,BACKS=2,BACK_FACED=4;
/** One backing to make room for the car is waited for from this near (metres, middle to middle), until it has stood this long (seconds). */
const MAKES_ROOM=25,NO_FURTHER=2;
/** And, once it stands tucked in, gone by at this speed (m/s). */
const WALKING_BY=1.5;
/** The way back is laid this much further than the car backs (metres): it steers by a point behind it. */
const BACK_BEYOND=8.5;
/** On the way back, the junctions within this far ahead (metres) are kept clear. */
const RETURN_CLEAR=90;
/** Skip ahead (the learner's choice, on a long way between challenges): offered with more than SKIP_MIN path metres
 * to go to where the car would be put, SKIP_LEAD before the next challenge comes in hand (or the end of the route). */
const SKIP_MIN=80,SKIP_LEAD=30,SKIP_END=70;
/** Put there, the car is clear of the route's own road users for this long (s), this far lengthways and to the side (metres), as it sets off (m/s²). */
const LAND_FOR=4,LAND_ENDS=2,LAND_SIDES=.3,LAND_SETS_OFF=2;
/** Pulling out from the start: the road joined, this far along the way (metres), kept clear this wide (metres) until
 * the car is this far along. */
const START_JOIN=22,START_RADIUS=24,START_CLEAR=45;
/** Said between challenges more than ANNOUNCE_AFTER metres apart, and on the way back at the end. */
export const TO_NEXT='Driving to the next scenario.',BACK_TO_CENTRE='Driving back to the test centre.';
const ANNOUNCE_AFTER=150;
/** A line this much nearer a junction than where the car would be held for traffic on it (metres) is still short of it. */
const LINE_NEARER=3;
/** Braking hard for lights that have just changed, the car runs on this much further than it means to (metres): it comes up the
 * last of the way at a creep. */
const BRAKING_LATE=.5;
/** At red lights the car stops this far behind the middle of the line (metres): with the paint, as at any line (stopLines.ts). */
const RED_BEHIND=.6;
/** Its middle stands this far before a line at red (metres). */
export const RED_STANDS=HALF_LENGTH+RED_BEHIND;
/** Stopped at red lights with no one crossing, they are green after this long (seconds): red and amber for the last of it. */
const RED_AT_LINE=2.5;
/** Driving on at more than this (m/s), an everyday car this near the line goes on at amber: nearer than its speed squared over AMBER_STOP
 * (twice how hard it brakes for one, as traffic.ts has it). */
const GOES_ON=3,AMBER_STOP=8;
/** Lights a question says are red are red by then: they turn to amber so much sooner, coming to it (metres). And the longest that question
 * waits for them (seconds), a car it let through having kept them green. */
const RED_BY=AMBER*CRUISE,RED_WITHIN=AMBER+1;
/** Said of what the lights show: green. A question that says so comes once they are, on the move no later than this (seconds), and stood at
 * its place no later than LIGHTS_STOOD: the drive never stands there for good. */
const GREEN_SAID=/\b(?:are|is|at|on|to|turned|gone|stay) green\b(?! [A-Z])/,GREEN_WITHIN=RED_AMBER+1,LIGHTS_STOOD=20;
/** Past a bus at its stop the car goes no faster than this (m/s, 14 mph), within this of its middle (metres). */
const BUS_SPEED=6.3,BY_BUS=9;
/** Going on by itself once the lights are green and the way is clear, the driver looks right, then left, each this long (seconds). */
const LOOK_EACH=.8;
/** A signal given no later than this past a turn, or off no sooner than this before it, is the one for it (metres); a road the question calls straight on bends no further than this (radians). */
const TURN_NEAR=10,ENDS_BY=3,BENDS_ON=1,CHANGES_BY=1;
/** Whether a question has the signal among its answers. */
const asksSignal=(q:Stage):boolean=>q.buttons.some(b=>ACTION_SIGNAL[b]!==undefined);
/** Turning at lights that change too late for a question to ask for the signal, the car gives it this far before the line (metres). */
const SIGNALS_ITSELF=60;
/** A direction to go on along the road (over lights too), whatever is said of a junction after it. */
const FOLLOWS_ROAD=/^(?:at the (?:traffic )?lights, )?follow the road ahead\b/i;
/** The lights a point is for are at the stop line nearest it, no further off than this (metres), as TrafficSignals.hold has it. */
const ITS_LIGHTS=15;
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
/** Slower than this (m/s) for traffic, coming up to its line, the car may stand short of it. */
const SLOWED=4.5;
/** Someone on foot the stage waits for stands this far (metres) short of their point until the car is there. */
const HOLD_ON_FOOT=.8;
/** For a car on the move, someone on foot there too early stands no further short of it than this (metres): near enough for the
 * moment to come (MARK_NEAR). */
const STAND_AT_POINT=.8;
/** And off the kerb this much sooner than they need to be there, walking (seconds). */
const STEP_OFF=.5;
/** Everyday traffic with its middle this near the car's way (metres) is on it. */
const ON_WAY=1.6;
/** On the move, how far short of its point (metres) the road user a moment waits for may be when it comes. */
const MARK_NEAR=1;
/** The fastest a road user eased to meet the car still stops within HOLD_SHORT (slowing at 1.5 m/s², with half a metre spare). */
const PACE_HOLDABLE=Math.sqrt(2*1.5*(HOLD_SHORT-.5));
/** A pedestrian may be paced down further: people dawdle (a share of their speed). */
const PACE_LEAST_ON_FOOT=.15;
/** Out in the road, no less than this share. */
const PACE_LEAST_IN_ROAD=.6;
/** From standing at the kerb to walking (seconds). */
const STEPPING_OUT=.8;
/** Out in the road at their point, they stand only for a car further off than this (seconds). */
const SOON=1;
/** Standing this near the lights a question is about, along its way, the car is at them (metres). */
const OWN_LIGHTS=15;
/** Within this far of the start of their path (metres) someone on foot may stand and wait. */
const KERB_WAIT=1.5;
/** The car's half-width (metres). */
const HALF_WIDTH=.9;
/** Stopped this far short of where the car would touch background traffic ahead (metres, along its way). */
const TRAFFIC_GAP=3.5;
/** And kept at least this far from it sideways (metres, beyond a quarter-metre allowance on the car's width). */
const TRAFFIC_MARGIN=.3;
/** This much nearer the line one behind goes along, within the next 12 m (metres): the car is moving out in front of it. */
const MOVES_OUT=.5;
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
function boxGap(a:Box,b:Box):number{return Math.min(cornersTo(a,b),cornersTo(b,a))}
/** The nearest of a's corners and side middles to b. */
function cornersTo(a:Box,b:Box):number{
  const fx=Math.sin(a.heading),fz=-Math.cos(a.heading),rx=-fz,rz=fx,gx=Math.sin(b.heading),gz=-Math.cos(b.heading);
  let least=Infinity;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j+=2){
    const dx=a.x+fx*i*a.halfLength+rx*j*a.halfWidth-b.x,dz=a.z+fz*i*a.halfLength+rz*j*a.halfWidth-b.z;
    least=Math.min(least,Math.max(Math.abs(dx*gx+dz*gz)-b.halfLength,Math.abs(dx*gz-dz*gx)-b.halfWidth));
  }
  return least;
}
/** Whether two boxes are nearer than `than` metres. (Most are streets apart: seen from their middles, without their corners.) */
export function nearer(a:Box,b:Box,than:number):boolean{
  const apart=Math.hypot(a.x-b.x,a.z-b.z),ra=a.halfLength+a.halfWidth,rb=b.halfLength+b.halfWidth;
  if((apart-Math.max(ra,rb))*Math.SQRT1_2-Math.max(ra,rb)>than)return false;
  return boxGap(a,b)<than;
}
/** And for one on the move coming near (comingNear.ts). */
const NEARING_WAIT=10;
/** One of the route's own is behind another on its way if that is this near it (metres); its way looked at for the learner's, this far on (metres). */
const SAME_WAY=2,OWN_REACH=80;
/** Traffic out of a crossing road, from its lights: looked at this far on, and over the car's way within this of it (metres); that way from the
 * car's own lights to the scenario's end, at least this far, and straight on this far; this much further for lights on its way out (metres). */
const ACROSS_REACH=42,OVER_WAY=2.5,ACROSS_LEAST=10,STRAIGHT_ON=46,ACROSS_OUT=20;
/** One line on the crossing road comes before another where that is ahead of it, further than this (metres), and no more to the side than its lane and
 * this much of the way there. */
const FIRST_LINE=4,FIRST_BENDS=.12;
/** Lights are the car's own side's, or the side's opposite, where their headings are this near the car's or its opposite (cosine: 45°). */
const SAME_SIDE=.7,OTHER_SIDE=.7;
/** A scenario's lights are the car's own where it goes over their line no further than this before its first question (metres), and before its end:
 * others are only those a road user it names comes through. */
const OWN_BEFORE=250;
/** Longest wait at a line for background traffic ahead to clear the junction before the scene stops (seconds). */
const CLEARING=6;
/** And for a bus going round there, when the answer is to go: it is that much longer about it (longer than this from its middle, metres). */
const CLEARING_LONG=12,LONG_VEHICLE=4;
/** Slower than this (m/s), traffic in the junction is waiting, not crossing. */
const CLEARING_SPEED=1;
/** One waited for that has stood this long (seconds) with a stop line this near ahead of it (metres) is at a red light. */
const STOOD_AT_RED=1.5,RED_AHEAD=8;
/** Stopped this near its line (metres) the car is there; or this near, having stood this long (seconds) for a road user. */
const AT_LINE=1.2,SHORT_FOR=8,SHORT_STAND=3;
/** The answer is not to go with traffic about to come across the car's way: this far along it from the car's middle (metres), within this
 * long as it drives now (seconds), its middle this near the way (metres; of one longer than a car, the length of it), at more than this angle
 * to it (radians). */
const ACROSS_FROM=2,ACROSS_TO=16,ACROSS_SECONDS=4,ACROSS_NEAR=2.2,ACROSS_ANGLE=Math.PI/5;
/** Nor with one facing the car out on its half of the road, coming or standing, this far along its way (metres): less than this between
 * its side and the middle of the car's way. */
const OUT_TO=24,OUT_ROOM=1.2;
/** Traffic going away from the car and this far from it (metres) has driven off. */
const DRIVEN_OFF=14;
/** Traffic further off than this is not in the picture a question is about (metres; as the drives' own check has it). */
const IN_PICTURE=45;
/** From one question to the next of the same scenario, at the soonest (seconds driven). */
const NEXT_ASKED=3;
/** Two scenarios asked no further apart than this (metres) are at one place. */
const SAME_PLACE=25;
/** Why everyday traffic stands at a line of its own (Traffic.reasons). */
const OWN_LINE=/^(lights|giving way|junction busy)$/;
/** Words that say nobody is there, not only that nobody is coming. */
const SAYS_NOBODY=/\b(?:no one|nobody|no-one)(?: else)? (?:was |is )?(?:waiting|there|about|using|in\b|on\b|to give way)|nothing else was in it|road (?:was|is) (?:clear|empty)|\b(?:empty|deserted)\b/i;
/** Off a way: this far to the side of it (metres, middle to line). */
const LINE_BESIDE=2.8;
/** In the next lane at the car's own lights: no further ahead or behind than this, nor to the side (metres, middle to middle), facing its
 * way within this (cosine), and stood or only just moving off (m/s). */
const ABREAST=5,NEXT_LANE=5,SAME_FACING=.9,MOVING_OFF=1;
/** Longest wait at a line for those about to come across the car's way (seconds): kept back until now, they come one behind another
 * (Aylesbury 2, Thame Road: for 9 s), and after CLEARING the next was at the car's nose. */
const ACROSS_WAIT=25;
/** At a roundabout's line the car's middle is no further than this from the edge of the ring (metres). */
const AT_RING=12;
/** And whoever comes round it from the right is given way to from this far back (metres): ringGiveWay's, at 5 m/s. */
const RING_BEFORE=22;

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

/** How far on the line of a light is, on a way it stands across (`ahead(d)`: the way `d` metres on); null where it is not that way's
 * light within 60 m. (tools/centres/reds_seen.mjs asks it of every line on every route.) */
export function lightLine(ahead:(d:number)=>{x:number;z:number},st:{lane:{x:number;z:number};reach?:number;heading:number}):number|null{
  for(let d=0;d<=60;d+=1.5){
    const p=ahead(d);
    if(Math.hypot(p.x-st.lane.x,p.z-st.lane.z)>(st.reach??2.5))continue;
    // (The line itself, not the first point near it: the car stood up to 2.5 m further back than it needed to, and short of
    // where a question at the line is asked. And the way's direction there: judged a little before it, on a bend, the lights
    // were not taken for the car's until too late to stop gently.)
    const over=(k:number)=>{const g=ahead(k);return (g.x-st.lane.x)*Math.sin(st.heading)-(g.z-st.lane.z)*Math.cos(st.heading)>=0};
    let line=d;while(line<d+(st.reach??2.5)+1&&!over(line))line+=.1;
    const e=ahead(line-1),f=ahead(line),l=Math.hypot(f.x-e.x,f.z-e.z)||1;
    // (Or as its front goes over: turning away right at the line, its middle is round by then. West Wickham 4, Wickham Road.)
    const g=ahead(line-HALF_LENGTH-1),h=ahead(line-HALF_LENGTH),m=Math.hypot(h.x-g.x,h.z-g.z)||1,facing=(x:number,z:number)=>x*Math.sin(st.heading)-z*Math.cos(st.heading);
    if(Math.max(facing(f.x-e.x,f.z-e.z)/l,facing(h.x-g.x,h.z-g.z)/m)<.8)continue;
    // (Come to at a slant, one front corner is there before its middle.)
    const slant=Math.abs((f.x-e.x)*Math.cos(st.heading)+(f.z-e.z)*Math.sin(st.heading))/l;
    return line-slant*HALF_WIDTH;
  }
  return null;
}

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
  /** Those coming up behind that are not set down yet, the car still well short of its stop. */
  private readonly setBack=new Set<string>();
  private readonly held=new Map<string,number>();
  private last:StageRecord|null=null;
  private only:number|null=null;
  private ending=false;
  private readonly at=new Map<object,number>();

  /** Where the signal of the last answer goes off by itself (path metres); null with none on, or one the learner is to put off. */
  private offAt:number|null=null;
  /** The stretch of a roundabout, or of the way in, where the car's signal is on (an index into `leaves`), -1 off one. */
  private leaving=-1;

  /** (`on`: where the roundabout begins, for a signal on the way in; `turn`: where the junction is, for a turn the car makes by itself.) */
  private readonly leaves:ReadonlyArray<{from:number;to:number;side:'left'|'right';on?:number;turn?:number}>;
  /** Whether the signal that is on is the learner's answer: the car puts none of its own over it. */
  private chosen=false;

  /** `rings`: the car's way round each roundabout on the path (path metres; plan.ts ringWays). */
  constructor(readonly route:DecisionRoute,readonly path:Vec2[],params:VehicleParams,private readonly scene:RunnerScene,
    private readonly rings:ReadonlyArray<Pick<RingWay,'on'|'off'>&Partial<RingWay>>=[],
    /** Where the path comes to a roundabout or a mini-roundabout, and the way whoever comes from the right there would (plan.ts rightWays). */
    private readonly rights:readonly RightWay[]=[],
    /** The turns the car makes at junctions on its way (plan.ts turnsOn). */
    turns:readonly WayTurn[]=[]){
    this.assist=new SteeringAssist(path,params,BRAKING);
    for(const [p,s] of placeRoutePoints(route,path))this.at.set(p,s);
    // The signal to leave each roundabout; and the one on the way in, where no challenge asks the learner for it (between two
    // scenarios, or where the question is about someone crossing).
    const asked=(on:number)=>route.challenges.some(c=>this.s(c.instructAt)<=on&&this.s(c.endAt)>=on-2
      &&(!!c.turn||!!commitFor(c.title,c.turn,1)||c.stages.some(st=>st.buttons.some(b=>b==='signal-left'||b==='signal-right'))));
    this.leaves=rings.flatMap(r=>[
      ...r.approach&&r.signal!==undefined&&!asked(r.on)?[{from:r.signal,to:r.approach==='left'?r.off+LEAVE_OFF:r.left??r.off,side:r.approach,on:r.on}]:[],
      ...r.left===undefined?[]:[{from:r.left,to:r.off+LEAVE_OFF,side:'left' as const}]]);
    for(const c of route.challenges)if(c.turn&&c.lights&&Object.values(c.place).some(p=>p.lights==='late-amber')){
      const line=this.s(c.lights),end=this.s(c.endAt);
      (this.leaves as {from:number;to:number;side:'left'|'right'}[]).push({from:line-SIGNALS_ITSELF,to:signalOffAt(s=>this.assist.pointAt(s),line,end,c.turn)??end,side:c.turn});
    }
    this.leaves=this.withTurns(this.leaves,turns);
  }

  /**
   * The roundabouts' signals (`rings`), and those for the turns no question asks the learner to signal for: the car gives them itself, past
   * the last question's own signal. One a question names with no signal in its right answer is the car's too; the bend of a road the
   * question calls straight on is no turn.
   */
  private withTurns(rings:DecisionRunner['leaves'],turns:readonly WayTurn[]):DecisionRunner['leaves']{
    type Lit={from:number;to:number;side:'left'|'right'};
    const answers:Lit[]=[],asks:number[]=[],ahead:number[]=[],spans=this.route.challenges.map(c=>{
      const at=c.stages.map(st=>this.s(c.place[st.id]!.pause.at));let now:Omit<Lit,'to'>|undefined;
      for(const [i,st] of c.stages.entries()){
        if(asksSignal(st))asks.push(at[i]!);
        if(FOLLOWS_ROAD.test(c.instruction))ahead.push(at[i]!);
        const side=[...st.accepted[0]??[]].reverse().map(a=>ACTION_SIGNAL[a]).find(Boolean);
        if(!side||side===now?.side)continue;
        if(now)answers.push({...now,to:at[i]!});
        now=side==='off'?undefined:{from:at[i]!,side};
      }
      if(now)answers.push({...now,to:this.signalOff(c,c.stages.at(-1)!.id)??Infinity});
      return {from:Math.min(...at),to:this.s(c.endAt),ahead:commitFor(c.title,c.turn,1)?.direction==='ahead'};
    });
    // (One the learner is to put off: until the next question that has the signal.)
    for(const a of answers)if(a.to===Infinity)a.to=asks.find(q=>q>a.from)??Infinity;
    const own=turns.flatMap(t=>{
      if(answers.some(a=>a.side===t.side&&a.from<=t.at+TURN_NEAR&&a.to>=t.at-ENDS_BY))return [];
      if((t.by<BENDS_ON||t.unsaid)&&spans.some(c=>c.ahead&&c.from-TURN_NEAR<=t.at&&c.to+TURN_NEAR>=t.at))return [];
      // (Off by the next question that asks for a signal, or says to follow the road ahead. Boston 1, the zebra as the bend ends.)
      const before=[...answers,...rings.filter(r=>r.side!==t.side&&(r.on===undefined||r.on<t.at))].filter(a=>a.from<t.at).map(a=>a.to);
      // (Another turn the other way straight after: its own signal is on as the car begins it. Camborne 2.)
      const next=turns.find(u=>u.side!==t.side&&u.at>t.at),close=turns.some(u=>u.side!==t.side&&u.at<t.at&&u.to>t.at-CHANGES_BY);
      const from=Math.max(close?Math.min(t.from,t.at-CHANGES_BY):t.from,...before),to=Math.min(t.to,...[...asks,...ahead].filter(a=>a>t.at),...next?[Math.max(t.at,next.at-CHANGES_BY)]:[]);
      return from<to?[{from,to,side:t.side,turn:t.at}]:[];
    });
    // (A turn the other way just before a roundabout: its signal first, and the roundabout's as the car comes out of it. Luton 3.)
    return [...rings.map(r=>({...r,from:Math.max(r.from,...own.filter(t=>r.on!==undefined&&t.side!==r.side&&t.turn>r.from&&t.turn<r.on).map(t=>Math.min(t.to,Math.max(t.turn,r.on!-TURN_NEAR))))})),...own];
  }

  /** Path metres of a route point: placed in route order (placeRoutePoints), any other point by its nearest. */
  private s(p:Vec2):number{let v=this.at.get(p);if(v===undefined){v=along(this.path,p);this.at.set(p,v)}return v}

  get state(){return this.phase}
  /** The car's way and how far along it the car is (metres): what everyday traffic takes turns with at narrow places. */
  way():{path:readonly Vec2[];s:number;meets?:number}|null{
    if(this.phase==='finished')return null;
    const meets=this.meetsAt();
    return {path:this.path,s:this.carS(),...meets===null?{}:{meets}};
  }
  /** Where the next question is at something standing in the car's lane (parked for it, a bus at its stop, or roadworks) with somebody coming the other way, how far
   * along the way that is (metres), from the moment the car is told to go on in the scenario before it: everyday traffic is kept from going ahead of the car to it. */
  private meetsAt():number|null{
    const c=this.ending||this.phase==='finished'||this.released&&this.only!==null?undefined:this.route.challenges[this.challenge+(this.released?1:0)];
    if(!c)return null;
    let at=this.meeting.get(c);
    if(at===undefined){
      const first=c.place[c.stages[0]!.id];at=null;
      if(first?.when&&first.pause.kind==='moving'){
        const from=this.s(first.pause.at);
        for(const q of [...this.route.parked??[],...this.route.works??[],...this.route.actors.filter(x=>x.id===c.passes).map(x=>x.path[0]!)])for(let d=IN_LANE_FROM;d<=IN_LANE_WITHIN&&at===null;d+=2){const p=this.assist.pointAt(from+d);if(Math.hypot(p.x-q.x,p.z-q.z)<IN_LANE)at=from+d}
      }
      this.meeting.set(c,at);
    }
    return at;
  }
  private readonly meeting=new Map<ChallengeDef,number|null>();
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
  /** The car's place and heading after Skip ahead (null: nothing to skip, or one of the route's own is there now). */
  skipPose():{x:number;z:number;heading:number}|null{
    const far=this.skipTo;
    if(far===null)return null;
    const to=this.standAtS(far);
    if(this.landsOnSomeone(to))return null;
    this.skipAt=to;
    return this.poseAt(to);
  }
  /** Whether one of the route's own is where the car would be put (path metre `s`), or comes by there as it sets off: put down in the
   * green car going round, at Paisley 1's Griffin Avenue. (Everyday traffic is brought in again round it.) */
  private landsOnSomeone(s:number):boolean{
    const facing=(p:Vec2,q:Vec2)=>Math.atan2(q.x-p.x,-(q.z-p.z));
    return this.route.actors.some(a=>{
      const x=this.scene.actor(a.id);
      if(!x?.started||x.present===false)return false;
      const size=x.size??{halfWidth:1.2,halfLength:2.4};
      for(let t=0;t<=LAND_FOR;t+=.25){
        const me=this.poseAt(s+LAND_SETS_OFF*t*t/2),on=x.travelled+(x.speed??0)*t,p=t?pointAt(x.path,on):x.pose.position,h=facing(pointAt(x.path,on-.5),pointAt(x.path,on+.5));
        if(nearer({...me,halfWidth:HALF_WIDTH+LAND_SIDES,halfLength:HALF_LENGTH+LAND_ENDS},{x:p.x,z:p.z,heading:h,...size},0))return true;
      }
      return false;
    });
  }
  /** After the car is put there: nothing held over from where it was. */
  skipped():void{
    if(this.skipAt!==null)this.assist.placedAt(this.skipAt);
    this.skipAt=null;
    this.stoodAt=null;this.endWait=0;this.backStand=0;this.clearing=0;this.redWait=0;this.greenAt=null;this.heldStill=0;this.unheld=null;
    this.standing.clear();this.standAt.clear();this.actorStand.clear();this.stoodBehind.clear();this.crossFor.clear();this.atRing.clear();this.actorFrom.clear();
  }

  /** Where the car starts: the route's start, or a little before the challenge practised. */
  startPose(only:number|null=null):{x:number;z:number;heading:number}{
    if(only===null||only===0&&!this.startS(0)){
      // (On its way, where the start as written is beside it: put down on the middle of the road, it set off over the line and across.
      // Moving off from the kerb, it stands there as written: Tilbury 1 and 2.)
      const st=this.route.start,heading=st.headingDeg*Math.PI/180,on=this.poseAt(this.standAtS(.5));
      return !/^moving off/i.test(this.route.challenges[0]!.title)&&Math.hypot(on.x-st.x,on.z-st.z)<START_BESIDE&&Math.cos(on.heading-heading)>.5?on:{x:st.x,z:st.z,heading};
    }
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
  /** Where the examiner gives a challenge's direction (path metres). */
  private sayS(c:ChallengeDef):number{return this.s(c.instructAt)-(c.sayEarlier??0)}
  /** The nearest place at or before `s` on a straight, in no junction or roundabout and by nobody of the route's own (from the route's start: none). */
  private clearOf(s:number):number{
    const junctions=this.scene.junctions?.()??[];
    for(let at=s;at>0;at-=2){
      const p=this.poseAt(at),near=(q:Vec2,r:number)=>Math.hypot(q.x-p.x,q.z-p.z)<r;
      if([4,8,12].every(d=>Math.cos(this.poseAt(at+d).heading-p.heading)>.95)&&!junctions.some(j=>near(j,j.radius+HALF_LENGTH))&&!this.route.actors.some(a=>near(a.path[0]!,START_CLEAR_OF)))return at;
    }
    return 0;
  }
  /** Path metres where practising challenge `only` starts. */
  private startS(only:number):number{
    // (Moving off starts from the kerb: 30 m before, the car would first pull in there, with no signal.)
    const c=this.route.challenges[only]!,off=/^moving off/i.test(c.title),at=Math.max(0,this.s(c.instructAt)-(off?0:30));
    // (The first one from the drive's start, where that is near. Not from any further: up to 3 km off, it was minutes before its question
    // came, through all the streets' traffic. Haddington 1, Chelmsford 4.)
    if(only===0&&at<START_NEAR)return 0;
    const clear=off?at:this.clearOf(at);
    return this.standAtS(only>0&&at-clear>BACK_MOST?at:clear);
  }

  /** From the start (the whole test), or practising one challenge, or (staging, for the admins) the whole test from
   * challenge `from` on. The car must already be at `startPose`. */
  begin(only:number|null=null,from=0):void{
    this.only=only;this.challenge=only??from;this.stage=this.route.challenges[this.challenge]!.stages[0]!.id;
    this.phase='drive';this.released=false;this.offAt=null;this.chosen=false;this.leaving=-1;this.said=-1;this.clearing=0;this.nearing=0;this.firstWait=0;this.keptGreen=0;this.greenWaited=0;this.footHeld=null;this.stoodFor=null;this.letGo=null;this.handAt=null;this.nowhere=0;this.backTo=null;this.stoodAt=null;this.endWait=0;this.backStand=0;this.goesOn=null;this.turning=null;this.amberFor=0;this.started.clear();this.actorStand.clear();this.startBlocked.clear();this.setBack.clear();this.held.clear();this.atRing.clear();this.records.length=0;this.last=null;this.ending=false;this.redWait=0;this.greenAt=null;this.heldStill=0;this.unheld=null;
    for(const a of this.route.actors){const x=this.scene.actor(a.id);if(x){x.setTiming(1e9);x.reset()}}
    this.assist.setPath(this.path);
    // (At the start of its way, not on a later part of it that comes by there: Carmarthen 1's, run on past its end, did,
    // and every question was asked at the start.)
    this.assist.placedAt(only!==null?this.startS(only):from?this.startS(from):0);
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
    if(this.goesOn)return this.goesOn.at;
    if(!c||this.released)return null;
    const from=c.stages.findIndex(x=>x.id===this.stage);
    for(const st of c.stages.slice(Math.max(0,from))){const p=c.place[st.id]!.pause;if(p.kind==='stop')return this.s(p.at)}
    return null;
  }

  /** Pedals and steering for this step (assisted throughout). */
  controls():Controls{
    const car=this.scene.car(),s=this.assist.progress(car.x,car.z);
    // Backing up a few metres to make room (face to face with a road user at a junction): back along the way it came (straight
    // back from a bend, it left the road: Castle Douglas 1), slowly, and only while the way behind is clear.
    if(this.backTo!==null){
      if(s>this.backTo&&!this.blockedBehind(s)&&this.phase==='drive'){this.heldBy='backing to make room';return {throttle:.25,brake:0,steer:this.assist.steerReverse({position:{x:car.x,y:0,z:car.z},heading:car.heading},car.speed),reverse:true}}
      this.backTo=null;
    }
    this.assist.waitsAt(this.stopAt());
    const steer=this.assist.steer({position:{x:car.x,y:0,z:car.z},heading:car.heading,steerAngle:car.steerAngle},car.speed);
    let v=this.phase==='drive'?CRUISE:0;
    // (What holds the car to its speed now: diagnostics.)
    this.heldBy='';
    const lim=(now:number,cap:number,why:string)=>{if(cap<now){this.heldBy=why;return cap}return now};
    // The way ahead: each point worked out once a step, when first asked for; and whether something is near enough to
    // the car to be on that much of it (most lights and roundabouts of a town are not: no need to look along the way).
    const points=new Map<number,Vec2>(),ahead=(d:number)=>{let p=points.get(d);if(!p){p=this.assist.pointAt(s+d);points.set(d,p)}return p};
    const here=ahead(0),within=(x:number,z:number,far:number)=>Math.hypot(x-here.x,z-here.z)<=far;
    // Bends ahead: slow enough to follow each, braking gently to it.
    for(let d=0;d<=50;d+=2){
      const k=Math.abs(this.assist.turnBetween(s+d,s+d+6))/6;
      if(k>1e-3)v=lim(v,Math.sqrt(LATERAL/k+2*BRAKING*d),'bend');
    }
    // (At full lock: no faster until it is round. Faster, the wheels turn it less and it runs wide.)
    if(Math.abs(steer)>.95)v=lim(v,FULL_LOCK,'bend');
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
        // (A question about a car or a van does not wait: at 4.5 m/s the car came up behind a queue at the mini-roundabout, and was asked with
        // one of it 25 m in front. Brentwood 2, The Drive.)
        if(to<FIRST_FROM)for(const f of this.inFront(c,place,s))v=lim(v,Math.max(to<FIRST_NEAR?FIRST_QUEUE:FIRST_SLOWEST,to/(f.clear+(place.lights==='red'?AMBER:0))),`behind ${f.id}`);
        // (Its lights at amber still: red by the time the car is there.)
        if(to>0&&place.lights==='red'&&this.amberFor>0)v=lim(v,Math.max(FIRST_SLOWEST,to/Math.max(.1,AMBER-this.amberFor)),'amber');
        // (Someone on foot who waited for it is still on their way: the car is there no sooner than they are.)
        // (Nor sooner than one on wheels who let everyday traffic go first: they came to their place as the car already stood at its line,
        // and a question on the move was asked at a standstill. Brentwood 1, Chatham Way and Wilson's Corner.)
        if(this.stoodFor?.place===place&&this.stoodFor.for<=LET_BY){const left=this.wheelsLeft(place);if(left>0)v=lim(v,Math.max(FIRST_QUEUE,to/left),'one who let others go first')}
        // (Past the question's point, or too near it for that: there as the car is nearly at its line. At 4.5 m/s it stood there first, and
        // whether to stop was asked of a car that had: Wolverhampton 1, the Rookery Road lights.)
        if(this.footHeld===place){
          const left=this.footLeft(c,place,s),room=stop===null?Infinity:stop-s-FOOT_SHORT;
          if(left>0)v=lim(v,Math.max(to/left,Math.min(FIRST_SLOWEST,Math.max(FOOT_SLOWEST,room/left))),'someone on foot');
        }
      }
    }
    // Beside a bus people are getting on to: slowly.
    {const c=this.route.challenges[this.challenge],bus=c?.passes&&this.route.actors.find(a=>a.id===c.passes);if(bus&&Math.abs(this.s(bus.path[0]!)-s)<BY_BUS)v=lim(v,BUS_SPEED,'beside the bus')}
    // Road users ahead on the way: the route's own (by where they are), and background traffic (by its outline: one
    // alongside, cutting in or turning across is kept clear of too).
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(!x?.started||x.present===false)continue;
      const q=x.pose.position;
      if(!within(q.x,q.z,48))continue;
      for(let d=HALF_LENGTH;d<=45;d+=1.5){
        const p=ahead(d);
        if(Math.hypot(p.x-q.x,p.z-q.z)>=2.2)continue;
        // (Someone crossing beyond where the car is to stop: it goes up to there. Stood further back for them, the question never came,
        // as they were held back until the car was at its line: Upton 2, Arrowe Park Road.)
        // (Measured to where they are across the way, not to where it first comes near them: Boston 1, Market Place; Tottenham 2, the A10.)
        let over=d;
        if(a.kind==='pedestrian')for(let e=d+.5,least=Math.hypot(p.x-q.x,p.z-q.z);e<=d+3;e+=.5){const w=ahead(e),g=Math.hypot(w.x-q.x,w.z-q.z);if(g>=least)break;least=g;over=e}
        const upTo=stop!==null&&a.kind==='pedestrian'&&s+over>stop+HALF_LENGTH+WALKER_CLEAR?Math.max(d-FOLLOW,stop-s):d-FOLLOW;
        v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,upTo)),'road user');break;
      }
    }
    // A narrow place ahead with someone coming through: waited for short of it, where they can come by.
    const narrow=this.scene.narrowStop?.();
    if(narrow)v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,narrow.at-s-HALF_LENGTH-.2)),`narrow (${narrow.who})`);
    const cycleSpeeds=new Map<string,number>(),narrowRoom=!!this.scene.narrowStop;
    for(const q of this.scene.traffic?.()??[]){
      // (A cyclist, by its size: its speed now, to tell next step whether it is slowing.)
      const cycle=(q.halfWidth??.9)<.5&&(q.halfLength??2.2)<1.3,was=this.cycleSpeeds.get(q.id);
      if(cycle)cycleSpeeds.set(q.id,q.speed);
      if(Math.hypot(q.x-car.x,q.z-car.z)>50)continue;
      // A cyclist just ahead, stopping or stopped: held back behind, not passed close as it pulls up (Chelmsford 1,
      // pattern 14: passing one braking for a side road's mouth, the car stopped beside it a hand's width off).
      const qa=(q.x-car.x)*Math.sin(car.heading)-(q.z-car.z)*Math.cos(car.heading),qs=Math.abs((q.x-car.x)*Math.cos(car.heading)+(q.z-car.z)*Math.sin(car.heading));
      const cycleStopping=cycle&&qa>0&&qa<20&&qs<3&&(q.speed<.3||(q.speed<4&&was!==undefined&&q.speed<was-1e-3));
      // A cyclist ahead in the next lane, where the lanes come together further on: stayed behind, not raced to there. (Loughborough 1,
      // Ward's End: three lanes into one at the mini-roundabout, it passed one there and stood .24 m from it.)
      if(cycle&&qa>HALF_LENGTH&&qa<JOINS_WITHIN&&q.speed>.5&&Math.cos(q.heading-car.heading)>SAME_FACING){
        const near=HALF_WIDTH+(q.halfWidth??.3)+TRAFFIC_MARGIN,way=this.scene.trafficWay?.(q.id)??[];
        // (From each point of its way to the next, not the points alone: 6 m apart where a road parts in two, the car's way ran between them. Hendon 4,
        // Watford Way.)
        const meets=way.some((w,i)=>{
          if(Math.hypot(w.x-q.x,w.z-q.z)>JOINS_WITHIN)return false;
          const n=way[i+1]??w,lx=n.x-w.x,lz=n.z-w.z,long=lx*lx+lz*lz||1;
          for(let d=0;d<=45;d+=1.5){const p=ahead(d),t=Math.max(0,Math.min(1,((p.x-w.x)*lx+(p.z-w.z)*lz)/long));if(Math.hypot(w.x+lx*t-p.x,w.z+lz*t-p.z)<near)return true}
          return false;
        });
        if(meets)v=lim(v,Math.sqrt(q.speed*q.speed+2*BRAKING*Math.max(0,qa-HALF_LENGTH-(q.halfLength??.9)-TRAFFIC_GAP)),`traffic ${q.id}`);
      }
      // One met face to face, on its way back to make room: waited for. Followed back close behind, it never had the room in front
      // of it to tuck in, gave up and came forward again, one after another, for minutes (Plymouth 1, Belvedere 2).
      if(this.makesRoom(q,car))v=lim(v,0,`traffic ${q.id}`);
      // (Where it is, and where it will be in a second.)
      const other={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2};
      const letsBy=q.why==='letting learner by'&&q.speed<.1&&other.halfWidth>.6;
      const soon={...other,x:q.x+Math.sin(q.heading)*q.speed,z:q.z-Math.cos(q.heading)*q.speed};
      // (Not where it will be, for one behind the car's back going its way: that one keeps back by itself. A bus 20 m behind at 12.9 m/s was
      // beside the car a second on, and the car braked for it: Colchester 2, Fingringhoe Road. Unless the car is about to move out in front.)
      const from=(p:Vec2)=>Math.abs((p.x-q.x)*Math.cos(q.heading)+(p.z-q.z)*Math.sin(q.heading));
      const follows=-qa-other.halfLength>HALF_LENGTH&&Math.cos(q.heading-car.heading)>Math.cos(TURNING_ACROSS)&&![4,8,12].some(d=>from(ahead(d))<from(here)-MOVES_OUT);
      for(let d=0;d<=45;d+=1.5){
        const p=ahead(d),r=ahead(d+1);
        const me={x:p.x,z:p.z,heading:Math.atan2(r.x-p.x,-(r.z-p.z)),halfWidth:HALF_WIDTH+.25,halfLength:HALF_LENGTH};
        // (Turning across the car's way, as one pulling out of a side road in front of it: its body swings round, off the
        // straight line ahead of it, so it is kept further from.)
        // (Not one coming the other way in its lane.)
        const off=Math.abs(Math.atan2(Math.sin(q.heading-me.heading),Math.cos(q.heading-me.heading))),across=q.speed>.3&&off>TURNING_ACROSS&&off<Math.PI-TURNING_ACROSS;
        // (One coming the other way slowly or standing, waiting for the car on a narrow road: passed with more room, or
        // waited for, as the car eases out round parked cars.)
        // (Tucked in and standing to let the car by: with the room of any other, at a walking pace. Stood off from, it backed again, down
        // the whole street: Cambridge 1.)
        const slow=off>Math.PI-TURNING_ACROSS&&q.speed<1.5&&!(narrowRoom&&q.why==='waiting for learner'),lets=slow&&letsBy,oncoming=slow&&!lets;
        if(lets&&nearer(me,other,TRAFFIC_MARGIN+ONCOMING_ROOM))v=lim(v,Math.sqrt(WALKING_BY*WALKING_BY+2*BRAKING*d),`traffic ${q.id}`);
        const margin=TRAFFIC_MARGIN+(across?ACROSS_ROOM:0)+(oncoming?ONCOMING_ROOM:0)+(cycleStopping?CYCLE_STOPPING_ROOM:0);
        if(nearer(me,other,margin)||!follows&&nearer(me,soon,margin)){
          // (Stopped a car's length short of where it would touch; at once, where it already nearly does.)
          v=lim(v,Math.sqrt(2*BRAKING*Math.max(0,d-TRAFFIC_GAP)),`traffic ${q.id}`);
          break;
        }
      }
    }
    this.cycleSpeeds=cycleSpeeds;
    // (Held for a junction, the car comes up to its line all the same, where that is a little nearer: it is asked there.)
    const atLine=(room:number)=>Math.max(0,room,stop!==null&&stop-s-room<LINE_NEARER?stop-s-.2:0);
    // A mini-roundabout or roundabout on the way (one the car is not already on): given way to traffic on it, or coming
    // on to it, before going on. (One standing on it a while is waiting for the car, so is not waited for.)
    for(const j of this.scene.junctions?.()??[]){
      if(!within(j.x,j.z,42+j.radius))continue;
      if(j.ring){
        const held=ringGiveWay(j.ring,ahead,{x:car.x,z:car.z,halfLength:HALF_LENGTH},this.scene.traffic?.()??[],id=>(this.standing.get(id)??0)>=STANDING_WAITS);
        if(held)v=lim(v,Math.sqrt(2*BRAKING*atLine(held.at-HALF_LENGTH-1)),`junction busy (${held.by})`);
        continue;
      }
      if(Math.hypot(car.x-j.x,car.z-j.z)<j.radius+2)continue;
      let at=-1;
      for(let d=0;d<=40;d+=1.5){const p=ahead(d);if(Math.hypot(p.x-j.x,p.z-j.z)<j.radius+1){at=d;break}}
      if(at<0)continue;
      const busy=(this.scene.traffic?.()??[]).find(q=>{
        if(q.goingBy)return false;
        const d=Math.hypot(q.x-j.x,q.z-j.z);
        if(d<j.radius+1.5)return (this.standing.get(q.id)??0)<STANDING_WAITS;
        return d<j.radius+12&&q.speed>.5&&(Math.sin(q.heading)*(j.x-q.x)-Math.cos(q.heading)*(j.z-q.z))/d>.5;
      });
      if(busy)v=lim(v,Math.sqrt(2*BRAKING*atLine(at-HALF_LENGTH-1)),`junction busy (${busy.id})`);
    }
    // Traffic lights on the way: stopped for at red (and red and amber), and at amber unless too close to stop.
    // (The way's direction at the line, not the car's now: coming out of a turn, a line just beyond it is stopped for.)
    for(const st of this.scene.signals?.()??[]){
      if(st.state!=='amber')this.amberGo.delete(st.id);
      if(st.state==='green'||!within(st.lane.x,st.lane.z,63))continue;
      const line=lightLine(ahead,st);
      if(line===null)continue;
      const room=line-HALF_LENGTH-RED_BEHIND;
      // (At amber, decided once as it changes: on through if too close to stop then, otherwise stopped for, braking
      // gently; not stopping for it first, then too close to stop later, on into the red.)
      if(st.state==='amber'&&!this.amberGo.has(st.id))this.amberGo.set(st.id,room<car.speed*car.speed/6+1);
      if(!(st.state==='amber'&&this.amberGo.get(st.id)))v=lim(v,Math.max(Math.sqrt(2*BRAKING*Math.max(0,room-BRAKING_LATE)),Math.min(room,BRAKING_LATE)),'lights');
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
  /** The moment the car is there for though it stands a little short of its line (SHORT_FOR): as near as the one it is about leaves
   * room for, they held at their point until it has come. (Each stood waiting for the other for good: Chichester 2, the Oving Road
   * lights.) */
  private shortAt:StagePlace|null=null;
  /** Seconds the car has stood so, a moment. */
  private readonly shortStand=new Map<StagePlace,number>();
  /** Seconds the car has stood behind one of the route's own that is held for it. */
  private readonly stoodBehind=new Map<string,number>();
  /** How long (s) the everyday traffic may still cross in front of one of the route's own that stands held. */
  private readonly crossFor=new Map<string,number>();
  /** Whether the learner's car is held up behind everyday traffic while one of that stands off the way ahead of this one, held for the
   * learner's: each waited for the next until one was taken off the road (Bradford Heaton 1, Toller Lane: 100 s). */
  private standsOff(x:RunnerActor):boolean{
    if((x.speed??0)>=.05||!/traffic-\d/.test(this.heldBy))return false;
    const ahead=samples(x.path,x.travelled,x.travelled+CROSS_AHEAD);
    return (this.scene.traffic?.()??[]).some(q=>q.speed<.3&&/^kept off/.test(q.why??'')&&(this.standing.get(q.id)??0)>CROSS_STOOD&&ahead.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<CROSS_NEAR+(q.halfLength??CAR_HALF)));
  }
  private paceFor(c:ChallengeDef,stage:string,s:number,speed:number):void{
    if(c.passed)return;
    // (A stage with no road user to wait for, as an approach: the next stage's, already on its way.)
    const from=c.stages.findIndex(x=>x.id===stage);
    const place=c.stages.slice(Math.max(0,from)).map(x=>c.place[x.id]).find(q=>q?.when);
    if(!place?.when)return;
    const x=this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when!.actor);
    if(!x?.started||!def||!('pace' in x))return;
    const mark=this.mark(place),left=(this.pacedTo.get(place)??mark)-x.travelled,d=Math.max(0,this.s(place.pause.at)-s);
    if(def.kind!=='pedestrian'&&this.letsBy(c,place,s,def.id)){x.pace=0;return}
    // (Past its point, or the car already waiting at its line: the moment has come, so the road user comes on at its
    // own speed, released from any hold set while the car was still coming. Paced to the time left, it would ease ever
    // slower towards its point and never reach it; held, it would stand for good.)
    // (As the pause has it (`there`): stopped within 1.2 m of the line. Stopped a little further back, in a queue, it
    // creeps up the last of it first.)
    const hold=def.kind!=='pedestrian'?HOLD_SHORT:place.pause.kind==='stop'?HOLD_ON_FOOT:0;
    const short=place.pause.kind==='stop'&&speed<.05&&d<=SHORT_FOR&&left<hold&&this.heldBy==='road user'?(this.shortStand.get(place)??0)+1/60:0;
    this.shortStand.set(place,short);
    if(short>SHORT_STAND)this.shortAt=place;
    // (And not while an earlier question of the same stop is still to come, of this challenge or the one before.)
    const now=place===c.place[stage]&&(this.released||c===this.route.challenges[this.challenge]);
    const arrived=now&&place.pause.kind==='stop'&&speed<.05&&(d<=AT_LINE||this.shortAt===place);
    // (One coming up behind stays behind the learner's car until that is at its stop: with it held up on the way they rode on through it, stood
    // in front to be on time for it, and each waited for the other for good. Chelmsford 1, Hamlet Road.)
    if(def.kind!=='pedestrian'&&place.pause.kind==='stop'){
      const car=this.scene.car(),o=x.pose.position,b=pointAt(x.path,x.travelled+1),e=pointAt(x.path,x.travelled),l=Math.hypot(b.x-e.x,b.z-e.z)||1,ux=(b.x-e.x)/l,uz=(b.z-e.z)/l;
      x.behindLearner=!arrived&&left>0&&Math.sin(car.heading)*ux-Math.cos(car.heading)*uz>.5&&(car.x-o.x)*ux+(car.z-o.z)*uz>.3;
    }
    // (A car nearly at its point with the learner's not yet there, held up behind traffic: it stands and waits, rather than passing
    // the moment depicted before the car arrives. At a line, until the car has stopped there: braking its last metres to
    // the line, it is not yet there, and a road user let on would be past its point by the time it is.)
    // (Someone on foot stops in a step: held at the point itself, and only for a car stopping at a line. For one on
    // the move they are paced, not held: let go a moment before the car is there, from standing they would not cover
    // the last of it in time, and the moment would come only once the car had reached the line.)
    // (Someone on foot who has yet to step out goes up to the kerb as they walk, and waits there for the car to be near enough: out
    // in the road they walk on. Slowed instead, they dawdled across it, or stood in the middle.)
    const kerb=def.kind==='pedestrian'?x.kerb??null:null,onPavement=def.kind==='pedestrian'&&(kerb!==null||x.kerb===undefined&&x.travelled<KERB_WAIT);
    // (Nor off the kerb with an everyday car still between the learner's and them: it stood for them, the learner's behind it, and they
    // for the learner's, for good. Chesterfield 1, Highfield Road; South Yardley 1, Pierce Avenue.)
    // (On the move they set off as the last of those in front will be through by the time they are there. Setting off only once it was,
    // they were still on their way as the car stood at its line, and it was asked about them there: Wolverhampton 1, Letchworth 1.)
    const between=onPavement&&!arrived&&this.oneBetween(s,place),moving=between&&place.pause.kind==='moving'&&place===c.place[this.stage],front=moving?this.inFront(c,place,s):[];
    if(moving)this.footHeld=place;
    if(between&&!(front.length&&front.every(f=>!f.stands&&f.clear+FIRST_SPARE<=left/def.speed))){
      if(kerb!==null)x.waitAtKerb=true;else x.pace=0;
      // (Hardly moved yet: only standing there again, not setting off. A car that had turned in after they did stood there for them. South
      // Yardley 1, Pierce Avenue.)
      if(x.travelled<NOT_OFF){x.setTiming(1e9);x.reset();for(const k of [...this.started])if(k.endsWith(`/${def.id}`))this.started.delete(k)}
      return;
    }
    // (Nor someone on foot out in the road whom the car has waited for: on over to the pavement, not stood short of it.)
    const over=def.kind==='pedestrian'&&x.kerb===null&&c.stages.find(q=>c.place[q.id]===place)?.safe==='go';
    // (Nor one held there with the learner's car stood behind it, still well short of its stop: that waits for it to go on, it for the car to
    // come. After a while it goes on: no other last resort looks at one held so.)
    const waits=left<hold&&!over&&(place.pause.kind==='stop'?!arrived:d>3&&left>0),car=this.scene.car(),o=x.pose.position;
    if(waits&&def.kind!=='pedestrian'&&speed<.05&&this.heldBy==='road user'&&Math.hypot(o.x-car.x,o.z-car.z)<FOLLOW+HALF_LENGTH+2&&(o.x-car.x)*Math.sin(car.heading)-(o.z-car.z)*Math.cos(car.heading)>HALF_LENGTH)this.stoodBehind.set(def.id,(this.stoodBehind.get(def.id)??0)+1/60);
    if(waits&&(this.stoodBehind.get(def.id)??0)>WAIT_GIVE_UP){x.pace=null;return}
    if(waits){x.pace=0;return}
    if(left<=0||arrived){x.pace=null;return}
    // When the car is there: on the move, at its speed now; stopping at a line, braking gently (BRAKING) to it.
    const v=Math.max(speed,2),brake=v*v/(2*BRAKING);
    const eta=place.pause.kind==='moving'?d/v:d<=brake?2*d/v:(d-brake)/v+v/BRAKING;
    // (Someone on foot not yet off the kerb waits there while the car is held up well short of the junction: its
    // time to get there is unknown.)
    // (So does a car shown waiting at a junction, edging out.)
    if(kerb!==null&&kerb<this.mark(place)){
      // (The car standing at lights held red until they are out: they go. Each waited for the other for good: Durham 2, Lowes Barn Bank.)
      const forThem=speed<.5&&this.heldBy==='lights'&&place.lights!=='red'&&!!x.crossesAtLights&&!!c.lights&&Math.abs(this.s(c.lights)-s)<OWN_LIGHTS;
      x.waitAtKerb=!forThem&&(speed<.5&&d>15||eta+(place.pause.kind==='moving'?0:PACE_MARGIN)>(this.mark(place)-kerb)/def.speed+STEPPING_OUT);
      x.pace=null;return;
    }
    if((def.kind==='pedestrian'?x.travelled<KERB_WAIT&&x.kerb!==null:!!def.waits)&&speed<.5&&d>15){x.pace=0;return}
    // (Someone on foot not yet stepped off the kerb waits there, as people do, rather than crossing early.)
    // (A car shown waiting at a junction edges out as slowly as it needs to, as drivers do, rather than early.)
    const least=def.kind==='pedestrian'?(x.kerb===null?PACE_LEAST_IN_ROAD:onPavement?0:PACE_LEAST_ON_FOOT):def.waits?0:PACE_LEAST;
    // (There well before the car, however slowly they go, someone on foot stands at their point until it comes: eased on past it, they
    // were across and gone with the car still held up behind a queue. Gillingham 2, the Twydall zebra.)
    // (With everyday traffic ahead of the car they let it go by first, from the kerb, while there is time: in the road it stopped for
    // them, the car behind it, and they stood there for the car.)
    if(def.kind==='pedestrian'&&place.pause.kind==='moving'&&(left<STAND_AT_POINT||onPavement)){
      if(this.trafficBetween(s,place)?onPavement&&eta>left/def.speed+STEP_OFF:left<STAND_AT_POINT&&left<def.speed*least*(eta-(x.kerb===null?SOON:0))){x.pace=0;return}
    }
    // (No faster than it can stop from within HOLD_SHORT, should it be held there: a fast road user eased to its
    // least would slide past its point, and the moment would be lost.)
    // (On the move, there as the car is: the car does not wait.)
    x.pace=Math.max(Math.min(def.speed*least,PACE_HOLDABLE),Math.min(def.speed,left/(eta+(place.pause.kind==='moving'?0:PACE_MARGIN)+1e-3)));
    // (On the move behind everyday traffic, the car speeds up and slows again with it: a road user hurrying to keep up goes no faster than it can
    // slow from by its point. It slid 2.2 m past: Brentwood 1, Queen's Road, behind a cyclist.)
    if(def.kind!=='pedestrian'&&place.pause.kind==='moving'&&/^(?:behind|traffic) /.test(this.heldBy))x.pace=Math.min(x.pace,Math.sqrt((def.speed*least)**2+2*EASE*left));
    // (Held up short of its line, how long is unknown: one still to come round a roundabout stands at its own line meanwhile, as drivers do.
    // Held where it meets the car it stood on the circle, everyday traffic piled up behind it. Brentwood 3, the Queen's Road roundabout.)
    // (So it is behind an everyday car still to go in: that would not go near the one standing on the circle for the learner, and each waited
    // for the other, 130 s. Newry 1, the Crieve roundabout; Barrow 1, Schneider Square.)
    if(def.kind!=='pedestrian'&&place.pause.kind==='stop'){
      const room=this.ringLine(place,x.path,mark)-x.travelled,held=d>AT_LINE&&(speed<HELD_UP||this.heldBy.startsWith('traffic ')&&(this.atRing.has(place)||this.oneBetween(s,place)));
      if(room>-.3&&held&&(this.atRing.get(place)??0)<LET_BY){
        const most=Math.sqrt(2*EASE*Math.max(0,room));
        this.atRing.set(place,(this.atRing.get(place)??0)+(most<.6?1/60:0));
        x.pace=most<.3?0:Math.min(x.pace,most);return;
      }
    }
    // (The car stood just short of its line, for traffic already on the roundabout: how long is unknown, so the road user slows to stand
    // where it is held. Timed as if the car were rolling up, it came on at full speed and was past its point: Hendon 2, Grantham Somerby 1.)
    // (And from when it slows for them: begun only once the car stood, a road user at full speed slid past where it is held. Dumbarton 1,
    // the end of Main Street: 2 m past its point.)
    if(hold===HOLD_SHORT&&place.pause.kind==='stop'&&(speed<.5||speed<SLOWED&&d>AT_LINE&&this.heldBy.startsWith('traffic '))){const most=Math.sqrt(2*EASE*Math.max(0,left-hold));x.pace=most<.3?0:Math.min(x.pace,most)}
  }

  /** Seconds the road user of a moment has stood at the line of a roundabout for the learner's car, held up. */
  private readonly atRing=new Map<StagePlace,number>();
  private readonly ringLines=new Map<StagePlace,number>();
  /** How far along its way (metres) the road user of a moment stands with its nose at the line of the roundabout its point is on; none: -Infinity. */
  private ringLine(place:StagePlace,path:readonly Vec2[],mark:number):number{
    const known=this.ringLines.get(place);if(known!==undefined)return known;
    const at=pointAt(path,mark),ring=(this.scene.junctions?.()??[]).find(j=>j.ring&&onRing(j.ring,at,1))?.ring;
    let on=mark;while(ring&&on>0&&onRing(ring,pointAt(path,on),.5))on-=.5;
    const line=ring&&on>0?on-HALF_LENGTH-SHORT_OF_RING:-Infinity;
    this.ringLines.set(place,line);
    return line;
  }

  /**
   * With one of the route's own on wheels slowed, or held, for the learner, the one to come after it is slowed with it, and stays as far behind as it
   * was: behind it on the same way (the second closed up to the one held, and drove into the learner's car just after "clear": Brentwood 2, Kavanaghs
   * Road, the red car and the blue van), or from the other side, asked about next (it had gone by, so all three were asked at once, and the first came
   * at the learner told to go. Gillingham 1, Isleworth 1, Hendon 2, leaving the test centre).
   */
  private holdTogether():void{
    const on=this.route.actors.flatMap(a=>{const x=a.kind==='pedestrian'||a.waits?undefined:this.scene.actor(a.id);return x?.started&&x.present!==false&&'pace' in x?[{id:a.id,x}]:[]});
    if(on.length<2)return;
    for(const {id,x:y} of on)for(const {id:first,x} of on){
      if(first===id)continue;
      const gap=this.behindBy(first,x,id,y),key=`${id}/${first}`;
      if(gap===null)continue;
      const apart=this.apart.get(key)??gap;this.apart.set(key,apart);
      if(x.pace===null||x.pace===undefined)continue;
      const most=x.pace+Math.sqrt(2*EASE*Math.max(0,gap-apart));
      y.pace=Math.min(y.pace??Infinity,most<.3?0:most);
    }
  }
  /** How far the second is behind the first (metres): on the same way, or, asked about after it in the same question, to go to its point than that one
   * to its own. Null: neither, or the first has got to its point. */
  private behindBy(first:string,x:RunnerActor,second:string,y:RunnerActor):number|null{
    const p=x.pose.position,at=along(y.path,p),q=pointAt(y.path,at);
    if(at>y.travelled&&Math.hypot(q.x-p.x,q.z-p.z)<SAME_WAY)return at-y.travelled;
    for(const c of this.inHand()){
      const asked=c.stages.map(st=>c.place[st.id]).filter(pl=>pl?.when),i=asked.findIndex(pl=>pl!.when!.actor===first),j=asked.findIndex(pl=>pl!.when!.actor===second);
      if(i<0||j<=i)continue;
      const left=this.mark(asked[i]!)-x.travelled;
      if(left>0)return this.mark(asked[j]!)-y.travelled-left;
    }
    return null;
  }
  /** How far one of the route's own was behind another when both were on their way (metres). */
  private readonly apart=new Map<string,number>();
  /** The route's own on wheels, but the one asked about, as everyday traffic is looked at (comingNear.ts). */
  private ownComing(about:string|undefined):Passer[]{
    return this.route.actors.flatMap(a=>{
      const x=a.kind==='pedestrian'||a.id===about?undefined:this.scene.actor(a.id);
      if(!x?.started||x.present===false)return [];
      const way=samples(x.path,x.travelled,x.travelled+OWN_REACH),to=way[1]??way[0],p=x.pose.position;
      return to?[{id:a.id,x:p.x,z:p.z,heading:Math.atan2(to.x-p.x,p.z-to.z),speed:x.speed??0,halfLength:x.size?.halfLength??HALF_LENGTH,way}]:[];
    });
  }

  /**
   * A road user on wheels whose moments are over goes on as traffic does: no faster than it can stop behind whoever is on its way.
   * (It kept to its path at its own speed, into the back of a car at red lights: Chesterfield 1, the way out of the Sheffield Road
   * roundabout.)
   */
  private behindTraffic():void{
    const all=this.scene.traffic?.()??[],car=this.scene.car();
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(a.kind==='pedestrian'||!x?.started||x.present===false||!('pace' in x)||x.travelled<=this.lastMark(a.id))continue;
      const own=a.kind==='cyclist'?.9:HALF_LENGTH,wide=a.kind==='cyclist'?.3:.9,way=samples(x.path,x.travelled+own,x.travelled+own+BEHIND_REACH);
      // (The learner's car too, in front and going their way: ridden up to at the lights, it had the cyclist through its side. Exeter 1,
      // Hennock Road. Level with them it is not waited for: it waits for them.)
      const b=way[1],o=x.pose.position,l=b?Math.hypot(b.x-o.x,b.z-o.z)||1:1,ux=b?(b.x-o.x)/l:0,uz=b?(b.z-o.z)/l:0;
      x.behindLearner=Math.sin(car.heading)*ux-Math.cos(car.heading)*uz>.5&&(car.x-o.x)*ux+(car.z-o.z)*uz>.3;
      for(const q of all){
        const i=way.findIndex(p=>Math.hypot(p.x-q.x,p.z-q.z)<(q.halfLength??HALF_LENGTH)+.5);
        if(i<0)continue;
        // (Its middle that near the way, or its body over it: one in the other lane is no matter.)
        const from=way[Math.max(0,i-1)]!,to=way[Math.min(way.length-1,i+1)]!,l=Math.hypot(to.x-from.x,to.z-from.z)||1,fx=(to.x-from.x)/l,fz=(to.z-from.z)/l;
        const cos=Math.sin(q.heading)*fx-Math.cos(q.heading)*fz,reach=Math.abs(cos)*(q.halfWidth??.9)+Math.sqrt(Math.max(0,1-cos*cos))*(q.halfLength??HALF_LENGTH);
        if(!way.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<wide+reach+.2))continue;
        // (Never quite nothing: that is one held for its moment, which nobody makes room for.)
        x.pace=Math.min(x.pace??Infinity,Math.max(.01,q.speed*cos+Math.sqrt(2*BEHIND_BRAKE*Math.max(0,i-BEHIND_GAP))));
      }
    }
  }
  /** How far along its way a road user's last moment is (metres); it has none: 0. */
  private lastMark(id:string):number{
    let to=this.lastMarks.get(id);
    if(to===undefined){to=Math.max(0,...this.route.challenges.flatMap(c=>Object.values(c.place)).filter(p=>p.when?.actor===id).map(p=>this.mark(p)));this.lastMarks.set(id,to)}
    return to;
  }
  private readonly lastMarks=new Map<string,number>();

  /** Whether everyday traffic is on the car's way between it and somewhere further on (path metres), and going on there: not one
   * waiting at red lights, nor one standing off the junction for the car to go through first (Knaresborough 1, York Road). */
  private oneBetween(s:number,place:StagePlace):boolean{
    const way=samples(this.path,s+HALF_LENGTH,this.metAt(place));
    const all=this.scene.traffic?.()??[],atRed=(id:string)=>all.find(o=>o.id===this.queueOf(id).at(-1))?.why==='lights';
    return all.some(q=>way.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<LEARNER_BESIDE)&&!atRed(q.id)&&!(q.speed<.3&&q.why==='junction kept clear')&&!this.standsFor(place,q));
  }
  /** Whether one of the everyday traffic stands for the someone on foot a question waits for, near them and not in their way: they walk on,
   * so that it can go. (A bus whose turn would sweep over them at the kerb stood for them, and they for it, 30 s, the car at its line by
   * then: Knaresborough 1, York Road. Only one that would touch them if it moved: one that waits short of their way goes once they are
   * over, and they were 5 m past their place as the question came. Tottenham 1, Wilbury Way.) */
  private standsFor(place:StagePlace,q:ReturnType<NonNullable<RunnerScene['traffic']>>[number]):boolean{
    const who=place.when!.actor,x=this.scene.actor(who),why=q.why??'';
    if(!x?.path||q.speed>=.5||why!=='kept off'&&why.match(/^kept off \((?:blocked by|facing|crossing|waiting for) (\S+?)\)$/)?.[1]!==who)return false;
    const half=q.halfLength??CAR_HALF,body={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??HALF_WIDTH,halfLength:half};
    const gaps=[0,1,2,3,4,5].map(d=>{const p=pointAt(x.path!,x.travelled+d);return boxGap({x:p.x,z:p.z,heading:0,halfWidth:.3,halfLength:.3},body)});
    return Math.min(...gaps)>=.2&&gaps[0]!<STANDS_NEAR;
  }
  /** Where on its way the car comes to whoever a moment is about (path metres), from where it is asked on. (The nearest of the whole
   * way was on the way back, over the same crossing: any car on the 1.9 km between kept them at the kerb, and the learner's at the
   * line, for good. Kettering 1, Pytchley Road; Pontefract 1, Colorado Way.) */
  private metAt(place:StagePlace):number{
    let at=this.mets.get(place);
    if(at===undefined){
      const from=this.s(place.pause.at),p=place.when!.at;let near=Infinity;at=from;
      samples(this.path,from,from+FIRST_REACH).forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<near){near=d;at=from+i}});
      this.mets.set(place,at);
    }
    return at;
  }
  private readonly mets=new Map<StagePlace,number>();
  /** Whether any everyday traffic is on the car's way between it and here. */
  private trafficBetween(s:number,place:StagePlace):boolean{
    const p=place.when!.at,car=this.scene.car(),far=Math.hypot(p.x-car.x,p.z-car.z),near=(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-car.x,q.z-car.z)<far+2);
    if(!near.length)return false;
    const way=samples(this.path,s+HALF_LENGTH,this.metAt(place));
    return near.some(q=>way.some(w=>Math.hypot(w.x-q.x,w.z-q.z)<ON_WAY));
  }

  /** At each stop line now at amber: whether the car was too close to stop when it changed (on through). */
  private readonly amberGo=new Map<string,boolean>();
  /** Seconds each of the route's road users has stood (started, not held, not at its path's end). */
  private readonly actorStand=new Map<string,number>();
  /** How far along its way each was as it came to a stand (metres). */
  private readonly actorFrom=new Map<string,number>();
  /** Seconds stood on the way back, short of the end (BACK_STAND). */
  private backStand=0;
  /** Backing up to here (path metres) to make room, or null. */
  private backTo:number|null=null;

  /** Anything just behind the car (the way it would back): a road user, background traffic. */
  private blockedBehind(s:number):boolean{
    const others=[...(this.scene.traffic?.()??[]).map(q=>({x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2})),
      ...this.route.actors.flatMap(a=>{const x=this.scene.actor(a.id);return x?.started?[{x:x.pose.position.x,z:x.pose.position.z,heading:0,halfWidth:1.2,halfLength:2.4}]:[]})];
    for(let d=1;d<=4;d+=1){
      const p=this.assist.pointAt(s-d),r=this.assist.pointAt(s-d+1);
      const me={x:p.x,z:p.z,heading:Math.atan2(r.x-p.x,-(r.z-p.z)),halfWidth:HALF_WIDTH+.2,halfLength:HALF_LENGTH};
      if(others.some(o=>nearer(me,o,.3)))return true;
    }
    return false;
  }
  /** Seconds each has stood blocked by, facing or crossing one of the route's own. */
  private readonly forActor=new Map<string,number>();
  /** Seconds each background road user has stood still (one standing on a junction a while is waiting for the car). */
  private readonly standing=new Map<string,number>();
  private readonly standAt=new Map<string,{x:number;z:number}>();

  /** How long the car has stood held by everyday traffic (seconds), whoever holds it and backing up and rolling on and all,
   * until it is STOOD_BY metres on from where it first stood (path metres); and what has been done about it since. */
  private readonly jam=new Jam();
  private stoodAt:number|null=null;
  private backs=0;
  /** How long of the stand was in a queue at red lights (seconds). */
  private atRed=0;
  /** The one backing for the car: where it was last seen to move, and for how long it has stood there since (seconds). */
  private backer={id:'',x:0,z:0,stood:0};
  /** Whether this one, met face to face, is on its way back to make room. (Standing a while, it can get no further: then no longer.) */
  private makesRoom(q:{id:string;x:number;z:number;heading:number;why?:string},car:{x:number;z:number;heading:number}):boolean{
    const ahead=(q.x-car.x)*Math.sin(car.heading)-(q.z-car.z)*Math.cos(car.heading),b=this.backer;
    if(q.why!=='backing for learner'||ahead<0||ahead>MAKES_ROOM||Math.cos(q.heading-car.heading)>-.5)return false;
    if(b.id!==q.id||Math.hypot(q.x-b.x,q.z-b.z)>.3)this.backer={id:q.id,x:q.x,z:q.z,stood:0};else b.stood+=1/60;
    return this.backer.stood<NO_FURTHER;
  }
  /** Seconds held by one standing for the car, whichever, just now. */
  private faceToFace=0;
  private wavedOn=new Set<string>();
  /**
   * Everyday traffic in the way is asked to make way (`by`: for the route's own road user it holds up). It is taken off where the
   * learner sees it only when the car has got nowhere so long that it would stand over JAM_AFTER otherwise: one gone in view looks
   * broken.
   */
  private makeWay(id:string,by?:string):void{this.scene.retire?.(id,lastSeconds(this.nowhere),by)}
  /** Seconds the car has got no further than STOOD_BY metres, whatever holds it, and from where (path metres). */
  private nowhere=0;
  private nowhereFrom=-Infinity;
  /** Long held at a narrow place by one coming through after another: the next ones wait for the car. */
  private stream=false;
  private readonly streamed=new Set<string>();
  private moved():void{this.jam.over();this.stream=false;this.streamed.clear();this.backs=0;this.atRed=0;this.wavedOn.clear()}

  /**
   * Held by everyday traffic a long while: ever stronger ways out, so the test never stands still for good. Counted from
   * when the car stopped, whoever holds it (counted for each in turn, a stream of them on a narrow street, each holding it
   * a while, began the count again and the car stood there for minutes: Oban 1, Lynn Road).
   */
  private lastResorts():void{
    // (Its own backing up to make room gets it nowhere: counted from the start again by that, it stood 68 s. Fraserburgh 1.)
    if(this.carS()>this.nowhereFrom+STOOD_BY||this.carS()<this.nowhereFrom-STOOD_BY-BACKS*BACK_DISTANCE){this.nowhereFrom=this.carS();this.nowhere=0}else this.nowhere+=1/60;
    const car=this.scene.car(),s=this.carS(),traffic=this.scene.traffic?.()??[],find=(id:string|undefined)=>traffic.find(q=>q.id===id);
    // (On its way: having backed to make room, it is no further on.)
    if(this.stoodAt===null||s>this.stoodAt+STOOD_BY){this.stoodAt=s;this.moved()}
    const held=/^(?:traffic|narrow|junction busy) \(?([^\s)]+)\)?$/.exec(this.heldBy)?.[1]??'';
    if(!held&&this.backTo===null||car.speed>1)return;
    // (Queued at red lights: they change in time. Not for ever: held red by those kept green for the car, they never do,
    // and the one at the line turns off.)
    let ahead=held;
    for(let k=0;k<6;k++){const why=find(ahead)?.why??'';if(why==='lights'){this.atRed+=1/60;if(this.atRed>JAM_AFTER-RETIRE_AGAIN+this.jam.asked*RETIRE_AGAIN){this.jam.asked++;this.makeWay(ahead)}return}const next=/^behind (\S+)$/.exec(why)?.[1];if(!next)break;ahead=next}
    this.jam.stood+=1/60;
    if(!held)return;
    // (On the move, going by: not those it stands face to face with.)
    if((find(held)?.speed??0)>.5)this.streamed.add(held);
    if(this.jam.stood>STREAM_LONG&&(this.heldBy.startsWith('narrow ')||this.streamed.size>=STREAM_OF))this.stream=true;
    const why=find(held)?.why??'',forCar=why.includes('learner');
    // One waiting in turn for the car is waved on. (Or short of a junction kept clear for it, the car behind: it goes on ahead of the
    // car. Each waited for the other, 25 s: Gillingham 2, Twydall Lane.)
    if((forCar||why==='junction kept clear')&&this.jam.stood>WAVE_AFTER&&!this.wavedOn.has(held)){this.scene.waveOn?.(held);this.wavedOn.add(held)}
    // Still face to face a while later (it cannot get by either): the car backs up a little to make room.
    this.faceToFace=forCar&&!(this.backer.id===held&&why==='backing for learner'&&this.backer.stood<NO_FURTHER)&&this.heldBy.startsWith('traffic ')?this.faceToFace+1/60:0;
    if(this.faceToFace>BACK_FACED&&this.jam.stood>BACK_AFTER*(this.backs+1)&&this.backs<BACKS){
      this.scene.waveOn?.(held);this.backs++;this.backTo=this.carS()-BACK_DISTANCE;
      this.assist.setReversePath(Array.from({length:BACK_DISTANCE+BACK_BEYOND+1},(_,d)=>this.assist.pointAt(s-d)));
    }
    // Longer still (no room behind to back into either): the one at the head of the jam makes way or turns off.
    const who=this.jam.next(held,id=>headOf(id,x=>{const q=find(x);return q&&(q.why??'')}));
    if(who!==null)this.makeWay(who);
  }

  /**
   * The way of the road user the next question waits for, from where it is to its point, is its own: everyday traffic on it ahead of
   * it is taken off where the learner does not see it, and goes on out of it where they do. Behind one that stood, or crept, it
   * came late or never, the learner's car standing at its line for it (Bradford Heaton 1: 81 s; Rotherham 1: 108 s).
   */
  private clearWay():void{
    // (One taken off comes back elsewhere, another car to the learner: asked again if it is in the way there. Chertsey 2, The Knoll.)
    if(this.sentOff.size)for(const q of this.scene.traffic?.()??[]){
      const last=this.sentOff.get(q.id);
      if(last&&Math.hypot(q.x-last.x,q.z-last.z)>CAME_BACK)this.sentOff.delete(q.id);else if(last){last.x=q.x;last.z=q.z}
    }
    if(this.wayAge++%WAY_EVERY)return;
    const zones=this.inHand().flatMap(h=>h.quiet),car=this.scene.car(),places=this.toCome();
    for(const place of places){
      const id=place?.when?.actor,x=id?this.scene.actor(id):undefined,def=this.route.actors.find(a=>a.id===id);
      if(!place||!x||x.started&&x.present===false||!def||def.kind==='pedestrian')continue;
      // (Before it sets off too, where the learner does not see: left there until it had, one waiting short of the circle was in sight by
      // then, and went into it just ahead of the question's own. East Kilbride 1, West Mains; Chertsey 2, The Knoll.)
      const to=this.mark(place)+WAY_PAST,from=x.started?x.travelled+3:0;
      if(from-3>=to)continue;
      // (The question's own come to a stand behind everyday cars kept short of the circle, and the learner's car at its line for that one: asked
      // once, long before, or only the first of them, they were kept there still. From then on those on its way go through, one after
      // another. Belvedere 2, Brook Street, 73 s; Grangemouth 1, Earl's Road, 79 s, a cyclist from behind the car at the kerb.)
      if(x.started&&car.speed<.05&&x.pace!==0&&(x.speed??CREEPS)<CREEPS&&x.travelled>WELL_ON)this.goThrough=place;
      for(const q of this.scene.traffic?.()??[]){
        const seen=Math.hypot(q.x-car.x,q.z-car.z)<this.sight(q);
        if(this.goThrough===place&&q.why==='junction kept clear'&&samples(x.path,from,to).some(p=>Math.hypot(p.x-q.x,p.z-q.z)<WAY_BESIDE)){this.scene.waveOn?.(q.id);continue}
        if(!x.started&&seen)continue;
        // (One already asked, in the learner's sight, drove on and has stopped again with its nose in the way: taken off out of it.)
        const nose=x.started&&!seen&&this.noseIn(q,def.id,samples(x.path,from,Math.min(to,x.travelled+NOSE_AHEAD)));
        if(!nose&&(this.sentOff.has(q.id)||!samples(x.path,from,to).some(p=>Math.hypot(p.x-q.x,p.z-q.z)<WAY_BESIDE)))continue;
        // (In a mirror, a little way behind the car: later, once it is not. Nobody sees one go.)
        if(this.inMirror(q))continue;
        // (Nor one in sight coming to a circle kept clear: waved on, it went in, and was there at the question. Chertsey 2, the Knoll
        // Road roundabout.)
        const edge=Math.min(...zones.map(z=>Math.hypot(q.x-z.x,q.z-z.z)-z.radius));
        if(edge>0&&edge<KEPT_SHORT&&Math.hypot(q.x-car.x,q.z-car.z)<this.sight(q))continue;
        this.sentOff.set(q.id,{x:q.x,z:q.z});this.scene.retire?.(q.id,false);
      }
    }
  }
  /** The moment whose own road user has come to a stand behind everyday cars kept short of a circle. */
  private goThrough:StagePlace|null=null;
  /** Stood giving way to a road user (`id`) with its nose in that one's way: a queue came out across Scotchman Road one after another,
   * each stopping for the car the question waits for and that car for it (Bradford Heaton 1: 38 s at the line). */
  private noseIn(q:ReturnType<NonNullable<RunnerScene['traffic']>>[number],id:string,way:readonly Vec2[]):boolean{
    if(q.speed>=.5||(this.standing.get(q.id)??0)<=NOSE_IN||!q.why?.includes(`crossing ${id}`))return false;
    const body={x:q.x,z:q.z,heading:q.heading,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2};
    return way.some((p,i)=>{const n=way[i+1];return !!n&&nearer({x:p.x,z:p.z,heading:Math.atan2(n.x-p.x,p.z-n.z),halfWidth:HALF_WIDTH,halfLength:.5},body,.2)});
  }
  /** Every moment still to come, of the challenges in hand: the first of the next one is often an approach that names nobody, and
   * the one it is about was not looked for until the car was there. */
  private toCome():StagePlace[]{
    if(this.ending)return [];
    const now=this.route.challenges[this.challenge],first=now?.stages.findIndex(x=>x.id===this.stage)??0;
    return [...(now&&!this.released?[now]:[]),...this.inHand().filter(h=>this.route.challenges.indexOf(h)>this.challenge)]
      .flatMap(h=>h.stages.slice(h===now?Math.max(0,first):0).map(x=>h.place[x.id]).filter(p=>p!==undefined));
  }
  /** Everyday traffic that has come to a stand in a circle to be kept clear (at lights that changed as it came, at its own line)
   * goes before the learner is near enough to see it: there it stood as the question was asked (Chelmsford 2, Waterhouse Lane). */
  private clearCircles():void{
    if(this.wayAge%WAY_EVERY||this.ending)return;
    const car=this.scene.car(),zones=this.inHand().flatMap(c=>c.quiet);
    if(!zones.length)return;
    for(const q of this.scene.traffic?.()??[])
      if(!q.goingBy&&(this.standing.get(q.id)??0)>STOOD_THERE&&Math.hypot(q.x-car.x,q.z-car.z)>this.sight(q)&&zones.some(z=>Math.hypot(q.x-z.x,q.z-z.z)<z.radius))this.makeWay(q.id);
  }
  /** Behind the learner's car, near enough to be seen in its mirrors but not otherwise. */
  private inMirror(q:Vec2):boolean{
    const car=this.scene.car(),d=Math.hypot(q.x-car.x,q.z-car.z);
    return d>=30&&d<IN_MIRROR&&!this.isAheadOf(q);
  }
  /** Within 75 degrees of straight ahead of the learner's car, as Traffic sees it. */
  private isAheadOf(q:Vec2):boolean{
    const car=this.scene.car(),dx=q.x-car.x,dz=q.z-car.z;
    return dx*Math.sin(car.heading)-dz*Math.cos(car.heading)>Math.hypot(dx,dz)*Math.cos(75*Math.PI/180);
  }
  /** How far off the learner sees traffic, there (metres): ahead, as Traffic has it; behind, in the mirrors. */
  private sight(q:Vec2):number{return this.isAheadOf(q)?IN_SIGHT:IN_MIRROR}
  private wayAge=0;
  /** Everyday traffic sent off the way of a road user already: once each (but out of the learner's sight), so that none goes in view. */
  private readonly sentOff=new Map<string,Vec2>();

  /** Whether a question still to come before a roundabout tells the learner to follow the road ahead: the car's own signal on the way in
   * waits until it is answered. (Ipswich 1, Central Avenue: "follow the road ahead" for someone crossing, and the left lamp flashing.)
   * `signals`: or one that asks for a signal, as before a turn the car makes by itself. */
  private aheadFirst(on:number,signals=false):boolean{
    return this.route.challenges.slice(this.challenge+(this.released?1:0),this.only===null?undefined:this.challenge+1)
      .some(c=>c.stages.some(q=>{if(!FOLLOWS_ROAD.test(c.instruction)&&!(signals&&asksSignal(q)))return false;const at=this.s(c.place[q.id]!.pause.at);return at<on&&at>=this.carS()-AT_LINE}));
  }

  /** Once a simulation step (after the car and the road users have moved). */
  update():void{
    if(this.phase!=='drive')return;
    this.steps++;
    // At a roundabout: the signal for its exit on the way in; past the exit before its own, left; and off once the car has
    // left (LEAVE_OFF metres on).
    {
      const s=this.carS(),over=this.offAt!==null&&s>=this.offAt;
      const k=this.leaves.findIndex(l=>s>=l.from&&s<l.to&&!(l.on!==undefined&&this.aheadFirst(l.on))&&!(l.turn!==undefined&&(this.chosen&&!over||this.aheadFirst(l.turn,true))));
      if(k>=0&&k!==this.leaving){this.scene.setSignal(this.leaves[k]!.side);if(this.leaves[k]!.turn!==undefined){this.offAt=null;this.chosen=false}}
      else if(k<0&&(this.leaving>=0||over)){this.scene.setSignal('off');this.offAt=null;this.chosen=false}
      this.leaving=k;
    }
    // (Standing: not 2 m from where it was, creeping to and fro or not.)
    for(const q of this.scene.traffic?.()??[]){
      const at=this.standAt.get(q.id);
      if(!at||Math.hypot(q.x-at.x,q.z-at.z)>2){this.standAt.set(q.id,{x:q.x,z:q.z});this.standing.set(q.id,0)}
      else this.standing.set(q.id,(this.standing.get(q.id)??0)+1/60);
    }
    this.lastResorts();
    this.clearCircles();this.clearWay();
    // A background road user stood a while blocked by, face to face with, or waiting to cross one of the route's own
    // (each waiting for the other, as on a narrow road or across a junction): it turns off, so the moment depicted still
    // comes.
    for(const q of this.scene.traffic?.()??[]){
      const m=q.why?.match(/^(?:blocked by|facing|crossing) (\S+)/);
      // (Stood for that, not for anything else before: a cyclist kept short of a circle kept clear, with the question's own just going
      // by, was waved on into it, and was beside the car at the question. Glasgow Anniesland 1, Southbrae Drive.)
      const t=m&&this.route.actors.some(a=>a.id===m[1])&&q.speed<ACTOR_CREEP?(this.forActor.get(q.id)??0)+1/60:0;
      this.forActor.set(q.id,t>ACTOR_KNOT?0:t);
      if(t>ACTOR_KNOT)this.makeWay(q.id,m![1]);
    }
    // And the other way about: one of the route's own stood a while behind a background road user standing just ahead
    // on its way (that one waiting for the car, the car for it): the background one turns off, so the moment comes
    // rather than the test standing for good. (Not one the runner holds short of its point, nor one at its path's end.)
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      // (One that creeps up a few centimetres now and then is stood all the same: Guildford 1, Old Farm Road, 375 s.)
      if(!x?.started||x.present===false||x.pace===0||(x.speed??1)>ACTOR_CREEP||x.travelled>=along(x.path,x.path.at(-1)!)-1){this.actorStand.delete(a.id);this.actorFrom.delete(a.id);continue}
      if(x.travelled>(this.actorFrom.get(a.id)??-Infinity)+ACTOR_CREEP){this.actorFrom.set(a.id,x.travelled);this.actorStand.delete(a.id)}
      const t=(this.actorStand.get(a.id)??0)+1/60;this.actorStand.set(a.id,t);
      if(t<ACTOR_KNOT)continue;
      const p=x.pose.position,i=Math.max(1,x.path.findIndex((_,k)=>k>0&&along(x.path,x.path[k]!)>x.travelled)),u=x.path[i]!,v=x.path[i-1]!;
      const dl=Math.hypot(u.x-v.x,u.z-v.z)||1,dx=(u.x-v.x)/dl,dz=(u.z-v.z)/dl;
      // (Further on, only on its own way. Nose to nose on a narrow road, the one it stood for was 12.06 m off, and the learner's car, behind
      // it, stood there for good: Cardiff Llanishen 4, Parc Tŷ Glas.)
      const far=samples(x.path,x.travelled,x.travelled+Math.min(KNOT_FAR,KNOT_REACH+t-ACTOR_KNOT)),onWay=(q:Vec2)=>t>ACTOR_KNOT+1&&far.some(w=>Math.hypot(w.x-q.x,w.z-q.z)<GONE_NEAR);
      // (Any of it, from tail to nose: a bus whose middle had passed stood with its tail across the way of one, and the car behind that
      // one for 17 minutes. Larne 1, Antiville Road.)
      const ahead=(this.scene.traffic?.()??[]).filter(q=>q.speed<.5&&(Math.hypot(q.x-p.x,q.z-p.z)<KNOT_REACH||onWay(q))&&(q.x-p.x)*dx+(q.z-p.z)*dz+Math.abs(Math.sin(q.heading)*dx-Math.cos(q.heading)*dz)*(q.halfLength??0)>0);
      // (The one at the head of the queue, which holds the others; at red lights, the one just ahead.)
      const all=this.scene.traffic?.()??[],heads=ahead.map(q=>{const head=this.queueOf(q.id).at(-1)!;return all.find(o=>o.id===head)?.why==='lights'?q.id:head});
      for(const id of new Set(heads))this.makeWay(id,a.id);
      if(ahead.length)this.actorStand.set(a.id,0);
    }
    const car=this.scene.car(),s=this.carS();
    // Paced: the road user the stage in hand waits for, and that of the next challenge's first stage (already on its
    // way while this one finishes).
    for(const a of this.route.actors){const x=this.scene.actor(a.id);if(x&&'pace' in x)x.pace=null;if(x&&'waitAtKerb' in x)x.waitAtKerb=false;if(x&&'letsCross' in x)x.letsCross=false}
    if(!this.ending){
      const c=this.route.challenges[this.challenge];
      if(c&&!this.released)this.paceFor(c,this.stage,s,car.speed);
      for(const n of this.inHand())if(this.route.challenges.indexOf(n)>this.challenge)this.paceFor(n,n.stages[0]!.id,s,car.speed);
      for(const a of this.route.actors){
        const x=a.kind==='pedestrian'?undefined:this.scene.actor(a.id);
        if(!x?.started||x.pace!==0||!('letsCross' in x))continue;
        if(car.speed<.5&&this.standsOff(x))this.crossFor.set(a.id,LET_BY);
        const left=this.crossFor.get(a.id)??0;
        if(left>0){this.crossFor.set(a.id,left-1/60);x.letsCross=true}
      }
    }
    this.holdTogether();
    this.behindTraffic();
    this.showWaiting();
    this.holdLights();
    // At the end of the route: pulled up at its end, or stood a moment short of it (behind traffic there).
    if(this.ending){
      // (Stood a while on the way back, short of the end, boxed in by traffic in a big junction: the traffic round the car
      // turns off, rather than the car standing there for good. Nothing is being judged.)
      this.backStand=car.speed<.05&&this.endS()-s>END_REACH?this.backStand+1/60:0;
      if(this.backStand>BACK_STAND){
        for(const q of this.scene.traffic?.()??[])if(Math.hypot(q.x-car.x,q.z-car.z)<BACK_CLEAR)this.makeWay(q.id);
        this.backStand=0;
      }
      this.endWait=car.speed<.05?this.endWait+1/60:0;
      const end=this.endS();
      if(car.speed<.05&&(s>=end-1||s>=end-END_REACH&&this.endWait>END_WAIT))this.finish();
      return;
    }
    const c=this.route.challenges[this.challenge];
    if(!c){this.ending=true;return}
    this.amberFor=!this.released&&c.lights&&this.shows(c)==='amber'?this.amberFor+1/60:0;
    if(this.said<this.challenge&&s>=this.sayS(c)){this.said=this.challenge;this.scene.say(c.instruction)}
    // Road users set going: the challenge's, and those of the next one in hand (already on their way while this one
    // finishes, where junctions come close together).
    for(const ch of new Set([c,...this.inHand()]))for(const st of ch.starts){
      const key=`${ch.id}/${st.actor}`;
      // (Not while a question at the very place the car stands for that one is still to be asked: at the kerb the one before waited for
      // traffic to go by, and the cyclist of the next had gone by with it. Stafford 2, Mahogany Drive.)
      if(ch!==c&&!this.released&&!this.started.has(key)&&this.sameStand(c,ch,st.actor)){if(s>=this.s(st.at))this.setBack.add(st.actor);continue}
      if(!this.started.has(key)&&(s>=this.s(st.at)&&!this.tooSoon(ch,st,s)||this.setOffNow(ch,st,s))){
        // (One already set going by another challenge, as a road user that two challenges share, goes on as it is.)
        if([...this.started].some(k=>k.endsWith(`/${st.actor}`))){this.started.add(key);continue}
        // (Nor someone on foot in front of the everyday car the learner follows, which would stand there for them: once it is by.)
        const moment=this.route.actors.find(a=>a.id===st.actor)?.kind==='pedestrian'?this.momentOf(ch,st.actor):null;
        // (Not once the car stands at its line for them: a queue beyond it kept them, and the car, there for good. Castle Douglas 1, St
        // Andrew Street.)
        // (Nor at any line of theirs, where the first question about them is one on the move. Knaresborough 1, York Road.)
        const lines=ch===c?c.stages.map(q=>c.place[q.id]):[moment?.place],atLine=car.speed<.05&&lines.some(q=>q?.pause.kind==='stop'&&Math.abs(this.s(q.pause.at)-s)<=SHORT_FOR);
        // (The car goes slower for them from now on: it was at its line as they came to their place.)
        if(moment&&!atLine&&this.oneBetween(s,moment.place)){if(moment.place.pause.kind==='moving')this.footHeld=moment.place;continue}
        // (Not on top of background traffic at the start of its way: it sets off once the spot is clear.)
        // (One going by the other way in its own lane is not on it: with a stream of those the van that is to be close behind set off 100 m
        // back. Brentwood 2, London Road. Right beside it, it is let by first: a bus and the car were in each other. Nuneaton 1.)
        const who=this.route.actors.find(a=>a.id===st.actor),from=who?.path[0];
        const onStart=who&&from&&!who.waits?(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-from.x,q.z-from.z)<ACTOR_START_CLEAR+Math.max(0,(q.halfLength??CAR_HALF)-CAR_HALF)&&!(who.kind!=='pedestrian'&&this.passesBy(q,who.path,0)&&!this.besideStart(q,who.path))):[];
        if(onStart.length){
          // (Traffic standing there a while, parked or queued, so it would never set off: that traffic turns off.)
          const t=(this.startBlocked.get(key)??0)+1/60;this.startBlocked.set(key,t);
          if(t<ACTOR_KNOT)continue;
          for(const q of onStart)this.makeWay(q.id);
        }
        const x=this.scene.actor(st.actor),on=this.setDownAt(ch,st.actor,st.delay,s);
        // (Nor beside the learner's car, driving on from there: once that has gone on.)
        if(on===null)continue;
        this.startBlocked.delete(key);
        this.started.add(key);
        // (Its delay is from where the route sets it going: over by now for one held back.)
        if(x){x.setTiming(this.setBack.delete(st.actor)?0:st.delay);x.reset();if(on)x.startFrom?.(on)}
      }
    }
    if(this.released&&this.goesOn)this.goOn(this.goesOn,car.speed,s);
    if(this.released){
      // (Pulled up, practised by itself: it ends at the kerb. The car drove on 30 m, moving off without a look.)
      if(this.only!==null&&c.selfCancel===false){this.finish();return}
      // Past the challenge: the next one (or the end of the route) is in hand.
      if(s>=this.s(c.endAt)){
        if(this.only!==null||this.challenge+1>=this.route.challenges.length){
          this.ending=true;
          if(this.only===null&&this.endS()-s>ANNOUNCE_AFTER)this.scene.say(BACK_TO_CENTRE);
          return;
        }
        this.challenge++;this.released=false;this.goesOn=null;this.stage=this.route.challenges[this.challenge]!.stages[0]!.id;
        // (A long way to the next one: said so, rather than the drive just carrying on.)
        if(this.sayS(this.route.challenges[this.challenge]!)-s>ANNOUNCE_AFTER)this.scene.say(TO_NEXT);
      }
      return;
    }
    const place=c.place[this.stage]!,pause=place.pause;
    const there=isAmber(place.lights)&&c.lights?this.s(c.lights)-s-HALF_LENGTH<=amberRoom(place.lights,car.speed):pause.kind==='moving'?s>=this.s(pause.at):car.speed<.05&&(s>=this.s(pause.at)-AT_LINE||this.shortAt===place);
    this.atLine=there&&pause.kind==='stop'?this.atLine+1/60:0;
    // Coming to a moment on the move: a background car going the car's way, standing just ahead in the challenge's
    // junction (waiting there, as often for the route's own road user the moment is about, which is timed to meet the
    // car, so it would not go before the moment came): it turns off, so the car comes to the moment on the move and
    // first in line, as depicted. (Brentwood 1, King Edward Road: the car came to it at a crawl behind one.)
    // (One standing clear of the junction for the car, yet in its way, goes on: each waited for the other, whoever is on foot crossed meanwhile,
    // and "slow down" was asked of a car stood still 30 s, nobody on the crossing. Heysham 1, Middleton Way.)
    if(pause.kind==='moving'&&this.s(pause.at)-s<FIRST_FROM){
      const stood=(this.scene.traffic?.()??[]).filter(q=>q.speed<.3&&q.why==='junction kept clear');
      if(stood.length)for(const f of this.inFront(c,place,s))if(stood.some(q=>q.id===f.id))this.scene.waveOn?.(f.id);
    }
    if(pause.kind==='moving'&&!there){
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading),to=this.s(pause.at)-s;
      if(to<LEAD_CLEAR)for(const q of this.scene.traffic?.()??[]){
        const dx=q.x-car.x,dz=q.z-car.z,along=dx*fx+dz*fz;
        if(along>0&&along<to+25&&Math.abs(dx*fz-dz*fx)<3.5&&q.speed<1&&Math.cos(q.heading-car.heading)>.5&&c.quiet.some(z=>Math.hypot(q.x-z.x,q.z-z.z)<z.radius))this.makeWay(q.id);
      }
    }
    if(!there)return;
    // (Everyday traffic still between the car and what it is asked about: asked once that is through, the car coming on slowly, and at the
    // latest at the line it stops at next. A bus on the crossing in front of it, the lights green for that bus, the learner was asked
    // about people crossing at red, and "go on" was marked as dangerous: Cambridge 1, Kings Hedges Road, the owner's drive.)
    if(pause.kind==='moving'&&this.firstWait<FIRST_WAIT&&this.stopAt()!==null&&this.canWait(place)&&this.inFront(c,place,s).length){this.firstWait+=1/60;return}
    this.firstWait=0;
    if(this.notYetRed(c,place,car.speed))return;
    // (Stopped at red lights: the decision comes once they have changed to green.)
    if(pause.kind==='stop'&&(this.redNow(c)||(place.lights==='red'||place.lights==='green')&&(this.shows(c)??'green')!=='green'))return;
    if(place.when){
      const x=this.scene.actor(place.when.actor),mark=this.mark(place);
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
    // is let clear first, for a few seconds at most. (Where the moment is set by a road user's position, only one on the move, and
    // only once that road user has gone and the answer is to go: a cyclist still coming round in front of the car, and "nothing
    // more was coming", Bury St Edmunds 1.)
    const go=c.stages.find(x=>x.id===this.stage)?.safe==='go';
    // (Nor as the one the next question here is about comes up: pulled up at the kerb with a car ahead, it was asked once the cyclist it was
    // then to give way to had gone by. Enfield Innova 2, Longcroft Drive; Stafford 2, Mahogany Drive; Morden 2, Churston Drive.)
    const next=pause.kind==='stop'&&!place.when&&this.nextComing(c);
    if(pause.kind==='stop'&&!next&&(go&&this.clearing<ACROSS_WAIT&&this.comesAcross()||(!place.when||go)&&this.clearing<CLEARING&&this.trafficAhead(c,!!place.when))){this.clearing+=1/60;return}
    // (Not once whoever it is about has gone by: they were 15 to 54 m on by the time a bus only passing was off the junction. Brentwood 1
    // and Chesterfield 1, leaving the test centre. One across the car's way is waited for above, tail and all.)
    if(pause.kind==='stop'&&!next&&go&&!place.when&&this.clearing<CLEARING_LONG&&this.longAcross(c)){this.clearing+=1/60;return}
    // (Nor with one coming on in the lane the car joins or crosses, or across its nose, wherever it goes from there: comingNear.ts. One of the
    // route's own no more than another.)
    if(pause.kind==='stop'&&!next&&go&&this.nearing<NEARING_WAIT&&this.clearing<ACROSS_WAIT&&!plainGreen(c,this.stage)&&comingNear(car,d=>this.assist.pointAt(s+d),[...(this.scene.traffic?.()??[]).map(q=>({...q,way:this.scene.trafficWay?.(q.id)??[]})),...this.ownComing(place.when?.actor)])){this.nearing+=1/60;return}
    this.nearing=0;
    this.clearing=0;
    // (Its signal goes off after the turn, as after an answer: nothing took it off, and it flashed on to the next question, up to a kilometre.)
    if(unasked(c,this.stage)){this.released=true;this.offAt=this.signalOff();return}
    if(this.notYetGreen(c,place))return;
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
    if(this.abouts.has(place))return this.abouts.get(place)!;
    const k=c.stages.findIndex(x=>c.place[x.id]===place),pullUp=c.stages[k]!.safe==='approach';
    const from=this.s(place.pause.at),next=c.stages.slice(k+1).map(x=>c.place[x.id]!.pause).find(p=>p.kind==='stop');
    let near=8,who=-1;
    if(place.when)samples(this.path,from,from+FIRST_REACH).forEach((p,i)=>{const d=Math.hypot(p.x-place.when!.at.x,p.z-place.when!.at.z);if(d<near){near=d;who=from+i}});
    const bus=c.passes&&this.route.actors.find(a=>a.id===c.passes);
    const list=[...(place.lights&&c.lights?[this.s(c.lights)]:[]),...(bus?[this.s(bus.path[0]!)]:[]),...(next?[this.s(next.at)+HALF_LENGTH]:[]),who].filter(v=>v>=from&&v<from+FIRST_REACH),to=list.length&&!pullUp?Math.max(...list):null;
    this.abouts.set(place,to);
    return to;
  }
  private readonly abouts=new Map<StagePlace,number|null>();
  /** Everyday traffic just ahead of the car that stopped for whoever a question on the move is about, and since when (s). */
  private stoodFor:{place:StagePlace;who:string;for:number;gone:number;off:boolean}|null=null;
  /** Whether the road user a question is about, on wheels, lets one just ahead of the car go first: that one stopped for them, and they,
   * eased to be there as the car is, were as slow as it takes. It stood in front of the car, which came late or never to its place, and
   * they gave up waiting and were gone (Brentwood 1, Crown Street). Until it is through, a while at the most. */
  private letsBy(c:ChallengeDef,place:StagePlace,s:number,id:string):boolean{
    if(place.pause.kind!=='moving'||this.s(place.pause.at)-s>FIRST_FROM)return false;
    const front=this.inFront(c,place,s);
    // (Off the way for good, not for a step: round a bend its body is by turns on it and beside it. Then the next that stopped, if any.)
    let by=this.stoodFor?.place===place?this.stoodFor:null;
    if(by)by.gone=front.some(f=>f.id===by!.who)?0:by.gone+1/60;
    if(!by||by.gone>.5){
      const who=front.find(f=>this.scene.traffic?.()?.find(q=>q.id===f.id)?.why?.includes(`crossing ${id}`));
      if(!who)return false;
      by=this.stoodFor={place,who:who.id,for:by?.for??0,gone:0,off:false};
    }
    if(by.for>LET_BY)return false;
    // (They set off as the last of those in front will be through by the time they are there, as someone on foot does; and stand again only
    // for one that stops again.)
    const stands=front.some(f=>f.stands),left=this.wheelsLeft(place);
    by.off=!stands&&(by.off||front.every(f=>f.clear+FIRST_SPARE<=left));
    if(by.off)return false;
    by.for+=1/60;
    return true;
  }
  /** How long (s) the road user on wheels a question waits for still needs to their point, from the speed they are at. */
  private wheelsLeft(place:StagePlace):number{
    const x=place.when&&this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when?.actor);
    if(!x||!def)return 0;
    const to=Math.max(0,this.mark(place)-x.travelled),u=Math.min(x.speed??0,def.speed),gather=(def.speed**2-u*u)/(2*SETTING_OFF);
    return to<gather?(Math.sqrt(u*u+2*SETTING_OFF*to)-u)/SETTING_OFF:(def.speed-u)/SETTING_OFF+(to-gather)/def.speed;
  }
  private firstWait=0;
  /** The question on the move whose someone on foot waited for everyday traffic to be through. */
  private footHeld:StagePlace|null=null;
  /** How long (s) the someone on foot a question waits for still needs to their point: not set off yet, from when the last of those in
   * front is through. */
  private footLeft(c:ChallengeDef,place:StagePlace,s:number):number{
    const x=place.when&&this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when?.actor);
    if(!x||!def)return 0;
    const wait=x.started?0:Math.max(0,...this.inFront(c,place,s).map(f=>f.clear));
    return wait+(this.mark(place)-(x.started?x.travelled:0))/def.speed+(x.waitAtKerb&&x.kerb!=null?STEPPING_OUT:0);
  }

  /** The everyday traffic on the car's way between it and what a question on the move is about, and how long each will take to be past
   * that (seconds). */
  private inFront(c:ChallengeDef,place:StagePlace,s:number):Array<{id:string;clear:number;stands:boolean}>{
    const to=this.about(c,place),car=this.scene.car();
    if(to===null)return [];
    const end=to+FIRST_PAST-s,near=end>0?(this.scene.traffic?.()??[]).filter(q=>Math.hypot(q.x-car.x,q.z-car.z)<end+(q.halfLength??CAR_HALF)):[];
    if(!near.length)return [];
    const way:Array<Vec2&{d:number}>=[];for(let d=HALF_LENGTH+.5;d<=end;d+=1.5){const p=this.assist.pointAt(s+d);way.push({x:p.x,z:p.z,d})}
    return near.flatMap(q=>{
      const half=q.halfLength??CAR_HALF,body=[-1,-.5,0,.5,1].map(k=>({x:q.x+Math.sin(q.heading)*half*k,z:q.z-Math.cos(q.heading)*half*k}));
      const k=way.findIndex(w=>body.some(b=>Math.hypot(b.x-w.x,b.z-w.z)<FIRST_BESIDE));
      if(k<0)return [];
      // (Not one coming the other way: it is not going to be through, and hanging back for it is no help.)
      const on=way[k]!,a=way[Math.max(0,k-1)]!,b=way[Math.min(way.length-1,k+1)]!;
      if(a!==b&&Math.cos(q.heading-Math.atan2(b.x-a.x,-(b.z-a.z)))<-.5)return [];
      return [{id:q.id,clear:(end-on.d)/Math.max(FIRST_GOES,q.speed)+.5,stands:q.speed<FIRST_GOES}];
    });
  }
  /** Whether a question on the move can come a little later: it names nobody, or somebody on foot (who waits at the kerb), or one who
   * stands for whoever is ahead of the car (letsBy). */
  private canWait(place:StagePlace):boolean{return !place.when||this.stoodFor?.place===place&&this.stoodFor.gone<=.5&&this.stoodFor.for<=LET_BY||this.route.actors.find(a=>a.id===place.when!.actor)?.kind==='pedestrian'}

  /**
   * Everyday traffic standing at its own red light or give way line, or in a queue behind one that does, as the learner sees at any
   * junction: it is not coming, and no question waits for it. Only off the way of the car and of whoever the question is about, and
   * not where the question's words say that nobody is there. (One in the next lane at the car's own lights waits as the car does:
   * "no one else was waiting" is not said of it, and it moves off with them. Hinckley 1, the Rugby Road crossing.)
   */
  atOwnLine(id:string):boolean{
    const all=this.scene.traffic?.()??[],q=all.find(x=>x.id===id),c=this.route.challenges[this.challenge],stage=c?.stages.find(x=>x.id===this.stage),place=c?.place[this.stage];
    if(!q||!c||!stage||!place)return false;
    const queue=this.queueOf(id).map(x=>all.find(y=>y.id===x)!),beside=!!c.lights&&this.besideAtLights(q);
    if(!beside&&(!OWN_LINE.test(queue.at(-1)!.why??'')||queue.some(x=>Math.abs(x.speed)>=.3)))return false;
    if(!beside&&SAYS_NOBODY.test([stage.explain,place.state,...stage.rules.map(r=>r.fault?.message??'')].join(' ')))return false;
    const s=this.carS(),near=(way:readonly Vec2[])=>way.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<LINE_BESIDE+Math.max(0,(q.halfLength??HALF_LENGTH)-HALF_LENGTH));
    if(near(samples(this.path,s,s+SUBJECT_AHEAD)))return false;
    return !c.stages.some(x=>{const w=c.place[x.id]?.when,a=w&&this.scene.actor(w.actor);return !!w&&!!a&&a.present!==false&&near(samples(a.path,a.travelled,this.actorAt(w.actor,w.at)+GONE_PAST))});
  }
  /** Whether one stands in the next lane to the car, stopped itself, facing its way. */
  private besideAtLights(q:{x:number;z:number;heading:number;speed:number}):boolean{
    const car=this.scene.car(),dx=q.x-car.x,dz=q.z-car.z,fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
    return car.speed<.05&&Math.abs(q.speed)<MOVING_OFF&&Math.cos(q.heading-car.heading)>SAME_FACING&&Math.abs(dx*fx+dz*fz)<ABREAST&&Math.abs(dx*fz-dz*fx)<NEXT_LANE;
  }
  /** Background traffic in the challenge's quiet circles ahead of the car (not queued behind it), that will clear: not
   * one waiting on one of the route's own road users (queued behind one standing where the moment shows it, it goes
   * nowhere until after the moment; waited for, the moment came late, that road user already set going: Brentwood 2,
   * a car queued behind the brown car standing in Mascalls Lane as the Brook Street lights turn green). `moving`: only
   * those on the move. */
  private trafficAhead(c:ChallengeDef,moving=false):boolean{
    const car=this.scene.car(),fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
    const forActor=(why:string|undefined)=>{const who=why?.match(/^(?:behind|crossing|blocked by|facing|waiting for) (\S+)/)?.[1];return !!who&&this.route.actors.some(a=>a.id===who)};
    // (Nor, with the road user it names gone by, one driving off and past the car's way: a street away by the time it had left the circle.)
    // (Nor one still far off: someone 45 m and more down the road kept "go" 6 s, and the one gone by was 41 m past its point. Crawley 1, the
    // Bellevue roundabout; Pembroke Dock 1, Dimond Street.)
    const off=(q:Vec2&{heading:number})=>this.drivingOff(q)||Math.hypot(q.x-car.x,q.z-car.z)>IN_PICTURE;
    return (this.scene.traffic?.()??[]).some(q=>!q.goingBy&&!(moving&&(q.speed<CLEARING_SPEED||off(q)))&&(q.x-car.x)*fx+(q.z-car.z)*fz>3&&!(q.speed<.3&&forActor(q.why))&&!this.atOwnLine(q.id)&&c.quiet.some(z=>Math.hypot(q.x-z.x,q.z-z.z)<z.radius));
  }
  private drivingOff(q:Vec2&{heading:number}):boolean{
    const car=this.scene.car(),dx=q.x-car.x,dz=q.z-car.z;
    return Math.hypot(dx,dz)>DRIVEN_OFF&&Math.sin(q.heading)*dx-Math.cos(q.heading)*dz>0;
  }
  private clearing=0;
  /** How long "go" has waited for one coming near (s). */
  private nearing=0;
  /** A bus on the move in front of the car with any of its length still in the junction (Hornchurch 1, Abbs Cross Lane: "the lights
   * have turned green", and a bus across the road the car turns into). */
  private longAcross(c:ChallengeDef):boolean{
    const car=this.scene.car(),fx=Math.sin(car.heading),fz=-Math.cos(car.heading),s=this.carS();
    const way=samples(this.path,s,s+OUT_TO);
    return (this.scene.traffic?.()??[]).some(q=>{
      const half=q.halfLength??0;
      if(half<LONG_VEHICLE||q.speed<CLEARING_SPEED)return false;
      // (Nor one going by, none of it on the car's way: along the far lane of the road it turns into, it kept "go" from being asked
      // until the question's own was a street away. Chesterfield 1, Kingstanding 3.)
      if(q.goingBy&&!way.some(p=>{const dx=p.x-q.x,dz=p.z-q.z,hx=Math.sin(q.heading),hz=-Math.cos(q.heading);return Math.abs(dx*hx+dz*hz)<half+1&&Math.abs(dx*hz-dz*hx)<ACROSS_NEAR}))return false;
      return [-half,0,half].map(k=>({x:q.x+Math.sin(q.heading)*k,z:q.z-Math.cos(q.heading)*k})).some(p=>(p.x-car.x)*fx+(p.z-car.z)*fz>3&&c.quiet.some(z=>Math.hypot(p.x-z.x,p.z-z.z)<z.radius));
    });
  }
  /** Any traffic about to come across the car's way just ahead, one going by a junction kept clear too: "go: the blue car had gone
   * off", said with the next one at the car's nose (Aberdeen South 1, the Wellington Road roundabout). */
  private comesAcross():boolean{
    const s=this.carS(),car=this.scene.car(),way:{x:number;z:number;heading:number}[]=[];
    // (Coming round a roundabout from the right, whichever way out it takes: nobody at the line can tell.)
    const all=(this.scene.traffic?.()??[]).map(({goingBy:_,...q})=>q);
    if((this.scene.junctions?.()??[]).some(j=>j.ring&&Math.hypot(car.x-j.x,car.z-j.z)<j.radius+AT_RING&&ringGiveWay(j.ring,d=>this.assist.pointAt(s+d),{x:car.x,z:car.z,halfLength:HALF_LENGTH},all,id=>(this.standing.get(id)??0)>=STANDING_WAITS)))return true;
    const far:typeof way=[];
    for(let d=ACROSS_FROM;d<=OUT_TO&&s+d<this.assist.length;d+=1){const p=this.assist.pointAt(s+d),q=this.assist.pointAt(s+d+1);far.push({x:p.x,z:p.z,heading:Math.atan2(q.x-p.x,p.z-q.z)});if(d<=ACROSS_TO)way.push(far.at(-1)!)}
    return all.some(q=>{
      // (Out round a cyclist at the mouth the car turns into, with nowhere to pull in: "Warley Hill was clear", Brentwood 1.)
      const fx=Math.sin(q.heading),fz=-Math.cos(q.heading),half=q.halfLength??HALF_LENGTH,longer=Math.max(0,half-HALF_LENGTH);
      if(far.some(p=>{const on=Math.max(-half,Math.min(half,(p.x-q.x)*fx+(p.z-q.z)*fz));return Math.cos(q.heading-p.heading)<-.8&&Math.hypot(q.x+fx*on-p.x,q.z+fz*on-p.z)<(q.halfWidth??.95)+OUT_ROOM}))return true;
      if(q.speed<CLEARING_SPEED)return false;
      // (All of it, from tail to nose: a bus whose middle had passed, half of it still across the car's way. Grantham 4, "the way was clear".
      // Turning, or about to: along its own way. Straight on from its heading, one turning in across the car's nose was missed: Enfield
      // Innova 2, Queen's Drive.)
      const turns=this.scene.trafficWay?.(q.id)??[],reach=longer+q.speed*ACROSS_SECONDS;
      for(let i=1,on=0;i<turns.length;i++){
        const u=turns[i-1]!,w=turns[i]!,l=Math.hypot(w.x-u.x,w.z-u.z);if(l<.01)continue;
        if((on+=l)>reach)break;
        const h=Math.atan2(w.x-u.x,u.z-w.z);
        if(way.some(p=>Math.hypot(w.x-p.x,w.z-p.z)<ACROSS_NEAR&&Math.abs(Math.sin(h-p.heading))>Math.sin(ACROSS_ANGLE)))return true;
      }
      // (All of it that is behind its middle, where its way ahead is known.)
      const upTo=turns.length>1?0:reach;
      return way.some(p=>{
        const on=Math.max(-longer,Math.min(upTo,(p.x-q.x)*fx+(p.z-q.z)*fz));
        return Math.hypot(q.x+fx*on-p.x,q.z+fz*on-p.z)<ACROSS_NEAR&&Math.abs(Math.sin(q.heading-p.heading))>Math.sin(ACROSS_ANGLE);
      });
    });
  }
  private endWait=0;

  /**
   * How far along its way a road user is set down (metres). One set going too far off to reach its moment before the car
   * does (pacing only ever slows it) starts further along, so it comes about as the car reaches its line rather than the
   * car standing there for it (Bredbury 1 and 2: 12 to 24 s at a line). Still at least START_LEAD of its own travel short
   * of its point. Null: not yet, with the learner's car driving on just where it would be.
   */
  private setDownAt(c:ChallengeDef,id:string,delay:number,s:number):number|null{
    const x=this.scene.actor(id),def=this.route.actors.find(a=>a.id===id),moment=this.momentOf(c,id),car=this.scene.car();
    if(!x?.startFrom||!def||!moment||def.waits)return 0;
    // (Waited for at a line after another road user has gone by there: that much later, or it was at the car's side as the first
    // was still coming. Isleworth 1, Fleming Way: "the right was clear", and the orange car 25 m off on the right.)
    const stops=moment.next?[]:Object.values(c.place).filter(q=>q.pause.kind==='stop'&&q.when),after=stops.includes(moment.place)&&stops[0]!.when!.actor!==id;
    const eta=this.carIn(moment.place,s)+(moment.place.pause.kind==='moving'?0:START_SLACK)+(moment.next?NEXT_SLACK:0)+(after?AFTER_FIRST:0);
    const mark=this.actorAt(id,moment.place.when!.at),lead=Math.max(def.speed*(eta-delay),Math.min(START_LEAD_M,def.speed*START_LEAD_S));
    // (Not set down by background traffic or the learner's car: started nearer only where its way there is clear, stepping
    // back towards the start of its path until it is. Put down beside one, the two met.)
    const traffic=this.scene.traffic?.()??[],from=x.path[0]!;
    // (One as fast as the car keeps up with it, and may be shown behind it on the way: Brentwood 2's van.)
    if(def.kind!=='pedestrian'&&def.speed<CRUISE&&moment.place.pause.kind==='stop'&&car.speed>DRIVING_ON){
      const at=Math.max(0,mark-lead),p=pointAt(x.path,at),q=pointAt(x.path,at+3),stop=this.s(moment.place.pause.at),to=moment.place.when!.at;
      if(stop-s>BEHIND_FROM&&Math.hypot(to.x-moment.place.pause.at.x,to.z-moment.place.pause.at.z)<NEARER_CAR)for(let d=-NEARER_CAR;s+d<stop;d+=2){
        const a=this.assist.pointAt(s+d),b=this.assist.pointAt(s+d+3),e=this.assist.pointAt(stop-3),f=this.assist.pointAt(stop);
        // (On the car's own way, going the same way, for a place behind where it stops.)
        if(Math.hypot(a.x-p.x,a.z-p.z)<BEHIND_BESIDE&&(q.x-p.x)*(b.x-a.x)+(q.z-p.z)*(b.z-a.z)>6&&(to.x-f.x)*(f.x-e.x)+(to.z-f.z)*(f.z-e.z)<0){this.setBack.add(id);return null}
      }
    }
    const key=`${c.id}/${id}`,held=this.held.get(key)??0;let hold=this.setBack.has(id);
    // (Set going only as the car comes to its stop, too: Farnborough 1, 10 s for the cyclist.)
    if(!hold&&def.kind!=='pedestrian'&&def.speed<CRUISE&&moment.place.pause.kind==='stop'){
      const stop=this.s(moment.place.pause.at),to=moment.place.when!.at,e=this.assist.pointAt(stop-3),f=this.assist.pointAt(stop),q=pointAt(x.path,mark),r=pointAt(x.path,mark+3);
      hold=stop-s<BEHIND_BESIDE&&Math.hypot(to.x-f.x,to.z-f.z)<NEARER_CAR&&(to.x-f.x)*(f.x-e.x)+(to.z-f.z)*(f.z-e.z)<0&&(r.x-q.x)*(f.x-e.x)+(r.z-q.z)*(f.z-e.z)>6;
    }
    for(let at=mark-lead,free=NaN;at>1;at-=2){
      const q=pointAt(x.path,at);
      if(Math.hypot(car.x-q.x,car.z-q.z)<=NEARER_CAR)continue;
      if(Number.isNaN(free))free=at;
      if(hold&&held<HELD_S&&free-at>def.speed*HELD_BACK){this.held.set(key,held+1/60);return null}
      if(traffic.every(o=>{const d=Math.hypot(o.x-q.x,o.z-q.z);return d>NEARER_CLEAR||d>PASSING_CLEAR&&(this.passesBy(o,x.path,at)||def.kind!=='pedestrian'&&this.waitsBehind(o,x.path,at))}))return at;
    }
    return def.kind!=='pedestrian'&&car.speed>DRIVING_ON&&Math.hypot(car.x-from.x,car.z-from.z)<NEARER_CAR?null:0;
  }

  /** Whether an everyday car near a spot along a road user's way (metres) is coming the other way in its own lane. By the way beside the
   * car, not at the spot: round a bend it lay straight ahead of there. */
  private passesBy(o:{x:number;z:number;heading:number},path:readonly Vec2[],at:number):boolean{
    let near=Infinity,on=at;
    for(let d=Math.max(0,at-NEARER_CLEAR*1.5);d<=at+NEARER_CLEAR*1.5;d++){const p=pointAt(path,d),off=Math.hypot(p.x-o.x,p.z-o.z);if(off<near){near=off;on=d}}
    const a=pointAt(path,Math.max(0,on-1)),b=pointAt(path,on+1),l=Math.hypot(b.x-a.x,b.z-a.z);
    return near>=OWN_LANE&&l>0&&((b.x-a.x)*Math.sin(o.heading)-(b.z-a.z)*Math.cos(o.heading))/l<-.8;
  }
  /** Whether an everyday car near a spot along a road user's way (metres) stands behind it, waiting for a junction to be clear or for one that
   * does. (The queue kept off a question at the kerb sent the cyclist back to the start of their way, 120 m, and held them up on it: 21 to
   * 28 s at the kerb on 30 routes. Wellingborough 1, Queensway; Rugby 1, Addison Road.) */
  private waitsBehind(o:{x:number;z:number;speed:number;why?:string},path:readonly Vec2[],at:number):boolean{
    const q=pointAt(path,at),b=pointAt(path,at+1),l=Math.hypot(b.x-q.x,b.z-q.z)||1,d=Math.hypot(o.x-q.x,o.z-q.z);
    return (o.speed<CLEARING_SPEED||o.why==='junction kept clear')&&((o.x-q.x)*(b.x-q.x)+(o.z-q.z)*(b.z-q.z))/l<-.7*d;
  }
  /** Whether an everyday car is so near where a road user's way begins that the two would touch (START_ROOM metres). */
  private besideStart(o:{x:number;z:number;heading:number;halfWidth?:number;halfLength?:number},path:readonly Vec2[]):boolean{
    const a=pointAt(path,0),b=pointAt(path,1);
    return nearer({x:a.x,z:a.z,heading:Math.atan2(b.x-a.x,-(b.z-a.z)),halfWidth:HALF_WIDTH,halfLength:CAR_HALF},{x:o.x,z:o.z,heading:o.heading,halfWidth:o.halfWidth??HALF_WIDTH,halfLength:o.halfLength??CAR_HALF},START_ROOM);
  }
  /** Whether the car is to stand for the question it is at where it stands for the one a road user of the next challenge is about. */
  private sameStand(c:ChallengeDef,next:ChallengeDef,id:string):boolean{
    const here=c.place[this.stage]?.pause,then=this.momentOf(next,id)?.place.pause;
    return here?.kind==='stop'&&then?.kind==='stop'&&Math.abs(this.s(here.at)-this.s(then.at))<AT_LINE;
  }
  /** Whether one that a later question asked where the car stands now is about is coming up to its point already. */
  private nextComing(c:ChallengeDef):boolean{
    const here=this.s(c.place[this.stage]!.pause.at),next=this.only===null?this.route.challenges[this.challenge+1]:undefined;
    const later=[...c.stages.slice(c.stages.findIndex(q=>q.id===this.stage)+1).map(q=>c.place[q.id]),...next?.stages.map(q=>next.place[q.id])??[]];
    return later.some(p=>p?.when&&p.pause.kind==='stop'&&Math.abs(this.s(p.pause.at)-here)<AT_LINE&&(this.scene.actor(p.when.actor)?.speed??0)>.5);
  }
  /** The moment a road user is set going for: the first that waits for it, in the challenge that starts it or the next. */
  private momentOf(c:ChallengeDef,id:string):{place:StagePlace;next:boolean}|null{
    const at=this.route.challenges.indexOf(c);
    for(const q of this.route.challenges.slice(at,at+2))for(const st of q.stages){const place=q.place[st.id];if(place?.when?.actor===id)return {place,next:q!==c}}
    return null;
  }
  /** Seconds until the car is at a moment, as paceFor has it, braking to a line: at its speed now, at least a crawl; or,
   * a way off (setting off from the test centre), at about its cruising speed. */
  private carIn(place:StagePlace,s:number):number{
    const d=Math.max(0,this.s(place.pause.at)-s),now=this.scene.car().speed;
    // (From a stand a little way before a line, as leaving the test centre: up to a speed and down again. At a crawl all
    // the way it was put at twice as long, and the road user set going too far off: Isleworth 2, 7 s at the line.)
    if(now<2&&d<=START_FAR&&place.pause.kind==='stop')return Math.sqrt(2*d*(1/SETTING_OFF+1/BRAKING));
    const v=Math.max(now,d>START_FAR?CRUISE*.8:2),brake=v*v/(2*BRAKING);
    return place.pause.kind==='moving'?d/v:d<=brake?2*d/v:(d-brake)/v+v/BRAKING;
  }
  /**
   * One seen waiting (someone at the kerb, a car in a side road) cannot be started nearer: it sets off early instead,
   * where the car would otherwise be at the moment first (Aberdeen North 1: the question came 12 m from someone
   * crossing, the car already braking). Paced, as any other, if that proves too early. So does anyone on foot met on
   * the move: set going only as the car came to its point, they stepped out, and were asked about, 5 to 13 m past it.
   * (Not while a question at the line before that is still to come that says to wait and names nobody: it is about the one
   * standing there. Brentwood 2, Brook Street: "no space to turn into", and the car in the space had gone.)
   */
  private setOffNow(c:ChallengeDef,start:ChallengeDef['starts'][number],s:number):boolean{
    const def=this.route.actors.find(a=>a.id===start.actor),moment=this.momentOf(c,start.actor);
    if(def?.waits&&moment){
      const q=moment.next?this.route.challenges[this.route.challenges.indexOf(c)+1]!:c,from=q===this.route.challenges[this.challenge]?q.stages.findIndex(x=>x.id===this.stage):0;
      const to=q.stages.findIndex(x=>q.place[x.id]===moment.place);
      if(q.stages.slice(Math.max(0,from),to).some(x=>x.safe==='wait'&&q.place[x.id]?.pause.kind==='stop'&&!q.place[x.id]?.when))return false;
    }
    if(!def||!moment||!(def.waits||def.kind==='pedestrian'&&moment.place.pause.kind==='moving')||s>=this.s(moment.place.pause.at))return false;
    return this.carIn(moment.place,s)<this.actorAt(def.id,moment.place.when!.at)/def.speed+start.delay+START_SLACK;
  }

  /**
   * One with a short way to its moment, set going while the car is still a long way off: it came to its place long before,
   * and stood there in the road until the car did (Salisbury 1, a cyclist standing in Kelsey Road for 9 s). It sets off
   * later instead, unless the car is already near enough to see it appear.
   */
  private tooSoon(c:ChallengeDef,start:ChallengeDef['starts'][number],s:number):boolean{
    const def=this.route.actors.find(a=>a.id===start.actor),moment=this.momentOf(c,start.actor),from=def?.path[0],car=this.scene.car();
    if(!def||!moment||!from||def.waits||def.kind==='pedestrian'||Math.hypot(from.x-car.x,from.z-car.z)<SEEN_TO_APPEAR)return false;
    return this.carIn(moment.place,s)>this.actorAt(def.id,moment.place.when!.at)/def.speed+start.delay+START_EARLY;
  }

  private actorAt(id:string,p:Vec2):number{
    const key=`${id}@${p.x},${p.z}`;
    let v=this.actorMarks.get(key);
    if(v===undefined){v=along(this.scene.actor(id)?.path??this.route.actors.find(a=>a.id===id)?.path??[],p);this.actorMarks.set(key,v)}
    return v;
  }
  private readonly actorMarks=new Map<string,number>();

  /**
   * How far along its way the road user a stage waits for is when its moment comes (metres): where the route has it. For
   * one waited for that has now gone by, no further on than GONE_PAST beyond the car's way: the car stood at its line
   * long after it had passed (Stafford 2, the Doxey Road roundabout: 16 s). One to wait for, no nearer than TIME_TO_JUDGE
   * short of the car's way: already in it, there was nothing left to judge (Kings Lynn 2, the Elvington mini-roundabout).
   */
  private mark(place:StagePlace):number{
    let v=this.marks.get(place);
    if(v!==undefined)return v;
    const w=place.when!;v=this.actorAt(w.actor,w.at);
    const c=this.route.challenges.find(q=>Object.values(q.place).includes(place)),i=c?.stages.findIndex(q=>c.place[q.id]===place)??-1,before=c?.stages.slice(0,Math.max(0,i))??[];
    const who=this.route.actors.find(a=>a.id===w.actor),safe=c?.stages[i]?.safe;
    const gone=safe==='go'&&before.some(q=>q.safe==='wait'&&c!.place[q.id]?.when?.actor===w.actor);
    if(place.pause.kind==='stop'&&who&&who.kind!=='pedestrian'&&(gone||safe==='wait')){
      const s=this.s(place.pause.at),ahead=samples(this.path,s,s+GONE_AHEAD),way=samples(this.scene.actor(w.actor)?.path??[],0,Infinity);
      const inWay=way.map(p=>ahead.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<GONE_NEAR)),first=inWay.indexOf(true),last=inWay.lastIndexOf(true);
      if(gone&&last>=0){
        const past=Math.min(v,last+GONE_PAST);
        // (Nor sooner than its way is off the car's by the gap shown too: round a roundabout beside the car's own way it still counted
        // as coming, and was asked about as gone. Bishopbriggs 1, Crosshill Road.)
        let k=past;while(k<v&&metresToMeet(ahead,way,k)!==null)k++;
        // (Nor with it still coming on towards the car, to go by beside it: off the way across to the side road, it was 7 m in front of the
        // learner's nose, and "nothing more was coming". Pembroke Dock 3, Military Road.)
        const at=place.pause.at,off=(i:number)=>Math.hypot(way[i]!.x-at.x,way[i]!.z-at.z),end=Math.min(v,way.length-1);
        let by=k;while(by<end&&off(by+1)<off(by))by++;
        // (Beside it already, its nose past the learner's middle: that is gone by.)
        const h=samples(this.path,Math.max(0,s-4),s+1),b=h[0]!,e=h.at(-1)!,l=Math.hypot(e.x-b.x,e.z-b.z)||1,q=way[Math.min(way.length-1,Math.round(k))]!;
        if(by>k&&((q.x-at.x)*(e.x-b.x)+(q.z-at.z)*(e.z-b.z))/l>GONE_BESIDE)k=by+GONE_BY;
        v=Math.min(v,k);
      }
      // (Coming up behind on the car's own road it is in it from the start of its way: nothing to go by.)
      if(safe==='wait'&&first>who.speed*TIME_TO_JUDGE){
        const early=Math.min(v,first-who.speed*TIME_TO_JUDGE);
        // (From the left at a mini-roundabout only once its front is on it: it goes first for being there already, and the learner's
        // car would else. Knaresborough 2, Chain Lane; Bredbury 2, Essex Road: 5 to 7 m short of it.)
        const line=place.pause.at,at=way[Math.min(way.length-1,Math.max(0,Math.round(early)))]!,on=samples(this.path,Math.max(0,s-4),s+1),b=on[0]!,e=on.at(-1)!;
        const left=(e.x-b.x)*(at.z-line.z)-(e.z-b.z)*(at.x-line.x)<0,mini=left?this.scene.junctions?.().find(j=>!j.ring&&j.radius<MINI&&Math.hypot(j.x-line.x,j.z-line.z)<j.radius+MINI_NEAR):undefined;
        const onIt=mini?way.findIndex((p,i)=>i>=early&&Math.hypot(p.x-mini.x,p.z-mini.z)<mini.radius+HALF_LENGTH-.5):-1;
        v=onIt>=0?Math.min(v,Math.max(early,Math.min(onIt,first-1))):early;
        if(v>early)this.pacedTo.set(place,early);
      }
    }
    this.marks.set(place,v);
    return v;
  }
  private readonly marks=new Map<StagePlace,number>();
  /** Where a road user asked about a little later than TIME_TO_JUDGE has it is paced to all the same (metres along its way): only the
   * question comes later, not the car sooner. There a second early, it met everyday traffic still turning in to where it came from,
   * in 5 of 11 patterns (Bredbury 2, Essex Road). */
  private readonly pacedTo=new Map<StagePlace,number>();

  /** Where background traffic keeps out now: the quiet circles of each challenge in hand (from a little before its
   * direction is given until the car is past it). */
  keepClear():ReadonlyArray<{x:number;z:number;radius:number}>{
    if(this.phase==='finished')return [];
    // (And the junctions just ahead of the car: traffic coming to one waits for the car to go through, rather than a
    // stream of it crossing in front of the car standing at the line.)
    const s=this.route.clear?this.carS():0,clear=(this.route.clear??[]).filter(k=>s>=this.s(k.from)&&s<=this.s(k.to)+5);
    if(this.ending)return [...clear,...this.nextJunctions(),...this.streamClear(),...this.wayAhead()];
    return [...this.inHand().flatMap(c=>c.quiet),...clear,...this.nextJunctions(),...this.wayOut(),...this.stream?this.streamClear():[]];
  }

  /** The colours the car's next decisions name a road user by: of the challenges in hand and the one to come. */
  named():readonly ColourName[]{
    if(this.phase==='finished'||this.ending)return [];
    const next=this.route.challenges[this.challenge],asked=new Set([...(next?[next]:[]),...this.inHand()].flatMap(c=>c.starts.map(st=>st.actor)));
    return this.route.actors.filter(a=>asked.has(a.id)&&(a.kind??'car')==='car').map(a=>colourOf(a.name)).filter(n=>n!==null);
  }

  /**
   * The car's way ahead, and that of the road users of the challenges in hand: each point with the soonest (seconds from
   * now) it is reached; past where the car next decides, when it does. Everyday traffic whose way through the circles
   * kept clear is never near these, or past well before, drives on (Traffic.ways): the streets stay as busy as streets
   * are, with nothing coming that the decision is not about.
   */
  waysAhead():ReadonlyArray<{x:number;z:number;t:number;h?:number;own?:boolean}>{
    if(this.phase==='finished')return [];
    // (By the steps gone by, not by how often it is asked for: with nobody near to ask, the next was told of the way as it had been
    // long before, and let into the junction on it. Glasgow Anniesland 1, Ryvra Road.)
    if(this.steps-this.waysAt<WAYS_EVERY)return this.ways;
    this.waysAt=this.steps;
    const s=this.carS(),out:Array<{x:number;z:number;t:number;h?:number}>=[];
    const c=this.ending||this.released?undefined:this.route.challenges[this.challenge],place=c?.place[this.stage];
    // (When the next decision comes: the car there, and the road user it waits for at its point.)
    const at=place?this.s(place.pause.at):null;
    let due=0;
    if(place){
      due=this.carIn(place,s);
      const w=place.when,x=w&&this.scene.actor(w.actor),def=w&&this.route.actors.find(a=>a.id===w.actor);
      if(x?.started&&def)due=Math.max(due,(this.mark(place)-x.travelled)/def.speed);
    }
    const soon=at===null?Infinity:at-s;
    // (Further on, through the circles of all in hand: one let into a roundabout before the car's way round it was known met it
    // there after all, stood in the picture. East Kilbride 1, Markethill.)
    const near=Math.max(WAYS_AHEAD,Number.isFinite(soon)?soon+WAYS_PAST:0),hand=this.ending?[]:this.inHand(),zones=hand.flatMap(h=>h.quiet),to=Math.max(near,...hand.map(h=>this.s(h.endAt)-s));
    for(let d=0;d<=to&&s+d<=this.assist.length;d+=WAYS_STEP){
      const p=this.assist.pointAt(s+d);
      if(d>near&&!zones.some(z=>Math.hypot(p.x-z.x,p.z-z.z)<z.radius))continue;
      out.push({x:p.x,z:p.z,t:d<=soon?d/CRUISE:Math.max(due,d/CRUISE)});
    }
    // (And the ring to the right of the car's way in, whoever comes round it: they are given way to. Gone by the line without coming
    // near the car's own way, one kept "go" from being asked until the question's own was out of the picture: Knaresborough 1.)
    const lines=new Set<number>();
    for(const p of this.toCome()){
      const line=this.s(p.pause.at);
      if(p.pause.kind!=='stop'||lines.has(line)||line<s-AT_LINE)continue;
      lines.add(line);
      const t=p===place?due:this.carIn(p,s);
      out.push(...this.ringBefore(line).map(q=>({...q,t})));
      // (And the lane joined, up to there, where the question asks for it: one that turned off just short of the car was "never near",
      // and one after another came along it. Farnborough 2, Aerospace Boulevard.)
      if(this.joins(p))out.push(...laneAhead(Math.atan2(this.assist.pointAt(line).x-this.assist.pointAt(line-2).x,this.assist.pointAt(line-2).z-this.assist.pointAt(line).z),d=>this.assist.pointAt(line+d)).map(q=>({...q,t})));
    }
    const seen=new Set<string>();
    for(const n of new Set([...(c?[c]:[]),...this.inHand()]))for(const st of n.starts){
      const x=this.scene.actor(st.actor),def=this.route.actors.find(a=>a.id===st.actor);
      if(!x||!def||seen.has(def.id)||x.started&&x.present===false)continue;
      seen.add(def.id);
      // (One not yet on its way: where it would be, to be at its point when the car is there.)
      const m=this.momentOf(n,def.id),mark=m?this.actorAt(def.id,m.place.when!.at):0,when=m?this.carIn(m.place,s):0;
      const from=x.started?x.travelled:0;
      samples(x.path,from,Infinity).forEach((p,i)=>{if(i%WAYS_STEP===0)out.push({x:p.x,z:p.z,t:x.started?i/def.speed:Math.max(0,when-(mark-i)/def.speed),...(def.kind==='pedestrian'?{}:{own:true})})});
    }
    return this.ways=out;
  }
  /** Whether a moment is one of a challenge whose lane joined is kept clear (route.ts, laneClear). */
  private joins(place:StagePlace):boolean{return this.route.challenges.some(c=>!!c.laneClear&&Object.values(c.place).includes(place))}
  /** The road users on wheels of the scenario in hand and the next, as the words call them (Traffic.alike). */
  alike():ReadonlyArray<{kind:'car'|'bus'|'cycle'|'motorbike';colour:ColourName|null}>{
    if(this.phase==='finished')return [];
    return this.route.challenges.slice(this.challenge,this.challenge+(this.only===null?2:1)).flatMap(c=>c.starts).flatMap(n=>{
      const a=this.route.actors.find(x=>x.id===n.actor);
      return !a||a.kind==='pedestrian'?[]:[{kind:a.kind==='cyclist'?'cycle' as const:a.kind??'car',colour:colourOf(a.name)}];
    });
  }
  /**
   * The questions soon to come in the scenario in hand, for everyday traffic to be in the picture at them (Traffic.moments): each with
   * the seconds until it comes, where the car will be, and whoever or whatever it is about.
   */
  moments():readonly Moment[]{
    const c=this.ending||this.released||this.phase!=='drive'?undefined:this.route.challenges[this.challenge];
    if(!c||!this.inHand().includes(c))return [];
    const s=this.carS(),out:Moment[]=[];
    let due=0;
    // (Of the next scenario too where it is asked at the same place, or nearly: moving off again where the car has pulled up.)
    const next=this.only===null?this.route.challenges[this.challenge+1]:undefined,last=c.place[c.stages.at(-1)!.id],first=next?.place[next.stages[0]!.id];
    const stages=[...c.stages.slice(Math.max(0,c.stages.findIndex(x=>x.id===this.stage))).map(st=>({c,st})),...(next&&last&&first&&Math.abs(this.s(first.pause.at)-this.s(last.pause.at))<SAME_PLACE?next.stages.map(st=>({c:next,st})):[])];
    for(const {c:q,st} of stages){
      const place=q.place[st.id];if(!place||unasked(q,st.id))continue;
      const w=place.when,x=w&&this.scene.actor(w.actor),def=w&&this.route.actors.find(a=>a.id===w.actor);
      const theirs=x?.started&&def?Math.max(0,(this.mark(place)-x.travelled)/def.speed):0;
      due=Math.max(out.length?due+NEXT_ASKED:0,this.carIn(place,s),theirs);
      out.push({key:`${q.id}/${st.id}`,in:due,car:this.poseAt(this.s(place.pause.at)),about:w?.at??q.lights??null,frame:place.frame,right:place.panel==='right',through:!!q.lights&&place.lights!=='red'});
    }
    return out;
  }

  /** The middle of each lane of the roundabout the car stops at the line of, there (path metres), as far back round it as it is given way to. */
  private ringBefore(line:number):Vec2[]{
    const known=this.ringsBefore.get(line);if(known)return known;
    const p=this.assist.pointAt(line),ring=(this.scene.junctions?.()??[]).find(j=>j.ring&&Math.hypot(p.x-j.x,p.z-j.z)<j.radius+AT_RING)?.ring,out:Vec2[]=[];
    if(ring){
      let on=line;while(on<line+2*AT_RING&&!onRing(ring,this.assist.pointAt(on),.5))on+=1;
      const enter=project(ring,this.assist.pointAt(on)).along;
      if(on<line+2*AT_RING)for(let d=0;d<=RING_BEFORE;d+=WAYS_STEP)for(let k=1;k<=ring.lanes;k++){const at=enter-d,q=ringPoint(ring,at,laneOffset(ring,k,at));out.push({x:q.x,z:q.z})}
    }
    this.ringsBefore.set(line,out);
    return out;
  }
  private readonly ringsBefore=new Map<number,Vec2[]>();
  private ways:ReadonlyArray<{x:number;z:number;t:number;h?:number}>=[];
  /** Steps so far, and the one the ways were last worked out at. */
  private steps=0;
  private waysAt=-Infinity;

  /** Driving back to the centre, nothing left to decide: the road just ahead, kept clear of traffic coming the other
   * way (met face to face on a narrow street with cars parked along it, there is no room to pass). */
  private wayAhead():ReadonlyArray<{x:number;z:number;radius:number}>{
    const p=this.assist.pointAt(this.carS()+RETURN_AHEAD);
    return [{x:p.x,z:p.z,radius:RETURN_AHEAD}];
  }

  /** Long held standing by a stream of traffic: the spot round the car, kept clear (STREAM_CLEAR). */
  private streamClear():ReadonlyArray<{x:number;z:number;radius:number}>{
    if(this.jam.stood<STREAM_CLEAR)return [];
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
    const from=(x:ChallengeDef)=>Math.min(this.s(x.lights!)-LIGHTS_HOLD,...Object.values(x.place).map(pl=>this.s(pl.pause.at)-30-(pl.pause.kind==='moving'&&pl.lights==='red'?RED_BY:0)));
    const c=this.phase==='finished'?null:this.inHand().find(x=>x.lights&&s>=from(x))??null;
    // (Driving back to the centre, nothing left to decide: lights the car comes to are held green for it, rather than it
    // standing through a long cycle at a big junction.)
    // (Stood at red lights that no challenge is about, a while: they change for the car, rather than it standing through
    // a long cycle with nothing to decide (Cardiff's Ty Glas Road lights, 38 s). Held green until it is past them.)
    const car=this.scene.car();
    // (Or past the lights of the challenge in hand, waiting at other lights it runs on to: Avonmouth 2, from the Crowley
    // Way crossing on through the St Andrews roundabout's lights.)
    // (Queued behind traffic waiting there: Salisbury 2, Sheffield 2.)
    const ahead=this.phase==='drive'?this.heldBy.match(/^traffic (\S+)$/)?.[1]:undefined,queued=!!ahead&&/^(lights|behind )/.test((this.scene.traffic?.()??[]).find(q=>q.id===ahead)?.why??'');
    // (Nearer than that too, over its own line or all it asks there answered, in a queue that reaches back from the next: fourth in it, 11 m past its own, the
    // wait was not counted, and it stood there for the whole of the red. Wanstead 1, High Street.)
    // (And once those have changed for it, until it is past them: as the queue moved off they went back to red.)
    const next=c&&(s>this.s(c.lights!)+OVER_LINE||this.released||c!==this.route.challenges[this.challenge])?this.greenAt??(queued?this.lineOf(ahead!):null):null;
    const pastOwn=!!c&&(s>this.s(c.lights!)+PAST_OWN_LIGHTS||!!next&&Math.hypot(next.x-c.lights!.x,next.z-c.lights!.z)>SAME_LIGHTS);
    if((!c||pastOwn)&&this.phase==='drive'){
      // (Or behind one that another stands across the way of, that one at a second line inside the junction, red for as long as the
      // car's own was held green: nobody moved. That line first, then the car's own. Bridgend 1, 155 s.)
      const inner=ahead&&car.speed<.05?this.lineOf(ahead,IN_THE_WAY):null;
      this.redWait=(this.heldBy==='lights'||queued||inner)&&car.speed<.05?this.redWait+1/60:car.speed>1?0:this.redWait;
      // (The line the queue ahead waits at, where that is another than the car's own: going another way at a big junction
      // it had a stage of its own, red for as long as the car's was held green, and both stood there for good: Green Lane
      // and Goodmayes Lane. Looked at again each time the car has stood that long: others may have joined since.)
      // (Let go as nobody could move, they stay so for as long as the car stands behind others there: taken in hand again after RED_WAIT, the
      // other ways in had still had no green. At the line itself, as at any red lights.)
      const theirs=this.unheld&&this.stopAhead(RETURN_LIGHTS);
      if(this.unheld&&(!theirs||`${theirs.x},${theirs.z}`!==this.unheld))this.unheld=null;
      if(this.redWait>RED_WAIT){
        // (The queue gone, and the car at its own line, red while the queue's is held: its own again.)
        const line=queued||inner?this.lineOf(ahead!)??inner:this.heldBy==='lights'?this.stopAhead(RETURN_LIGHTS):null;
        const own=!line||`${line.x},${line.z}`===this.unheld;
        if(this.unheld&&own&&this.heldBy!=='lights')this.redWait=0;
        else{this.unheld=null;if(line){this.greenAt=line;this.redWait=0}else this.greenAt??=this.stopAhead(RETURN_LIGHTS)}
      }
    }
    // (Until past the second, where two lines of the set are close together: Loughborough 1, King Street, 5 m apart, where it turned
    // red in front of the car. Not one red with the first green, for another way in: that is waited at as any other.)
    const was=this.greenAt;
    if(was&&car.speed>1){
      const ahead=this.stopAhead(RETURN_LIGHTS),far=ahead?Math.hypot(ahead.x-was.x,ahead.z-was.z):Infinity;
      if(far>0&&!(far<=SAME_LIGHTS&&ahead!.group===was.group&&ahead!.state==='green')){this.greenAt=null;this.redWait=0}
    }
    const own=pastOwn&&this.greenAt?null:c;
    // (One the car waits for at a narrow place, itself at red lights: green for it until it is out, whatever else.)
    this.letOut=this.heldBy.startsWith('narrow ')&&this.phase==='drive'?this.waitsFor()??this.letOut:null;
    const redNext=!this.letOut&&!!own&&c===this.route.challenges[this.challenge]&&(this.released?this.goesOn?.red===true:this.redNow(c)),first=redNext&&!this.released&&this.phase==='drive'?this.trafficBefore(c.lights!):null;
    // (One before the line that stands although the car's own lights are green for it is in a queue for the lane beside, whose lights
    // these keep red: that lane's go green until it is out of the way. Kettering 2, Windmill Avenue: it stood there for good.)
    if(this.letGo&&this.letGo.who!==first)this.letGo=null;
    if(first&&!this.letGo&&(this.standing.get(first)??0)>FIRST_STANDS){const line=this.lineOf(first);if(line)this.letGo={who:first,at:line}}
    // (Nor held for a car that cannot go: with the junction full, the others' red kept it full, and all stood until something gave way. The lights
    // change as lights do from then on, until it is past them, or has stood at them red. Wellingborough 4 and 6, the Queensway lights, 60 to 80 s.)
    const forCar=this.letOut||this.letGo||own?.lights?null:this.greenAt??(this.phase==='finished'?null:this.ending?this.stopAhead(RETURN_LIGHTS):c?null:this.lightsNotAsked()),its=forCar?`${forCar.x},${forCar.z}`:null;
    if(its&&this.unheld&&its!==this.unheld)this.unheld=null;
    // (Kept green where the next question comes before them or just past them: nobody is asked with a red light at the car's nose the question is not about.)
    const asked=this.route.challenges[this.challenge],soon=!!forCar&&!!asked&&Object.values(asked.place).some(p=>{const at=this.s(p.pause.at);return at>s-1&&at<along(this.path,forCar)+NOT_ASKED});
    if(soon)this.unheld=null;
    this.heldStill=its&&!soon&&!this.unheld&&car.speed<.05&&ahead?this.heldStill+1/60:car.speed>1||!its?0:this.heldStill;
    if(this.heldStill>RED_WAIT){this.unheld=its;this.heldStill=0}
    if(its&&this.unheld)this.greenAt=null;
    const at=this.letOut??this.letGo?.at??own?.lights??(this.unheld?null:forCar);
    const red=redNext&&!first;
    const others=this.phase==='finished'?[]:[...this.lightsForOthers(),...this.lightsBefore()],through=red&&this.phase==='drive'?this.stoodAtRed(c):null;
    if(through){
      const key=`through ${through.x},${through.z}`;
      if(key!==this.heldKey){this.heldKey=key;this.scene.holdLights?.(through,'green',others)}
      return;
    }
    const aspect=red?'red':own?.lightsAll&&!this.letOut?'all-green':'green',key=(at?`${at.x},${at.z},${aspect}`:'')+others.map(p=>`;${p.x},${p.z}`).join('');
    if(key===this.heldKey)return;
    this.heldKey=key;
    this.scene.holdLights?.(at,aspect,others,aspect==='all-green'&&own?this.leadAcross(own):[]);
  }

  /**
   * The stop lines of a question's lights that let traffic out of the crossing road, over the car's way through the junction: red while the
   * rest of the set is green for the car. (Airdrie 1, Bank Street: a bus out of Broomknoll Street, a metre past the car's nose, both at
   * green.) Not one on the car's own way out of there, nor one the road user the question names comes through. Of two one after the other on the
   * crossing road, the first: at the second, in the middle of the junction, a car stood behind which others stood across the car's way.
   */
  private leadAcross(c:ChallengeDef):readonly Vec2[]{
    const known=this.across.get(c);
    if(known)return known;
    const all=this.scene.signals?.()??[],own=this.ownLight(c),from=this.s(c.lights!),to=Math.max(from+ACROSS_LEAST,this.s(c.endAt)),facing=this.poseAt(from-3).heading;
    if(from>this.s(c.endAt)||from<Math.min(...Object.values(c.place).map(p=>this.s(p.pause.at)))-OWN_BEFORE){this.across.set(c,[]);return []}
    const way=Array.from({length:Math.ceil(to-from)+ACROSS_OUT+1},(_,i)=>({...this.poseAt(from+i),s:from+i}));
    // (Its way as it turns, and straight on over the junction: who comes out crosses the one or the other.)
    const crossed:Vec2[]=[...way.filter(p=>p.s<=to),...Array.from({length:STRAIGHT_ON},(_,d)=>({x:c.lights!.x+Math.sin(facing)*d,z:c.lights!.z-Math.cos(facing)*d}))];
    const named=Object.values(c.place).flatMap(p=>{
      const x=p.when&&this.scene.actor(p.when.actor);
      return x&&this.route.actors.find(a=>a.id===p.when!.actor)?.kind!=='pedestrian'?this.lightsOn(p.when!.actor,x.path).map(l=>l.at):[];
    });
    const theirs=all.filter(q=>{
      const {x,z}=q.lane,turn=Math.cos(q.heading-facing);
      return q.group===own?.group&&q.id!==own.id&&turn<=SAME_SIDE&&turn>=-OTHER_SIDE&&!named.some(p=>p.x===x&&p.z===z)
        &&!way.some(p=>p.s>from+3&&Math.hypot(p.x-x,p.z-z)<=(q.reach??2.5)&&Math.cos(q.heading-p.heading)>=.8);
    });
    const over=theirs.filter(({lane:{x,z},heading})=>Array.from({length:ACROSS_REACH-2},(_,i)=>i+2).some(d=>crossed.some(p=>Math.hypot(x+Math.sin(heading)*d-p.x,z-Math.cos(heading)*d-p.z)<OVER_WAY)));
    const before=(q:typeof theirs[number])=>theirs.filter(o=>{
      const dx=q.lane.x-o.lane.x,dz=q.lane.z-o.lane.z,fx=Math.sin(o.heading),fz=-Math.cos(o.heading),on=dx*fx+dz*fz;
      return Math.cos(q.heading-o.heading)>SAME_SIDE&&on>FIRST_LINE&&on<ACROSS_REACH+FIRST_LINE&&Math.abs(dx*fz-dz*fx)<OVER_WAY+on*FIRST_BENDS;
    });
    const red=[...new Set(over.flatMap(q=>{const first=before(q);return first.length?first.filter(o=>!before(o).length):[q]}))].map(q=>({x:q.lane.x,z:q.lane.z}));
    this.across.set(c,red);
    return red;
  }
  private readonly across=new Map<ChallengeDef,readonly Vec2[]>();

  /**
   * The car's lights held red until the road user it waits for has come through, and that one stopped at a red light of its own in
   * the same set: once the car is at its line, that one's own, green for it (and so red for the car) until it is over it. All red, both stood there for good
   * (Knaresborough 1, the Grimbald Bridge lights, everyday traffic having kept the green car back).
   */
  private stoodAtRed(c:ChallengeDef):Vec2|null{
    const id=c.place[this.stage]?.when?.actor,x=id?this.scene.actor(id):undefined;
    if(!id||!x?.started||this.route.actors.find(a=>a.id===id)?.kind==='pedestrian')return null;
    if(this.letThrough?.id===id&&x.travelled<this.letThrough.s+LIGHTS_OVER)return this.letThrough.at;
    const line=this.atLine>STOOD_AT_RED&&(this.actorStand.get(id)??0)>STOOD_AT_RED?this.lightsOn(id,x.path).find(l=>l.s>x.travelled&&l.s<x.travelled+RED_AHEAD):undefined;
    this.letThrough=line?{id,...line}:null;
    return line?.at??null;
  }
  private letThrough:{id:string;s:number;at:Vec2}|null=null;
  /** One of the everyday traffic let go by the lights of the lane beside the car's, and its stop line. */
  private letGo:{who:string;at:Vec2}|null=null;

  /**
   * Lights the car comes to in a challenge that is not about them (Belfast 1, Boucher Road: red at its nose, and the question
   * about someone 50 m on): green for it, where they stand before its last question or just past it. A red light at the car's nose
   * is only ever there when the question is about it.
   */
  private lightsNotAsked():Vec2|null{
    const c=this.route.challenges[this.challenge];
    if(!c||c.lights||!this.inHand().includes(c))return null;
    const at=this.stopAhead(LIGHTS_HOLD),last=Math.max(...Object.values(c.place).map(p=>this.s(p.pause.at)));
    return at&&along(this.path,at)<last+NOT_ASKED?at:null;
  }

  /**
   * Lights the car comes to just before those that are to change to amber for a question: green for it. Stood at them, with nothing to
   * decide, it came to the question from a stand (Cambridge 1, Milton Road: 37 s).
   */
  private lightsBefore():Vec2[]{
    const c=this.inHand().find(c=>c.lights&&Object.values(c.place).some(p=>isAmber(p.lights)));
    if(!c||this.released&&c===this.route.challenges[this.challenge])return [];
    const at=this.stopAhead(RETURN_LIGHTS);
    return at&&at.group!==this.ownLight(c)?.group&&Math.hypot(at.x-c.lights!.x,at.z-c.lights!.z)>ITS_LIGHTS&&along(this.path,at)<this.s(c.lights!)?[{x:at.x,z:at.z}]:[];
  }

  /**
   * Stop lines on the ways of the road users the challenges in hand wait for, from where each is now to a little past
   * its last moment: green for it. Stopped by a red light of its own, out of the learner's sight, it came late, or stood
   * in the way after its moment (Dumfries 1: 8 s at a crossing along Lockerbie Road, the car 13 s at its line).
   */
  private lightsForOthers():Vec2[]{
    const out:Vec2[]=[];
    for(const c of this.inHand()){
      const last=new Map<string,number>();
      for(const p of Object.values(c.place))if(p.when)last.set(p.when.actor,Math.max(last.get(p.when.actor)??0,this.mark(p)));
      for(const [id,to] of last){
        const x=this.scene.actor(id);
        if(!x?.started||!('pace' in x)||this.route.actors.find(a=>a.id===id)?.kind==='pedestrian')continue;
        for(const l of this.lightsOn(id,x.path))if(l.s>x.travelled-LIGHTS_OVER&&l.s<to+LIGHTS_PAST)out.push(l.at);
      }
    }
    return out;
  }
  /** The red lights that hold the one the car waits for at a narrow place, or null. */
  private letOut:Vec2|null=null;
  private waitsFor():Vec2|null{
    let id=/^narrow \((\S+)\)$/.exec(this.heldBy)?.[1];
    if(!id)return null;
    const all=this.scene.traffic?.()??[];
    for(let k=0;k<6&&id;k++){
      const q=all.find(x=>x.id===id);
      if(!q)return null;
      if(q.why!=='lights'&&q.why!=='waiting for queue'){id=/^behind (\S+)$/.exec(q.why??'')?.[1];continue}
      let best:Vec2|null=null,least=60;
      for(const st of this.scene.signals?.()??[]){
        const dx=st.lane.x-q.x,dz=st.lane.z-q.z,d=Math.hypot(dx,dz);
        if(st.state==='red'&&d<least&&Math.cos(st.heading-q.heading)>.8&&dx*Math.sin(q.heading)-dz*Math.cos(q.heading)>0){least=d;best={x:st.lane.x,z:st.lane.z}}
      }
      return best;
    }
    return null;
  }
  /** The stop lines a road user's way crosses, going its way, by how far along it they are. */
  private lightsOn(id:string,path:readonly Vec2[]):ReadonlyArray<{s:number;at:Vec2}>{
    let list=this.otherLights.get(id);
    if(!list){
      list=(this.scene.signals?.()??[]).flatMap(st=>{
        const s=along(path,st.lane),p=pointAt(path,s),a=pointAt(path,Math.max(0,s-1)),b=pointAt(path,s+1);
        return Math.hypot(p.x-st.lane.x,p.z-st.lane.z)<=(st.reach??2.5)&&Math.cos(st.heading-Math.atan2(b.x-a.x,-(b.z-a.z)))>=.8?[{s,at:{x:st.lane.x,z:st.lane.z}}]:[];
      });
      this.otherLights.set(id,list);
    }
    return list;
  }
  private readonly otherLights=new Map<string,ReadonlyArray<{s:number;at:Vec2}>>();
  private heldKey='';
  private redWait=0;
  /** Lights changed for the car after a long wait at red (RED_WAIT), held green until it is past them. */
  private greenAt:(Vec2&{group:string})|null=null;
  /** How long (s) the car has stood behind traffic at lights held green for it, and those that are held no more. */
  private heldStill=0;
  private unheld:string|null=null;

  /** The queue a background road user stands in: it, the one it is behind (or held by as `held` says), and so on up to the head. */
  private queueOf(id:string,held=BEHIND):string[]{
    const why=new Map((this.scene.traffic?.()??[]).map(q=>[q.id,q.why??''])),out=[id];
    for(let next=id;out.length<8;out.push(next)){next=why.get(next)?.match(held)?.[1]??'';if(!why.has(next)||out.includes(next))break}
    return out;
  }

  /** The red stop line a background road user waits at, or the one at the head of its queue does; null when none does. */
  private lineOf(id:string,held=BEHIND):(Vec2&{group:string})|null{
    const head=this.queueOf(id,held).at(-1),q=(this.scene.traffic?.()??[]).find(x=>x.id===head);
    if(!q||q.why!=='lights')return null;
    const fx=Math.sin(q.heading),fz=-Math.cos(q.heading);
    let best:(Vec2&{group:string})|null=null,least=20;
    for(const st of this.scene.signals?.()??[]){
      const dx=st.lane.x-q.x,dz=st.lane.z-q.z,on=dx*fx+dz*fz;
      if(st.state!=='green'&&on>0&&on<least&&Math.abs(dx*fz-dz*fx)<=Math.max(2.5,st.reach??0)&&Math.cos(st.heading-q.heading)>=.8){least=on;best={x:st.lane.x,z:st.lane.z,group:st.group}}
    }
    return best;
  }

  /** The stop line of the next traffic lights on the car's way within `reach` metres (for the car's direction), or null. */
  private stopAhead(reach:number):(Vec2&{group:string;state:string})|null{
    const s=this.carS();
    for(let d=0;d<=reach;d+=1.5){
      const p=this.assist.pointAt(s+d),q=this.assist.pointAt(s+d+1);
      for(const st of this.scene.signals?.()??[])
        if(Math.hypot(p.x-st.lane.x,p.z-st.lane.z)<=(st.reach??2.5)&&Math.cos(st.heading-Math.atan2(q.x-p.x,-(q.z-p.z)))>=.8)return {x:st.lane.x,z:st.lane.z,group:st.group,state:st.state};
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
    if(isAmber(place?.lights))return this.phase!=='drive';
    // (Someone "still on the crossing" as the car's lights are green stepped out while they were red: red until they have.)
    if(place?.when&&place.lights!=='red'&&this.phase==='drive'&&this.scene.actor(place.when.actor)?.crossesAtLights)return true;
    // (Turned green as the car gets there, whoever it is about still crossing.)
    if(place?.lights==='green'){
      if(this.turning!==place&&this.carIn(place,this.carS())<=RED_AMBER)this.turning=place;
      return this.turning!==place;
    }
    if(place?.lights!=='red')return false;
    if(place.pause.kind==='moving')return true;
    // (Red and amber before it: green as whoever it is about comes to their point.)
    if(place.when){const x=this.scene.actor(place.when.actor),def=this.route.actors.find(a=>a.id===place.when!.actor);return !(x?.started&&x.travelled>=this.mark(place)-(RED_AMBER+this.closing(c,x))*(def?.speed??0))}
    return this.atLine<RED_AT_LINE-RED_AMBER;
  }
  /** The question at green whose lights have begun to change. */
  private turning:StagePlace|null=null;
  /** How long the other ways in at the challenge's lights take to come to red once the car's are to be green (seconds): amber, where any
   * is open; not while the road user it waits for (`x`) has a line of the set still ahead of it. */
  private closing(c:ChallengeDef,x:RunnerActor):number{
    const own=this.ownLight(c),place=c.place[this.stage];
    if(!own||!(this.scene.signals?.()??[]).some(st=>st.group===own.group&&st.id!==own.id&&(st.state==='green'||st.state==='amber')))return 0;
    return place?.when&&this.lightsOn(place.when.actor,x.path).some(l=>l.s>x.travelled-LIGHTS_OVER&&l.s<this.mark(place))?0:AMBER;
  }
  /**
   * Whether a question that says the lights are green is to wait: they are not yet. Held red until someone on foot has stepped out, they were
   * at red and amber still as it came (Wood Green 2, Bounds Green Road). The last thing looked at before a question, and only the lights:
   * where they are green, or nothing says so, it changes nothing.
   */
  private notYetGreen(c:ChallengeDef,place:StagePlace):boolean{
    const most=place.pause.kind==='stop'?LIGHTS_STOOD:GREEN_WITHIN,waits=GREEN_SAID.test(place.state)&&!isAmber(place.lights)&&(this.shows(c)??'green')!=='green'&&this.greenWaited<most;
    this.greenWaited=waits?this.greenWaited+1/60:0;
    return waits;
  }
  /**
   * Whether a question on the move that says they are red is to: amber first, as the car comes up to them. That is counted from the amber: kept
   * green till then for one still short of the line, a little to the side of the car's way, they were at amber as it came (Brentwood 2, Brook
   * Street).
   */
  private notYetRed(c:ChallengeDef,place:StagePlace,speed:number):boolean{
    const own=place.pause.kind==='moving'&&place.lights==='red'?this.ownLight(c):null,waits=!!own&&own.state!=='red'&&this.amberFor<RED_WITHIN&&this.keptGreen<LIGHTS_STOOD;
    this.keptGreen=waits?this.keptGreen+(own.state==='amber'?0:1/60):0;
    // (At a crawl it stops for them, however near the line.)
    if(waits&&speed<GOES_ON)this.amberGo.set(own.id,false);
    return waits;
  }
  /** What a challenge's lights show the car now; null: it has none. */
  private shows(c:ChallengeDef):string|null{return this.ownLight(c)?.state??null}
  private ownLight(c:ChallengeDef):{id:string;group:string;state:string}|null{
    let best:{id:string;group:string;state:string}|null=null,least=ITS_LIGHTS;
    if(c.lights)for(const st of this.scene.signals?.()??[]){const d=Math.hypot(st.lane.x-c.lights.x,st.lane.z-c.lights.z);if(d<least){least=d;best=st}}
    return best;
  }
  /** Seconds the lights of the challenge in hand have been at amber. */
  private amberFor=0;
  /** How long a question that says they are red has waited while they were kept green, for one ahead still short of the line. */
  private keptGreen=0;
  /** And how long one that says they are green has waited for that. */
  private greenWaited=0;
  /** Seconds the car has stood at the stop of the stage in hand. */
  private atLine=0;

  /** Background traffic on the car's way between it and a stop line (queued there, it would keep the car from the
   * line while the lights are held red): the lights let it through first. (Not
   * while the question is asked: they show what it says, red, Barnet 1.) */
  private trafficBefore(line:Vec2):string|null{
    const s=this.carS(),end=this.s(line),traffic=this.scene.traffic?.()??[],own=this.route.challenges[this.challenge],shown=own&&this.shows(own);
    // (One too near the line to stop for an amber goes on through it: they change behind it as lights do. Changed only once it was over
    // the line, they were red later than the question was to come. Chertsey 2, Abbots Way.)
    const goes=(q:{speed:number;halfLength?:number},d:number)=>(shown==='green'||shown==='amber')&&q.speed>GOES_ON&&end-s-d-(q.halfLength??CAR_HALF)<q.speed*q.speed/AMBER_STOP;
    for(let d=HALF_LENGTH+1;s+d<=end+2;d+=1.5){
      // (Any of a long one: a bus turning off at the line, its middle past the car's way and its back end across it, was left at red, the car
      // standing behind it. Rhyl 1, Marsh Road.)
      const p=this.assist.pointAt(s+d),q=traffic.find(o=>{
        const over=Math.max(0,(o.halfLength??CAR_HALF)-CAR_HALF),hx=Math.sin(o.heading),hz=-Math.cos(o.heading),on=Math.max(-over,Math.min(over,(p.x-o.x)*hx+(p.z-o.z)*hz));
        return Math.hypot(p.x-o.x-hx*on,p.z-o.z-hz*on)<2.5&&!goes(o,d);
      });
      if(q)return q.id;
    }
    return null;
  }

  /** A road user seen waiting (a car at a junction) is there only while its challenge is in hand: from out of the
   * learner's sight, while the junction is kept clear (traffic going by it before then would have to get past it). */
  private showWaiting():void{
    const car=this.scene.car(),names=(list:readonly ChallengeDef[])=>new Set(list.flatMap(c=>c.starts.map(st=>st.actor)));
    const shown=names(this.inHand()),soon=names(this.only!==null?[]:this.route.challenges.slice(this.challenge));
    for(const a of this.route.actors){
      const x=this.scene.actor(a.id);
      if(x&&a.waits&&'shownWaiting' in x)x.shownWaiting=shown.has(a.id);
      // (Anyone on foot is there on the pavement before they set off: they came from nowhere, 75 m ahead of the car. And where
      // the road bends round to their place, the learner is near enough to see it long before it is in hand.)
      if(x&&a.kind==='pedestrian'&&'standing' in x)x.standing=shown.has(a.id)||soon.has(a.id)&&Math.hypot(a.path[0]!.x-car.x,a.path[0]!.z-car.z)<SEEN_FROM;
    }
  }

  /** The learner's answer for the paused stage (buttons pressed, in order): judged now. */
  submit(sequence:readonly string[]):StageVerdict{
    const c=this.route.challenges[this.challenge]!;
    if(this.phase!=='paused')throw new Error('Not paused for a decision');
    // (The lane and signal committed to before the junction are marked on their own: never a stage's checks.)
    const history=new Map(this.records.filter(r=>r.challengeId===c.id&&r.stageId!==COMMIT_STAGE).map(r=>[r.stageId,r.sequence] as const));
    const marked=assessStage(c,this.stage,sequence,history,this.gone(c,this.stage)),verdict={...marked,faults:counted(marked.faults,this.records.flatMap(r=>r.verdict.faults))};
    const st=c.stages.find(x=>x.id===this.stage),gap=st&&sequence.some(x=>x===st.go||x===st.wait)?this.judged():null;
    this.last={challengeId:c.id,stageId:this.stage,sequence:[...sequence],verdict,...gap?{gap}:{}};
    this.records.push(this.last);
    // The signal shown is the last one chosen (a wrong one stays on: it is what the other road users would see).
    const signal=[...sequence].reverse().map(a=>ACTION_SIGNAL[a]).find(Boolean);
    if(signal){this.scene.setSignal(signal);this.offAt=null;this.chosen=signal!=='off'}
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
    if(st?.safe!=='wait'||!place?.when||place.lights&&place.lights!=='green')return false;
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

  /**
   * What the picture at a question is to show besides the car: the road user it is about, until that one has gone by; then
   * where the next would come from, for the learner to see that nobody does. And where their ways meet, the car's own next
   * few metres, the road it turns into and the lights. With nobody in the question, the place it is about (`focus`).
   */
  subject():Subject|null{
    const c=this.route.challenges[this.challenge],place=c?.place[this.stage];
    if(!c||!place)return null;
    const s=this.carS(),ahead=samples(this.path,s,s+SUBJECT_AHEAD),way=samples(this.path,s+3,s+12),into=this.turnsInto(c,s),light=this.lightAhead(c,s);
    const seen={way,into,...(into?{street:this.streetOf(s),...this.fromRight(s)}:{}),...(light?{also:[{...light,...(LIGHTS_SAID.test(place.state)?{y:(LIGHT_UP[0]+LIGHT_UP[1])/2,told:true}:{y:LIGHT_UP[0]})}]}:{})};
    // (Where there is nothing to wait for, whoever is on their way for the next question is not what this one is about: the
    // cyclist still far behind as the car pulls up.)
    const decides=['wait','go'].includes(c.stages.find(x=>x.id===this.stage)?.safe??'');
    if(!place.spots)for(const id of new Set([place.when?.actor,decides?this.judged()?.id:undefined])){
      const a=id===undefined?undefined:this.scene.actor(id),def=this.route.actors.find(x=>x.id===id);
      if(!a||!def)continue;
      const foot=def.kind==='pedestrian'?{foot:true as const}:{};
      const on=(m:number)=>samples(a.path,m,m)[0]??a.path.at(-1)!,to=metresToMeet(ahead,a.path,a.travelled);
      // (On the car's way and going on along it: past the car, or off ahead of it. It has gone by.)
      const at=on(a.travelled),next=on(a.travelled+3),near=ahead.findIndex(p=>Math.hypot(p.x-at.x,p.z-at.z)<3),k=to===0||near>0&&Math.hypot(ahead[near]!.x-ahead[0]!.x,ahead[near]!.z-ahead[0]!.z)>OFF_AHEAD?near:-1,p=ahead[k],q=ahead[Math.min(ahead.length-1,k+3)];
      const leading=!!p&&!!q&&(q.x-p.x)*(next.x-at.x)+(q.z-p.z)*(next.z-at.z)>.7*Math.hypot(q.x-p.x,q.z-p.z)*Math.hypot(next.x-at.x,next.z-at.z);
      // (Only once past where the car first comes to its way: going round a roundabout, one still to come from the right is on
      // the car's way too, a long way on, and the picture showed the empty road behind it: Bury St Edmunds 1.)
      const first=leading?ahead.find(q=>metresToMeet([q],a.path,0)!==null):undefined,still=first?metresToMeet([first],a.path,a.travelled):null;
      if(to!==null&&a.present!==false&&(!leading||still!==null))return {at,meets:on(a.travelled+(still??to)),...foot,...seen};
      // (Still to come by, its way clear of the car's, so that there is no reason to wait for it: the answer speaks of it, so it is shown.)
      if(to===null&&id===place.when?.actor&&a.present!==false&&!c.passed&&this.firstAsked(c,id)&&ahead.length>0&&this.isAhead(at,next,ahead[0]!))return {at,...foot,...seen};
      const met=metresToMeet(ahead.slice(0,GONE_REACH),a.path,0)??metresToMeet(ahead,a.path,0);
      if(met===null)continue;
      return {at:on(Math.max(0,met-(def.kind==='pedestrian'?2:COMES_FROM))),meets:on(met),...seen,gone:true};
    }
    const at=this.focus(c,s,way,into,light,seen.also?.filter(p=>'told' in p)??[]);
    return at.into&&seen.street?{...at,street:seen.street,...(seen.right?{right:seen.right}:{})}:at;
  }

  /** Whether the stage in hand is about this road user though its way is clear of the car's: one to wait for (signalling to turn
   * off before the car, and not to be trusted: Pontefract 2), or the first to wait on its place with going as the answer. */
  private firstAsked(c:ChallengeDef,id:string|undefined):boolean{
    const i=c.stages.findIndex(x=>x.id===this.stage);
    return c.stages[i]?.safe==='wait'||c.stages[i]?.safe==='go'&&!c.stages.slice(0,i).some(x=>c.place[x.id]?.when?.actor===id);
  }
  /** Whether someone at `at`, on their way to `next`, is still coming towards the car. */
  private isAhead(at:Vec2,next:Vec2,car:Vec2):boolean{return (next.x-at.x)*(car.x-at.x)+(next.z-at.z)*(car.z-at.z)>0}

  /** The place a question with no road user in it is about: the places to pull up, the lights, where the car is to stop or
   * turn; and a car waiting there, which the question may speak of. */
  private focus(c:ChallengeDef,s:number,way:Vec2[],into:Vec2|null,light:Vec2|null,told:NonNullable<Subject['also']>):Subject{
    const spots=c.place[this.stage]!.spots;
    if(spots?.length)return {at:spots[Math.floor(spots.length/2)]!,up:[0,1.5],way,also:spots.map(p=>({x:p.x,z:p.z,y:.2}))};
    const here=this.assist.pointAt(s),on=this.assist.pointAt(s+2);
    const near=(p:Vec2)=>(p.x-here.x)*(on.x-here.x)+(p.z-here.z)*(on.z-here.z)>0&&Math.hypot(p.x-here.x,p.z-here.z)<SUBJECT_AHEAD*.75;
    const also=c.starts.flatMap(st=>{const a=this.scene.actor(st.actor);return a&&(a.present||a.started)&&near(a.pose.position)?[{x:a.pose.position.x,z:a.pose.position.z,y:1}]:[]});
    if(light)return {at:light,up:LIGHT_UP,way,into,also:[...also,...told]};
    // (Waiting to go on to a roundabout: the right is looked at, for whoever comes round. East Kilbride 1.)
    const ring=this.rings.find(r=>r.from&&s<=r.on+1&&r.on-s<RING_NEAR);
    if(ring)return {at:ring.from!,meets:this.assist.pointAt(ring.on+2),way,into,also,gone:true};
    const i=c.stages.findIndex(x=>x.id===this.stage),stops=c.stages.slice(i+1).map(st=>this.s(c.place[st.id]!.pause.at)).find(v=>v>s+6);
    const to=stops??Math.max(s+PLACE_AHEAD,Math.min(this.s(c.endAt),s+2*PLACE_AHEAD));
    return {at:this.assist.pointAt(into?Math.min(to,this.turnAt(s)??to):to),up:[0,1.5],way,into,also};
  }

  /** Path metres of the car's next turn (its heading TURNED from now), within TURN_REACH, or null. */
  private turnAt(s:number):number|null{
    for(let d=2;d<=TURN_REACH;d+=2)if(Math.abs(this.assist.turnBetween(s,s+d))>TURNED)return s+d;
    return null;
  }
  /** The road the car turns into in this challenge, INTO metres past the turn. */
  private turnsInto(c:ChallengeDef,s:number):Vec2|null{
    if(/^(pulling up|moving off)/i.test(c.title))return null;
    const at=this.turnAt(s);
    return at===null||at>this.s(c.endAt)+2*INTO?null:this.assist.pointAt(at+INTO);
  }
  /** The car's way on along that road, STREET metres past the turn: what is to be looked into. */
  private streetOf(s:number):Vec2[]{
    const at=this.turnAt(s);
    return at===null?[]:STREET.map(d=>this.assist.pointAt(at+d));
  }
  /** The way whoever comes from the right would, waiting to go on to a roundabout. */
  private fromRight(s:number):{right?:Vec2[]}{
    const right=this.rights.find(r=>s<=r.on+1&&r.on-s<RING_NEARING)?.way;
    return right?.length?{right}:{};
  }
  /** The head of the challenge's own lights, ahead of the car and near enough to matter. */
  private lightAhead(c:ChallengeDef,s:number):Vec2|null{
    if(!c.lights)return null;
    const d=this.s(c.lights)-s;
    return d>-2&&d<SUBJECT_AHEAD?this.scene.lightHead?.(c.lights)??null:null;
  }

  /** The lane and signal chosen before this challenge's junction: marked and kept with its decisions. */
  commit(commit:Commit,answer:CommitAnswer):CommitVerdict{
    const c=this.route.challenges[this.challenge]!;
    const verdict=judgeCommit(commit,answer);
    this.records.push({challengeId:c.id,stageId:COMMIT_STAGE,sequence:commitSequence(answer),explain:commitReason(commit),
      verdict:{decision:'none',intervened:false,next:this.stage,faults:counted(verdict.faults.map(f=>({...f,challengeId:c.id,stageId:COMMIT_STAGE,ruleId:`commit-${f.heading}`,at:null})),this.records.flatMap(r=>r.verdict.faults))}});
    return verdict;
  }

  /** The gap kept with the decision just marked. */
  get lastGap():JudgedGap|null{return this.last?.gap??null}

  /** Where the signal goes off after the challenge in hand (path metres): past its roundabout, once its turn is done, or where it is over. */
  private signalOff(c=this.route.challenges[this.challenge]!,stage=this.stage):number|null{
    if(c.selfCancel===false)return null;
    // (Out round a bus: once the car is beside it.)
    const bus=c.passes&&this.route.actors.find(a=>a.id===c.passes);
    if(bus){
      // (Beside it on this pass: the way may come by that stop again, straight through where the bus stood. York 3, Newport 2.)
      const p=bus.path[0]!,far=(s:number)=>{const q=this.assist.pointAt(s);return Math.hypot(q.x-p.x,q.z-p.z)},end=Math.max(this.s(c.endAt),this.s(c.quietUntil??c.endAt));
      let best=this.s(c.place[stage]!.pause.at);for(let s=best;s<=end;s+=.5)if(far(s)<far(best))best=s;
      return best;
    }
    const from=this.s(c.place[stage]!.pause.at),to=this.s(c.endAt),ring=this.rings.find(r=>r.off>from&&r.on<to);
    const turned=c.turn?signalOffAt(s=>this.assist.pointAt(s),from,to,c.turn,/^moving off/i.test(c.title)):null;
    return ring&&(turned===null||turned>ring.on)?ring.off+LEAVE_OFF:turned??to;
  }

  /** Plays on from the last decision. */
  continue():void{
    if(this.phase!=='submitted'||!this.last)return;
    const {verdict}=this.last;
    if(verdict.next==='done'){this.released=true;this.offAt=this.signalOff();this.goesOn=this.byItself()}
    else this.stage=verdict.next;
    this.phase='drive';
    this.scene.paused(null);
    this.scene.freeze(false);
  }

  /**
   * At lights the car goes on by itself: nobody is there to judge, so nothing is asked. Turned amber, it waits at red as at any lights
   * (`red`), then goes at green; with someone still crossing at green, once they are off the crossing (`who`). It looks both ways first.
   * `at`: where it stands meanwhile (path metres).
   */
  private goesOn:{at:number;red:boolean;stood:number;looked:number;who?:string}|null=null;
  private byItself():DecisionRunner['goesOn']{
    const c=this.route.challenges[this.challenge]!,place=c.place[this.stage]!,line=c.lights?this.s(c.lights)-HALF_LENGTH-RED_BEHIND:0;
    if(!c.lights)return null;
    // (Too near to stop: on through, the lights red behind it. Decided here, not by the car's own measure of it.)
    if(place.lights==='late-amber'){const own=this.ownLight(c);if(own)this.amberGo.set(own.id,true);return {at:Infinity,red:true,stood:0,looked:0}}
    if(place.lights==='amber'){const own=this.ownLight(c);if(own)this.amberGo.set(own.id,false);return {at:line,red:true,stood:0,looked:0}}
    return place.lights==='green'?{at:place.pause.kind==='stop'?this.s(place.pause.at):line,red:false,stood:0,looked:0,...place.when?{who:place.when.actor}:{}}:null;
  }
  private goOn(g:NonNullable<DecisionRunner['goesOn']>,speed:number,s:number):void{
    const c=this.route.challenges[this.challenge]!;
    // (On through the amber: over once the car is past the junction, and the set is let go.)
    if(g.at===Infinity)return;
    if(speed<.05)g.stood+=1/60;
    if(g.red&&g.stood>=RED_AT_LINE)g.red=false;
    if(g.red||(this.shows(c)??'green')!=='green')return;
    // (In a queue there: it goes as the queue does, and looks on the way.)
    if(s<g.at-AT_LINE&&!g.who){this.goesOn=null;return}
    if(g.who){const x=this.scene.actor(g.who);if(x&&x.present!==false&&x.travelled<along(x.path,x.path.at(-1)!)-.3)return}
    if(speed>=.05)return;
    const was=g.looked;g.looked+=1/60;
    if(!was)this.scene.look?.('right');
    else if(was<LOOK_EACH&&g.looked>=LOOK_EACH)this.scene.look?.('left');
    if(g.looked>=2*LOOK_EACH){this.scene.look?.(null);this.goesOn=null}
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
