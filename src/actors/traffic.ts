import {lightsAtEnd} from '../world/signalLines';
import {nearRoad,pointAtAlong,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {forAnotherRoad,type LiveStop} from '../world/trafficSignals';
import type {KerbFootprint} from '../world/townscape';
import {boxesOverlap,overlapDepth,type Box} from '../world/obstacles';
import {pointToBox} from '../world/collisions';
import {joinsJunction,throughMini,type MiniRoundabout} from '../world/miniRoundabout';
import {layoutRoundabouts} from '../world/roundaboutLayout';
import {ahead as round,aroundRing,onceMore,onRing,project,ringLanes,stretchAt,type RingLanes} from '../world/roundaboutLanes';
import {laneMiddle,lanesFor,lanesOn,roundPoints} from '../world/roadLanes';
import {bannedAt,bannedNext,wayKeyOf,type Banned} from '../world/bannedTurns';
import {closedEnd} from '../world/closedEnds';
import {junctionMouths} from '../world/junctionControls';
import {drivingView,halfArms} from '../world/roundabouts';
import {passingRoads} from '../world/passingRoads';
import {roadHalfWidth} from '../world/roadGeometry';
import {LEARNER,circleOf,holderIn} from './circles';
import type {ColourName} from './colourNames';
import {FREE,NarrowPlaces,type Stretch,type Turn} from './narrowPlaces';
import {pieceAt,routeSums} from './routeSums';
import {JAM_AFTER,Jam,RETIRE_AFTER,STOOD_BY,headOf,lastSeconds} from './jam';
import {insideWorks,nearWorks,roundWorks} from '../world/roadworks/turns';
import {sOf,type Works} from '../world/roadworks/works';
import {zebraLines,type ZebraLine} from './zebras';
import {KEEP_AHEAD,VAN_LOOKS,WORK,bigRoad,carSized,isBig,isLong,isTall,vanLook,wayFrom,workMix,type WorkId,type WorkKind} from './vehicleKinds';
import {SHORT_OF_WAY,wayMeets,type StepOut} from './stepOut';
import {headingFromDirection,type Location,type Pose,type Road,type Seconds,type SimModule,type Vec2} from '../contracts';
/** A slip road (or a way across the middle of a junction), by its class: the road it joins goes first. */
const slip=(road:Road)=>/^(motorway|trunk|primary|secondary|tertiary)-link-/.test(road.id);
const roadLength=(road:Road)=>road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);

/**
 * Background traffic on a generated area's road network: cars that drive the mapped roads in the left lane at a
 * believable speed for the road, pick a way on at each junction, ease past parked cars, give way at mini-roundabouts,
 * keep their distance from each other and slow or stop for the learner's car (on a narrow stretch they give way to it,
 * and one face to face with it backs up to a space). A learner getting nowhere a while (standing, or edging to and
 * fro) is waiting for them: they stop giving way and edge by, beside it or round it. At junctions they follow the
 * Highway Code: out of a side road (give way or STOP lines, as marked) only into a safe gap in the main road's
 * traffic, after a full stop at a STOP line (rules 170–172); turning right off the main road, they wait for oncoming
 * traffic (rule 180). Following is the Intelligent Driver Model (Treiber, Hennecke and Helbing, 2000): smooth, with a
 * safe gap. Scenery: they are solid (the learner can hit them) but never assessed. Now and then one is a motorbike
 * (about 1 in 15: MOTORBIKE_EVERY), brisker, in a narrower box, otherwise driven as a car. Cyclists ride among them, near the
 * kerb; cars overtake them with 1.5 m to spare (rule 163) when the road ahead is clear. Traffic gathers at junctions
 * rather than along straight roads: cars come in near junctions and seldom head down the learner's road towards it,
 * and keep out of cul-de-sacs (one that turns into one parks at the end). Kept to the streets round the learner: a
 * car that drifts too far away, stands a long while, or has parked at a dead end comes back elsewhere, always out of
 * the learner's sight (never vanishing in view).
 */

export interface TrafficCar{id:string;kind:'car'|'bus'|'cycle'|'motorbike'|WorkKind;/** Which van, lorry or emergency vehicle it is, and which of its colours it wears (vehicleKinds.ts). */as?:WorkId;look?:number;pose:Pose;speed:number;colour:string;model:number;visible:boolean;halfLength:number;halfWidth:number;
  /** Which way it is signalling: for a turn coming up (in good time), round a roundabout and off it. */
  indicating?:'left'|'right'|'off';
  /** Pulled in and parked at the end of a cul-de-sac (or behind one parked there): not traffic standing about. */
  parked?:boolean}
/** A leg, with what may not follow it. */
const after=(leg:Leg,next:Banned|true|undefined):Leg=>next instanceof Map?{...leg,next}:leg;
interface Leg{points:Vec2[];lengths:number[];road:Road|null;dir:1|-1;cruise:number;lane:number;
  /** The road after it, chosen before the car is on it (a short one: null, no way on). */
  then?:Leg|null;
  /** The road it was come on to from. */
  cameBy?:Road;
  /** The way through the junction to that. */
  thenVia?:{to:Leg;leg:Leg};
  /** The node this leg ends at (a road end or a junction), or −1. */
  endNode:number;
  /** What may not follow it: come on to by the first turn of a banned way of two or more (world/bannedTurns.ts). */
  next?:Banned;
  /** Where it turns off into a side road part-way along (the leg ends there). */
  exit?:{road:Road;dir:1|-1}|undefined;
  /** Where on the road the leg ends (metres along the road's own direction). */
  endAlong?:number;
  /** The road after it that its lane was taken for. */
  laneFor?:Leg;
  /** Its turn off into the side road (`exit`) is to the right: across the oncoming lane. */
  rightTurn?:boolean;
  /** A one-way carriageway that meets a two-way road at its start or end (a split): the lane offset kept there, eased
   * to the carriageway's own over SPLIT_EASE metres, so the two directions pass each side of the meeting point. */
  splitStart?:number;splitEnd?:number;
  /** Over how many metres (SPLIT_EASE, where not given): only as far as the other carriageway is close beside it. */
  easeStart?:number;easeEnd?:number;
  /** On at its end into another one-way road: no moving over for the two-way road it meets there. */
  onOneWay?:boolean;
  /** The way the car was going on the road before it, at that one's end. */
  came?:Vec2;
  /** Round a bigger roundabout: its lanes, and where each move out a lane begins (metres along). */
  ring?:RingLanes;shifts?:number[];
  /** How often it has gone round once more, the learner standing where it was to move out. */
  more?:number;
  /** Drawn where the car goes (its lane offset is 0), not along the middle of a road: the way through a mini-roundabout. */
  inLane?:boolean;
  /** The way it runs at each of its points (worked out when first driven). */
  ways?:Vec2[]}
/** A turn from one road into another at a plain junction (not round a roundabout), as it is driven: a curve from the lane in to
 * the lane out, in place of the last `before` metres of the one leg, the `middle` between them and the first `after` of the
 * other. */
interface Bend{before:number;middle:number;after:number;points:Vec2[];headings:number[];lengths:number[];signal:'left'|'right'|'off';
  /** How often a wheel is off the road on it, or the car turns on the spot (20 for each time). */
  off:number;
  /** By way of a short piece of road: how much of the middle is before that. */
  first?:number}
/** Somebody's poses along their way, and two more between any two that turn by more than this (radians): 1.5 m apart, the tail swinging out at a bend was
 * at its furthest between them, and went over the nose of one that stood clear of both (Derby Alvaston 1, a mini-roundabout). */
const SWINGS=.12;
/** One driving on at this speed (m/s) or more is by before a tail due this much later (seconds) comes. (Stopped there for it, half round its turn, it was run
 * into: Bredbury Manchester 2, Essex Avenue.) */
const SWINGS_BY=2,SWINGS_IN=3;
/** (`till`: only as far along their way as this, metres; 0: all of it.) */
export function closer(way:ReadonlyArray<Pose>,till=0):Pose[]{
  return way.flatMap((q,i)=>{
    if(till&&Math.hypot(q.position.x-way[0]!.position.x,q.position.z-way[0]!.position.z)>till)return [q];
    const b=way[i+1],turn=b?Math.atan2(Math.sin(b.heading-q.heading),Math.cos(b.heading-q.heading)):0;
    return b&&Math.abs(turn)>SWINGS?[q,...[1/3,2/3].map(k=>({position:{x:q.position.x+(b.position.x-q.position.x)*k,y:0,z:q.position.z+(b.position.z-q.position.z)*k},heading:q.heading+turn*k}))]:[q];
  });
}
/** A point of a car's way ahead: how far off, and the most it goes there (m/s). */
/** `out`: where it is there, gone out of its lane round those parked along it. */
interface WayPoint{x:number;z:number;d:number;v:number;out?:Vec2}
interface Driver{
  /** The parked cars near it, and where it was when they were picked out. */
  parked?:{x:number;z:number;cars:TrafficOptions['parked']};
  car:TrafficCar;leg:Leg;s:number;lat:number;next:Leg|null;
  /** The turn at the end of this road, or the one it is coming out of (null: none there); by way of a short piece of road
   * between the two, where the corner is at one end of that and the road carries on at the other. */
  bend?:{from:Leg;via?:Leg|undefined;to:Leg;turn:Bend|null}|undefined;
  /** Who keeps the junction it waits at busy. */
  busyBy?:string|undefined;
  /** When it next asks whether its way out has since been taken (queuedOut). */
  outAt?:number;
  /** The question it was brought in for (`moments`). */
  cast?:string|undefined;castUntil?:number;
  /** Its place then is a long way off. */
  castFar?:boolean;
  /** How far it has still to go to where it is to be then (metres), and how long it has (seconds). */
  castLeft?:number|undefined;castIn?:number|undefined;
  /** A way of its own to be at a place just as the question comes (`railTo`), and how far on it is (metres). */
  rail?:Rail|undefined;railAt?:number;
  /** The way it came: its way through the junction before this road, the road before that, and so on (the last few). */
  came?:Leg[]|undefined;
  /** The way on at the end of this road, chosen in good time before it (to signal for it). */
  upcoming?:Leg|null|undefined;
  /** The signal for the turn coming up (worked out with the way on; kept round a roundabout). */
  signal?:'left'|'right'|'off'|undefined;
  /** Buses: seconds left at the current stop, and the stops already served on this leg. */
  dwell:number;served:Set<number>;stop?:number;
  /** Buses: the legs it has just come along, the last first, and the turn it came out of: where its back wheels still are. */
  past?:readonly Leg[];outOf?:Driver['bend'];before?:Driver['bend'];after?:Driver['bend'];
  /** Seconds stood still (not at a bus stop): after a while, a car stuck behind another that is also waiting creeps on. */
  waited:number;
  /** Seconds stopped nose to nose with the stopped learner, in each other's way. */
  faceOff?:number;
  /** Waiting behind a parked car (or the learner standing) for traffic coming the other way to pass. */
  heldBack?:boolean;
  /** Tucked in to the kerb to let a stopped learner through a narrow gap (until the learner has gone by). */
  squeezing?:boolean;
  /** Driving on out of a tangle with this car (ignoring it until clear of it). */
  through?:Driver|undefined;
  /** Let go out of a ring of them, each behind the next (unring): so much longer past any that stand there (seconds), and how often. */
  out?:number;
  outs?:number;
  /** Held by another standing in its way, at a junction (seconds), how often room has been made for it since, and how long
   * it slips by all the same; held in a tangle all the same, body to body (seconds),
   * and who it then let go first instead. */
  heldBy?:number|undefined;tries?:number;slip?:number;
  /** How often it could not, with no room to be clear of it after. */
  tight?:number;
  /** Standing while this one slips by it, for this long yet (seconds). */
  stay?:{for:Driver;left:number}|undefined;
  held?:number;gaveUp?:string|undefined;
  /** Waved on by the learner standing waiting for it (seconds left): it no longer waits for the learner, only keeps
   * from touching it. */
  wavedByLearner?:number;
  /** Waved on through a junction where everyone stood waiting for someone else (seconds left). */
  waved?:number;
  /** Edging past the learner standing beside its way, where there is room (seconds left). */
  creep?:number;
  /** Whether the current leg ends with no way on: false, or how far short of its end to stop (metres; worked out near
   * its end, cleared with each new leg). */
  deadEnd?:false|number|undefined;
  /** Moving over, away from the learner standing askew beside it, until it is by. */
  leans?:true|undefined;
  /** Stood just past the learner standing beside it: a little further on it is clear of them. */
  leaves?:boolean|'round'|undefined;
  /** Stopping short of a junction kept clear: how far over its edge it has rolled as it does (metres). */
  over?:number|undefined;
  /** Along the current leg, where it reaches a mapped ring's outer edge (worked out at the ring; cleared with each leg). */
  ringEdge?:number|undefined;
  /** At the end of a side road (give way or STOP lines) or turning right: stopped at the line (STOP), or going. */
  atLine?:'stopped'|'going'|undefined;
  /** The road along which, leading the learner, it has chosen again to go straight on (below). */
  led?:Leg|undefined;
  /** A cyclist: how long it has led the learner's car (seconds), and the road at whose end it now turns off for that. */
  leads?:number;turnsOff?:Leg|undefined;
  /** Backing up to make room for the learner (or another car) it met face to face where neither could pass: who it
   * makes room for, and how far it has backed. */
  backing?:{for:string;moved:number;least?:number;stuck?:number;far?:number;
    /** Its last step back would have brought it into touch (so was not taken). */
    touching?:boolean;
    /** Met the learner askew at a corner: back until that is free. */
    askew?:boolean;
    /** Off the learner's way, or one of the queue behind that one: how often it has begun again. */
    tries?:number;
    /** How far back the place is it goes to, off the learner's way (metres; null: none near, it backs as for anybody), and how far across the road there. */
    place?:{back:number;lat:number}|null;
    /** More room wanted than the first time (the other could still not get by). */
    extra?:number}|undefined;
  /** It backed, and has not yet gone by what is parked ahead of it. */
  wentBack?:boolean;
  /** These stand for it, in the end: it goes first, off this road. */
  goesBefore?:{from:Leg;ids:Set<string>};
  /** When it was last held up by the learner. */
  heldAt?:number;
  /** One standing at a narrow place that it goes on past: that one waits, in the end, for those behind this one. */
  goesBy?:Driver|undefined;
  /** Tucked in, waiting for this one to come by (the learner, or a car's id) after backing up; and for how long. */
  /** Told to make way out of a circle, until then (this traffic's clock, seconds): nobody waves it on meanwhile. */
  gives?:number;
  yieldTo?:{for:string;waited:number;extra?:number;across?:Leg;askew?:boolean;
    /** With what room it could make, not all it wanted: for no longer than MADE_DO. */
    madeDo?:boolean;
    /** Backed off the learner's way (`tries`: as above): until the learner is by, or does not come. */
    tries?:number}|undefined;
  /** On its way by the learner standing (or getting nowhere) beside its way, on this side of it. */
  byLeft?:boolean;
  /** The lights last seen at green, ahead in its lane, and when. */
  sawGreen?:{id:string;at:number};
  /** The traffic light (its stop's id) it has chosen to stop at on amber, or to go on through (too close to stop), until
   * that light is green again. */
  amberStop?:string|undefined;amberGo?:string|undefined;
  /** Near a circle kept clear: whether its way through ever comes near the learner's or a scenario road user's (never,
   * or past well before them, or it meets them), and how long ago that was worked out (seconds). */
  goes?:'never'|'before'|'meets'|undefined;goesAge?:number;
  /** Lights ahead of it that it is to stop at. */
  red?:boolean;
  /** The way through the junction ahead to `to`, as worked out for that: the one it then drives. */
  via?:{to:Leg;leg:Leg}|undefined;
  /** At a narrow place (parked cars leaving room for one): whether it goes, or how far on it waits. */
  turn?:Turn;
  /** Asked to make way for the learner's car, and when; and to turn off once out of its sight. */
  asked?:number;leaving?:boolean;
  /** The road's end it has stood long enough at for the learner on its way to a parked van to go by first. */
  waitedOut?:Leg;
  /** Giving way at its line now to the learner on its way to one. */
  letsBy?:boolean;
  /** Let out of a narrow place by the learner waiting for it: on through whatever is kept clear (seconds left). */
  letOut?:number;
  /** Diagnostics: what it slowed for last. */
  /** How long the learner has stood beside it (seconds) as it waits to move out a lane on a ring. */
  besideStood?:number|undefined;
  /** How long it has stood there for everyday traffic coming by (seconds). */
  lineBy?:number|undefined;
  why?:string}

const HALF_LENGTH=2.2,HALF_WIDTH=.95,BUS={halfLength:5.75,halfWidth:1.275},CYCLE={halfLength:.9,halfWidth:.35},MOTORBIKE={halfLength:1.05,halfWidth:.5};
/** One of the cars in this many is a motorbike (the 9th, 24th, ...: none among the fewest cars). */
const MOTORBIKE_EVERY=15,MOTORBIKE_AT=8;
/** Riding this far in from the kerb (centre of the bicycle, metres). */
const CYCLE_KERB=.85;
/** Room left passing a cyclist (Highway Code rule 163: at least 1.5 m at up to 30 mph). */
const CYCLE_ROOM=1.5;
/** It pulls in this far ahead of them (metres); a pass is looked at for this long at most (seconds). */
const PULLS_IN=1.5,PASS_LONGEST=12;
/** Room a car wants, its own length besides, to pull in between a cyclist it passes and whatever is ahead of them (metres). */
const PULL_IN=4;
/** A carriageway narrower than this (metres) has room for one car at a time: traffic gives way to the learner on it. */
const NARROW=5.8;
/** Backing up out of the learner's way: this fast (m/s), at most this far (m). */
const BACK_SPEED=1.6,BACK_MAX=45;
/** One that backed goes out round what is parked ahead of it, not over its corner, until the learner is this far gone by (metres). */
const BACKED_FOR=40;
/** How far on the learner's way is looked at for whether it would run into one backing for it (metres). */
const RUNS_ON=2;
/** One on its way through a junction leans no further over than this from it where that takes a wheel to the edge of the road (metres). */
const LEANS=.2;
/** One held up by the learner still is for this long after it could go on (s). */
const HELD_ON=1;
/** The learner standing for this long with the corner free is not coming (s). */
const CORNER_WAITS=5;
/** One that met the learner askew at a corner backs this far, and waits until it is by, or this far off (metres). */
const ASKEW_BACK=6,ASKEW_GONE=25;
/** Askew: this much (cosine, 18 degrees) off straight on to each other. */
const ASKEW=-.95;
/** How many pieces of the way it came a car can back over (roads, and ways through junctions). */
const CAME_BY=6;
/** Two pieces further apart than this where it backs from one to the other (metres) do not meet. */
const BACK_APART=.3;
/** Parked cars this far ahead (metres) are passed: the car eases out this fast (m/s sideways) to clear them. */
const PASS_AHEAD=24,SIDEWAYS=1.3;
/** Backing for a question's own, it is out of that one's way once it has gone back this far, and is this clear of it all along (metres); half the width of one. */
const TUCKED_FROM=.4,TUCKED_CLEAR=.3,WAY_HALF=.9;
/** Those parked no further than this left of a car's lane are gone round (metres), with this much room; going out to do it, and back, this far
 * over for each metre on. */
const PASSED_WITHIN=3.2,PASSED_WITH=.35,OUT_A_METRE=.2;
/** Parked no further than this from the middle of a road (metres), one is along it. */
const PARKED_BY=8;
/** Behind its lane where the lane moves over, a car gains on it by this much (m/s). */
const LANE_CATCH=.3;
const ACCEL=1.6,BRAKE=4.5,GAP=7;
/** The Intelligent Driver Model: acceleration and comfortable braking (m/s²), time headway (s), and the gap kept
 * standing behind another car (m). Other things ahead (the learner, a line) keep the wider GAP. */
const IDM={a:ACCEL,b:2.2,T:1.4,s0:2.5};
/** A gap in the main road's traffic taken out of a side road or across the oncoming lane (seconds). */
const SAFE_GAP=4;
/** How far the learner's car comes in that time from this speed (m/s; metres): it may be gaining speed, as after a stop. (By its speed of the moment one
 * that stood to turn right set off across it: Durham 2.) */
const comesIn=(speed:number)=>Math.min(SAFE_GAP*Math.max(speed,LEARNER_CRUISES),SAFE_GAP*speed+LEARNER_PULLS*SAFE_GAP**2/2);
/** In a free drive or a mock test, for one turning right with the learner coming: the learner may pull away as fast as this (m/s²) up to this speed (m/s),
 * and is to be this long behind it as it is clear (seconds), so far past the end of its road (metres). */
const LEARNER_CRUISES=11.2,LEARNER_PULLS=1.5,LEARNER_FASTEST=13.4,CLEAR_BY=1,CLEAR_AT=4;
const SPLIT_EASE=25;
/** Traffic comes into and leaves a mini-roundabout this far out from its middle (of its radius). */
const MINI_EDGE=1;
/** Two standing this long (seconds) at a junction with others going by: a knot, undone as one with all standing is. */
const KNOT_WAIT=20;
/** So much of a road past its last turning is a stub: too short to stand in clear of the turning (metres). A longer end (38 m, Goodmayes, Abbotsford
 * Road) has the room, and all sent off before it met in the mouth of the side road. */
const STUB_END=25;
/** And for a bus, no more than this: its length, the hedge at the edge of the area and the mouth of the turning. */
const BUS_STUB=2*5.75+7;
/** A road that begins this near another's end leads on from it (metres). */
const NEAR_END=8;
/** The shortest dead end a car turns into (metres, from the middle of the road it comes off): half that road, and the car clear
 * of its mouth. */
const STANDING_ROOM=12;
/** A way out to the edge of the area no longer than this (metres) is not taken while a car stands at the end of it. */
const QUEUE_OUT=120;
/** Shorter than this, a way out to the edge of the area has room for one car to stand, and none behind it (metres). */
const STUB_OUT=21;
/** A long one needs this much road to stand at the edge of the area clear of the junction (metres). */
const LONG_OUT=18;
/** How far from the end of a road the junction there reaches, at the least (metres). */
const NODE_CLEAR=4;
/** The least of its road a car has behind it to back up (metres). At 4 m, a bus and a motorbike come out on to a road side by
 * side, each 3 m along it, each in the other's way, stood there for good. */
const BACK_ROOM=2;
/** Backing, a car stays this far off one parked behind it (metres). */
const CLEAR_OF_PARKED=.3;
/** The shortest road a car backs on to round a corner (metres). */
const BACK_ROAD=4;
/** Two going opposite ways have passed each other once their middles are this far by (of their two half lengths). */
const PASSED=.6,/** (Past the learner's car: a hand's width all the same.) */PASSED_PADS=[.3,.25,.04,0] as const,/** (Leaving it behind.) */LEAVES_PADS=[.27,.04,0] as const,/** (Round a turn: a corner of it comes by, a third of a metre off.) */ROUND_PADS=[.2,.04,0] as const;
/** Backing out from beside another it may brush it by this much (metres): side by side on a bend a centimetre apart, its front
 * swung a hair towards the other as it backed, every step of it was refused, and the two stood there for good. */
const BRUSH=.05,/** (Once refused this long, seconds.) */REFUSED=1.5;
/** A car slips by another it is tangled with into no room at all only after this many tries (MAKE_ROOM seconds each). */
const NO_ROOM=2;
/** So many rounds a knot is left to loosen before one goes by where that takes it into the other. */
const LOOSEN=2;
/** The longest single-track stretch looked along to its other end before going in (metres). */
const SEE_ALONG=150;
/** The learner standing this long (seconds) in a single-track stretch has pulled up there: nobody waits for it to come out. */
const PULLED_UP=60;
/** A wider road this short (metres) at the end of one is where the learner comes out: waited short of, not on it. */
const SHORT_END=18;
/** One that could make only some room waits there this long for the other to come by (seconds). */
const MADE_DO=10;
/** As slow as this (m/s), a car in the way of a scenario's road user stays put rather than edge on. */
const CRAWL=1.8;
/** A scenario's road user standing in the way this long (seconds) is gone by rather than waited for. */
const OTHER_STANDING=12;
/**
 * Room never closed by a step of its own (metres, body to body): from the learner's car, and from a scenario's own road
 * users. Checked at each of these in turn, so one already inside the outer is still kept from coming nearer.
 */
// (Step by step down to touch: one already nearer than the first comes no nearer still. With that one alone, a car creeping past, once
// within it, moved over into the learner's standing car: Worksop 2, Lady Walk.)
// (Both of the learner's lists hold at .28: one edging by in every other step crossed .3 in a step that asked .28, and .28 in one that asked
// .3 and .24, and was held at neither: .246 m from the learner's standing car. Nottingham Colwick 3, Victoria Road.)
const KEEP_OFF={learner:[.3,.28,.24,.18,.13,.08,.04,0],/** (Edging by the learner.) */edging:[.08,.04,0],/** (Careful.) */edgingCareful:[.28,.24,.18,.13,.08,.04,0],other:[.15,.06],
  /** From the way a scenario's road user is about to go: it keeps to its path and gives way to no one but the learner,
   * so a car standing a hand's width off that path, or pulling into it just ahead, was run into (Isleworth's bus at
   * Worton Road, Chesterfield, Brentwood, Enfield). */
  way:[.3]} as const;
/** Touching the learner's car: no step takes it this much deeper (metres; less is the sums' own), nor on past it where it is this deep in it. */
const DEEPER=1e-4,SCRAPE=.3;
/** The room a bus or lorry keeps between its body and the learner's car as it moves over past it (metres). */
const TAIL_OFF=.3;
/** A way on turning more than this far back (about 150°, as cosine) is a U-turn: traffic never takes one. */
const UTURN_COS=.87;
/** One about to move out a lane on a ring stands so long (seconds) for everyday traffic coming by in the next one: then it goes once more round (`roundAgain`). */
const LINE_BY=10;
/** A turning head (its arm, or the loop at the end of a close) shorter than this has no room to come round in: back out of it on to the same road is a
 * U-turn, and it is a dead end (metres). (Cars swung round over the grass; from 15 m up every one is driven on the road.) */
const TURNING_HEAD=12;
/** So far into where a turn's curve would be (metres), one that has only now chosen its way is late for it. */
const LATE_TURN=1;
/** The lane offset a car keeps at distance `s` along a leg (left of the road's centre, metres). */
function laneAt(leg:Leg,s:number):number{
  const end=leg.lengths.at(-1)!-s,e0=leg.easeStart??SPLIT_EASE,e1=leg.easeEnd??SPLIT_EASE;
  if(leg.splitStart!==undefined&&s<e0)return leg.splitStart+(leg.lane-leg.splitStart)*s/e0;
  if(leg.splitEnd!==undefined&&!leg.onOneWay&&end<e1)return leg.splitEnd+(leg.lane-leg.splitEnd)*Math.max(0,end)/e1;
  return leg.lane;
}
/** The same, on a way through a junction too. */
const laneOn=(leg:Leg,s:number)=>leg.road?laneAt(leg,s):leg.lane;
/** A lorry goes on to a road only with this many more ways on for one after it. */
const BIG_AHEAD=3;
/** A hedge closing a road at the edge of the area is no further than this from the road's end (metres). */
const HEDGE_NEAR=8;
/** A long one waits at a corner for the learner coming this near along the road beyond it (metres). */
const OUT_BEYOND=45,INTO_TURN=30;
/** Stood this long (seconds), one goes on past another that cannot come until it has gone; and that is looked for through so many cars. */
const HOLDS_AFTER=3,HOLDS_CHAIN=10;
/** From the bollard on a roundabout's island back to where the road is clear of the island, and room to pull in again (metres). */
const ISLAND_LONG=20;
/** Backing towards roadworks, one stops with its back this far from the first of their cones (metres). */
const WORKS_ROOM=1;
/** How far into a turn `s` along one of its legs is (metres; below 0 before it). */
function intoTurn({from,via,to,turn}:NonNullable<Driver['bend']>,leg:Leg,s:number,pastVia=false):number{
  const b=turn!;
  if(leg===from)return s-(from.lengths.at(-1)!-b.before);
  if(leg===to)return b.before+b.middle+s;
  // (The piece between is the end of the middle, but for the way through on to the next road.)
  const l=via?.lengths.at(-1)??0,first=b.first??0;
  return b.before+(leg===via?Math.min(first+s,b.middle):pastVia?Math.min(first+l+s,b.middle):Math.min(s,via?first:b.middle));
}
/** From a two-way road into a one-way street with no other carriageway beside it, over this far (metres). */
const STREET_EASE=7;
/** Buses keep to roads with a centre line and lanes this wide (metres): not a test centre's or a shop's own road. */
const busRoad=(road:Road)=>road.markings.centre!=='none'&&road.lanes.width>=3;
/** Room between the middles of two cars passing each other where a road splits (metres). */
const SPLIT_ROOM=2.7;
/** Where a car drives on a two-way road (left of its centre, metres): the middle of its lane, of several the left-hand one; on a road one lane wide,
 * as far over as keeps its wheels off the pavement (half a lane over, the middle of the car was on the kerb). */
const laneOf=(road:Road)=>road.lanes.count>2?roadHalfWidth(road)-road.lanes.width/2:road.lanes.count>1?road.lanes.width/2:Math.max(0,Math.min(road.lanes.width/4,roadHalfWidth(road)-HALF_WIDTH-.15));
/** A turn of more than this (radians) is taken from the lane for it; a car moves over with this much room behind and before it
 * (metres), and no nearer than this to the end of its road. */
const LANE_TURN=.5,LANE_ROOM=4,LANE_LAST=12;
/** On a road of several lanes the way on is chosen this far from its end (metres), to be in the lane for it before the queue there. */
const LANE_AHEAD=75;
/** One lane for both ways: traffic only goes there when there is nowhere else to go. */
const singleTrack=(road:Road)=>!road.oneway&&road.lanes.count===1;
/** Cyclists' jerseys (bright, as most are). */
const JERSEYS=['#f97316','#0ea5e9','#facc15','#22c55e','#e11d48','#a855f7'];
// (No white, silver or pale grey: under the daylight they read as unpainted.)
const COLOURS=['#1f2a44','#6b4226','#7a1e1e','#2e3a2f','#4d5f73','#3f444b','#24476b','#1f4a47','#cc5a14','#14161a'] as const;
/** What each could be taken for, called by its colour from a car's seat. */
const TAKEN_FOR:Record<typeof COLOURS[number],readonly ColourName[]>={'#1f2a44':['blue','black'],'#6b4226':['brown'],'#7a1e1e':['red'],'#2e3a2f':['green','black'],
  '#4d5f73':['grey','silver','blue'],'#3f444b':['grey','black'],'#24476b':['blue'],'#1f4a47':['green'],'#cc5a14':['orange','red'],'#14161a':['black']};
const mph=(v:number)=>v/2.237;
/** How far each way from where the lane in and the lane out meet a turn is begun and ended (metres): the widest its wheels
 * have room for. */
const BENDS=[9,7.5,6,5,4,3,2] as const;
/** Turning right, its body no further than this over the middle of either road outside the junction (metres), where a turn no tighter
 * than the second has room for that: by the widest, cars came into the road beyond over its middle, at whoever stood or came there. */
const OVER_MIDDLE=.1,CUT_TIGHTEST=5;
/** A bus's: longer, and how far out from the corner it swings to bring its back wheels round (metres). */
const BUS_BENDS=[14,11,...BENDS] as const,BUS_WIDE=[0,1,2] as const;
/** What of a bus is to be over the road (ahead of its middle, and to each side; metres): its wheels, and its body but for
 * what may swing out over a kerb. */
const BUS_ON=[[2.8,1.1],[-2.8,1.1],[5.6,.7],[-5.6,.7],[0,1]] as const;
/** How far over from where it means to be a bus moves to keep all of itself over the road (metres; to its left). */
const BUS_OVER=[0,-.3,.3,-.6,.6,-.9,-1.2,-1.5] as const;
/** A bus moving over looks at others this near (metres), and does not move over at one. */
const BUS_LOOKS=20;
/** Stopping for someone at the kerb, traffic brakes no harder than this (m/s²); with no crossing there, once they have stood this long (seconds). */
const LETS_CROSS=2.5,LETS_AFTER=4;
/** How far a bus moves aside in a step from one its back swings at (metres). */
const BUS_AWAY=.03;
/** Room between a bus and a bollard's middle (metres). */
const BOLLARD_BY=.3;
/** A touch that a bus is out of again this much further on (metres) is a graze. */
const GRAZE=.15;
/** And no deeper than this (metres). */
const GRAZE_DEPTH=.02;
/** A turn with more of a bus off the road than this, on the way round, is one it does not take where there is another way. */
const BUS_TURN_OFF=3;
/** The same for the rest, by its wheels at some twenty places round the curve: more than a corner's kerb clipped. */
const TURN_OFF=12;
/** A learner standing this near a junction (metres along the road) is just round the corner for a car turning in. */
const JUST_ROUND=14;
/** Where a leg starts along its road. */
const startOf=(leg:Leg)=>({road:leg.road!,dir:leg.dir,at:sampleRoad(leg.road!,leg.points[0]!.x,leg.points[0]!.z).along});
/** How far its wheels are from the middle of a road user: ahead and behind, and to each side (metres). */
const wheelsOf=(kind:TrafficCar['kind']):readonly [number,number]=>isLong(kind)?[2.8,1.1]:kind==='car'||kind==='police'?[1.3,.75]:kind==='van'?[1.7,.85]:[.6,.1];
/** How hard one pulls away (m/s²). */
const pull=(car:{kind?:TrafficCar['kind'];as?:WorkId|undefined})=>car.as&&car.kind!=='car'?WORK[car.as].pull:ACCEL;
/** The size of a kind, where only that is known: the biggest of it. */
const sizeOf=(kind:TrafficCar['kind'])=>isLong(kind)?BUS:kind==='cycle'?CYCLE:kind==='motorbike'?MOTORBIKE:kind==='van'?WORK['van-large']:{halfLength:HALF_LENGTH,halfWidth:HALF_WIDTH};
/** Where the way on turns less than this (radians), it is a road carrying on: from one lane to the next over this far each
 * way (metres). */
const BEND_TURN=.45,CARRY_ON=6;
/** From how far before the end of a road that carries on, and to how far after, a car moves over to the next one's lane. */
const OVER=[[CARRY_ON,CARRY_ON],[1,9],[9,1],[3,12],[12,3],[CARRY_ON,12],[12,CARRY_ON],[CARRY_ON,18],[18,CARRY_ON]] as const;
/** Between a corner and a road that carries on, a piece of road shorter than this is driven as part of the corner (metres). */
const SHORT=12;
/** A learner standing in the road is passed only this far to one side, centre to centre (metres): two half-widths
 * and room between. */
const PASS_SIDE=2.45;
/** Signalling this far before a turn (metres). */
const SIGNAL_AHEAD=30;
/** Round a roundabout, signalling left this far before leaving it (metres). */
const RING_OFF=18;
/** A turn sharper than this (radians) is signalled for. */
const SIGNAL_TURN=.6;
/** Round a roundabout (radians, its way round): further than this is past twelve o'clock; less, the first exit. */
const ROUND_PAST_TWELVE=Math.PI*1.15,FIRST_EXIT=Math.PI*.6;
const dirOf=(a:Vec2,b:Vec2)=>{const l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
const startDir=(leg:{points:Vec2[]})=>dirOf(leg.points[0]!,leg.points[Math.min(1,leg.points.length-1)]!);
/** The way a line runs at each of its points: between the way in and the way out of it. */
const waysAlong=(points:readonly Vec2[])=>points.map((p,i)=>{
  const a=i?dirOf(points[i-1]!,p):null,b=i<points.length-1?dirOf(p,points[i+1]!):null;
  // (Two points in one place have no way between them.)
  const on=(v:Vec2|null)=>v&&(v.x||v.z)?v:null,u=on(a)??on(b)??{x:0,z:-1},w=on(b)??u,x=u.x+w.x,z=u.z+w.z,l=Math.hypot(x,z);
  return l>.05?{x:x/l,z:z/l}:w;
});
/** The same, for a way that comes in going one way and goes out going another: it is lined up with both. */
const waysFrom=(points:readonly Vec2[],inDir:Vec2,outDir:Vec2)=>{const w=waysAlong(points);w[0]=inDir;w[w.length-1]=outDir;return w};
/** A way round a roundabout with its corners taken off: where it leaves the way in, and lines up with the way out. */
const eased=(points:readonly Vec2[],inDir:Vec2,outDir:Vec2):Vec2[]=>{
  const n=points.length-1,a=points[0]!,b=points[n]!;
  if(n<2)return [...points];
  const l0=Math.hypot(points[1]!.x-a.x,points[1]!.z-a.z),l1=Math.hypot(b.x-points[n-1]!.x,b.z-points[n-1]!.z);
  const before={x:a.x-inDir.x*l0,z:a.z-inDir.z*l0},after={x:b.x+outDir.x*l1,z:b.z+outDir.z*l1};
  let p=[...points];
  for(let k=0;k<2;k++)p=p.map((q,i)=>{
    if(i===0||i===n)return q;
    const u=p[i-1]??before,v=p[i+1]??after;
    return {x:(u.x+2*q.x+v.x)/4,z:(u.z+2*q.z+v.z)/4};
  });
  return p;
};
const endDir=(leg:{points:Vec2[]})=>dirOf(leg.points[Math.max(0,leg.points.length-2)]!,leg.points.at(-1)!);
/** Signed turn from one direction to another (radians; positive to the right). */
const turnBetween=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
const sideOf=(turn:number):'left'|'right'|'off'=>turn>SIGNAL_TURN?'right':turn<-SIGNAL_TURN?'left':'off';
/** How long a road user waved on by the learner goes on without waiting for it (seconds). */
const WAVED_SECONDS=6;
/** A road leads on to one whose middle is no further from its end than this (metres). */
const LEADS_ON=7;
/** How far ahead (metres) a car sees a junction kept clear, to wait short of it. */
const QUIET_LOOKAHEAD=50;
/** Stopping short of it, it may roll over its edge by so much and stop there all the same (metres). */
const OVER_EDGE=4;
/** Nearer than this to the end of its road, it is at the junction already (metres). */
const AT_MOUTH=25;
/** One going the learner's way within this far ahead of it (metres), out of its sight, turns off this far before a junction kept clear. */
const LED_FROM=300,LED_TO=110;
/** A road ending this close to a junction kept clear (metres beyond its circle) leads into it. */
const QUIET_NEAR=40;
/** Nobody comes out of a side road on to the learner's way to a parked van less than this far ahead of the learner (metres), until it has waited so long (seconds):
 * by then the learner is by. */
const OUT_AHEAD=130,OUT_AFTER=25;
/** The learner's way ahead is looked at this often (metres: wayFrom's own), and this near it is on it (metres). */
const WAY_STEP=8,ON_WAY=10;
/** Tries at placing traffic on a road into a circle kept clear, going by, before any other road. */
const INTO_TRIES=30;
/** Road ends this near one another are one node (metres). */
const SAME_NODE=3;
/** One that was this near the learner (metres) is not set down on its way back there for so long (seconds). */
const CAME_NEAR=60,NOT_AGAIN=60;
/** Up to a junction and round its corner (m/s). */
const CORNER=3.5;
/** Traffic going on through a circle kept clear: this much of its way is looked at (metres), kept this far from anyone
 * else's (metres, middle to middle, for a car), or past it this long before them (seconds); looked at again this often
 * (seconds). */
const THROUGH_REACH=95,WAY_APART=2.6,WELL_BEFORE=2,THROUGH_EVERY=.2;
/** One already held is let on with this much more room than that (metres). */
const HELD_APART=.4;
/** Its way through is followed over no more pieces of road and junctions than this. */
const THROUGH_LEGS=10;
/** How far ahead of a car its way is told (metres). */
const WAY_SHOWN=45;
/** Going on to a mini-roundabout or a small one: this much of its way on to it (metres) is kept clear for anyone going
 * round who comes by it within this long (seconds). */
const ON_IT=7.5,COMES_BY=3;
/** Held up this long (seconds) by one standing in its way at a junction: one of the two backs. */
const MAKE_ROOM=4;
/** One this near to a side of a car's own (metres) is in its way; one coming by is straight on its way with its heading this near the opposite (cosine). */
const WIDTH_BY=2.4,STRAIGHT_BY=-.98;
/** A piece of road within a junction is shorter than this (metres). */
const SHORT_PIECE=8;
/** Its turn at the end of the road is this near (metres). */
const TURN_NEAR=15;
/** One slips by another at once where they are never in one another by more than this (metres). */
const NEARLY_CLEAR=.35;
/** One turning right that has set off waits after all for whoever comes on at this speed or more (m/s). */
const COMING_ON=2;
/** Slower than this (m/s), the car ahead past a crossing is not going to make room there in time. */
const ON_THE_MOVE=2;
/** The room past a crossing beyond a car's own length: what it leaves to the one it stands behind, and a little. */
const BEHIND_STOOD=3.3;
/** One in a queue leaves the point where another road comes out open, its nose this far short of it (metres). */
const LEFT_OPEN=4;
/** One with no room past its give way line goes all the same after this long (seconds); so many waiting for one another are looked through for one that waits for it. */
const ROOM_WAIT=60,WAIT_CHAIN=8;
/** One turning in waits for one coming out of there this near its end (m), and this long (s). */
const IN_MOUTH=20,MOUTH_WAIT=20;
/** A car at the lights stands with its middle about this far back from the line; a bus turning in keeps this far from it (metres); a turn that does not is
 * drawn only where every other has this many more of its wheels off the road. */
const STANDS_BACK=2.4,CLEAR_OF_LINE=.25,OVER_LINE=1;
/** A car with no way on chosen looks for one again this far before the end of its road (metres). */
const TURN_ROOM=14;
/** The learner standing this long (seconds) beside one that is to move out a lane on a ring is waiting for it: it goes. First, with this much room
 * (metres) to the learner all through its move out, this long; or once more round, with this much, so often at most. Neither, and the learner standing longer
 * yet: first, with less. (A bus at a way out one lane wide, everybody behind it, 58 s: Norwich, ring-13.) */
const BESIDE_STOOD=3,FIRST_CLEAR=1,BESIDE_LONG=7,FIRST_CLOSE=.5,MOVE_OUT=15,ROUND_CLEAR=.5,NEARER_ISLAND=.3,ROUNDS_MORE=2;
/** It backs at least this far (metres): less, and the next one of a ring is in the same place again. */
const ROOM_MADE=3;
/** No further than this from where it stood a step before (metres), it has not been set anywhere else. */
const AS_IT_STANDS=.1;
/** One of two turning across each other backs this far for the other (metres), waits for it so long (seconds) or until it is this far
 * off (metres). */
const ACROSS_BACK=6,ACROSS_WAITS=12,ACROSS_GONE=16;
/** The same few standing for each other in a circle this long in all (seconds), one of them is told to make way; the next, where that did not do, this long after. */
const CIRCLE_HELD=8,CIRCLE_AGAIN=18;
/** One of them no more in the same circle once it is this far from where it stood (metres). */
const CIRCLE_LEFT=8;
/** Nor any, once they have not been in it this long (seconds). */
const CIRCLE_OVER=30;
/** One backing with its queue: how close behind each is (metres, at most), and how many in it at most. */
const QUEUE_CLOSE=6,QUEUE_MOST=6;
/** Whether one backs off the way of the learner's car, or stays back off it, or in the queue behind one that does. */
const offLearnersWay=(d:Pick<Driver,'backing'|'yieldTo'>):boolean=>(d.backing??d.yieldTo)?.tries!==undefined;
/** Two are side on to each other with the cosine between their headings under this. */
const SIDE_ON=.5;
/** A road out of a junction shorter than this (metres) is looked past for where it leads. */
const SHORT_WAY_OUT=60;
/** Traffic let on ahead of the learner is out of each circle kept clear this long (seconds) before anyone comes into it: the
 * queue it joins may slow it. */
const OUT_BY=3;
/** Going by the learner standing beside its way, facing it: at a walking pace with less room between than this (metres), and,
 * careful, with no less than CREEP_ROOM. */
const CREEP_BESIDE=.7,CREEP_ROOM=.3;
/** Not out yet round one parked this near (metres): slow, to stop behind it; and how it slows down to that from further off (m/s²). */
const SLOW_FROM=4,SLOWS=2.5;
/** The learner's car this far to one side of another's (metres, middle to middle) is in the lane beside it, not ahead of it in the same one. */
const IN_NEXT_LANE=1.5;
/** Room left beside the learner's car coming the other way on its planned way, where the road has it (metres), from this far off;
 * standing askew it takes more of the road, up to this much each side of its middle. TUCK: how far over from its lane a car tucks in. */
const ROOM_BY=.65,ROOM_FROM=24,LEARNER_ASKEW=1.5,TUCK=.55,/** (From this far before its lane begins to move over, where a one-way half runs into a two-way road; and this far over from it beside the learner's car.) */JOIN_FROM=6,JOIN_OVER=.3,/** (By it at this speed, m/s, slowing to it this hard, m/s².) */JOIN_BY=2.5,SLOWS_JOINING=2,/** (With less than this between.) */JOIN_ROOM=.9;
/** Meeting the learner, the two ways are compared this far ahead (metres); nearer than PASSING they cross, not pass. */
const PASSING_FROM=30,PASSING=1.2,ROOM_EACH=.45;
/** The learner's car stands behind one within so far (metres), after so long (seconds); and who waits for whom is followed over so many. */
const BEHIND_WITHIN=15,STANDS_BEHIND=3,ROUND_MOST=10;
/** Waiting to turn right: clear of the learner's way by this much, looked at this far along it (metres). */
const TURN_CLEAR=.35,TURN_SEES=130;
/** A long one that swings out for a left turn waits for the learner's car due there within so long: its turn takes some seconds (seconds); and this far off its
 * side, the most of these that there is room for (metres). */
const SWING_SEES=6,SWING_CLEAR=[.95,.8,.65,.5,TURN_CLEAR];
/** One that backs for the learner's car leaves this much beside the way that takes (on the move again, more), looked at so far on along it (metres), and stays back until its own
 * way on, so far, is clear of it. Not for ever: with the learner getting nowhere so long (seconds) though the way is free, something else holds them. */
const WAY_FREE=.6,PLACE_FREE=.72,WAY_FREE_ON_ITS=.95,WAY_FREE_ON=30,OWN_WAY_ON=14,WAY_FREE_WAITS=15;
/** With no room left behind it, it waits so long before it tries again; and so often. */
const BACKS_AGAIN=3,BACK_TRIES=4;
/** The place off the learner's way it goes back to is no further than this (metres), on the same road and not round a bend (this much turned, radians); with no
 * more than so many behind it to go back with it. */
const PLACE_WITHIN=20,ROUND_BEND=.5,PLACE_QUEUE=3,PLACE_PAST=2,CORNER_BACK=12;
/** Stood this near behind one (metres), it is in its queue. */
const QUEUED=3;
/** One on the learner's way (metres to the side of it), so far ahead (metres), leads it. */
const ON_WAY_SIDE=1.2,ON_WAY_FAR=80;
/** Crossing the learner's way unmarked: looked for so far ahead (metres), for a learner due there so soon (seconds), the two ways at more than about 45 degrees. */
const CROSS_FROM=40,CROSS_SOON=5,CROSS_ANGLE=.7;
/** What an everyday car needs over its own width to go between the learner's and one parked (metres). */
const BETWEEN=.35;
/** Lights at amber that were seen at green no longer ago than this (seconds) have only just changed. */
const SAW_CHANGE=1;
/** One leading the learner is no further to the side than this (metres), and this much more for each metre ahead (a bend). */
const LEADS_SIDE=5,LEADS_BEND=.3;
/** Parked cars further off than this (metres) are no matter to a car; those nearer are picked out again when it has gone this
 * far on. */
const PARKED_NEAR=75,PARKED_AGAIN=15;
/** Another car further off than this (metres, middle to middle) is no matter to one: it looks 40 m ahead. */
const FAR_OFF=48;
/** The least of a road left to drive between the edges of the junctions at its ends (metres). */
const STUB=1;
/** A road narrower than this (half its width, metres) is single track: two cars cannot pass on it. */
const SINGLE_TRACK=2.2;
/** How hard traffic slows for a give way or STOP line ahead (m/s²). */
const LINE_DECEL=3;
/** Those in a ring on a roundabout stand within this of each other, end to end (metres). */
const RING_ROOM=6;
/** One turning right looks for the learner coming on this long before it is there (seconds). */
const COMES_ON=6;
/** Two halves of a road less than PART_ROOM apart PART_AT on from where it parts have no room for two cars there; one waits this far short of it (metres). */
const PART_AT=5,PART_ROOM=2.6,PART_WAITS=4;
/** The learner's car on the move with its middle this near the nose of one at its give way line is let by first (metres). */
const BY_NOSE=6;
/** How far ahead (metres) traffic looks for a give way or STOP line to slow for. */
const LINE_LOOKAHEAD=40;
/** With the learner's car coming the other way, one makes up its mind where to go this far before a side road at the end of its piece of road (metres). */
const DECIDES=45;
/** The learner's way comes by a turn within this far ahead of its car, and this near it (metres). */
const MEETS=110,BY_TURN=6;
/** A car waiting to come out of a side road keeps its nose this far short of the main road's edge (metres). */
const EDGE_CLEAR=.4;
/** The learner's middle within this of the edge of the road (metres) is pulled up at the kerb. */
const AT_KERB=1.35;
/** A cyclist within so far ahead of the learner's car (metres) on its way leads it; for this long (seconds), it turns off. Off the way, or
 * further on, that is forgotten so many times as fast. */
const LED_NEAR=45,LED_LONG=45,LED_FORGOT=3;
/** With this much room before the turn (metres) to signal and be seen to; a turn no sharper than this (radians); this far from a circle
 * kept clear (metres). */
const SIGNAL_ROOM=25,LEFT_MOST=2.4,CLEAR_OF=10;
/** Off the car's way: this far into the road (metres), and twice, it is no nearer the way than BESIDE_WAY; looked at so far on. */
const OFF_WAY=15,BESIDE_WAY=6,WAY_SEEN=250;
/** A cul-de-sac this long (metres) is somewhere to ride home to. */
const HOME=60;
/** One asked to make way backs this much further than it would (metres); asked again within this long (seconds), and still
 * there, it goes. */
const MAKE_WAY=6,ASKED_AGAIN=25;
/** Nose to nose with the learner: no more than this between them (metres), and this much beside its own half width at the most, so that
 * neither goes by. */
const FACE_TO_FACE=5,BY_SIDE=1.6;
/** A long one aslant before the learner, its middle well to the side: its nearest side or corner is this near the learner's nose (metres). */
const ASLANT_NEAR=3;
/** And one turned across: its middle and theirs no more than this beyond the half lengths of the two (metres). */
const SHORT_OF_IT=2;
/** The learner has stood in one place this long (seconds): whoever has too, within so far of its nose (metres), is in its way, whatever for. It is
 * then asked by the same rule, first when it has stood JAM_AFTER. */
const STOOD_LONG=JAM_AFTER-RETIRE_AFTER,BEFORE_NOSE=5;
/** Nobody within so far of its nose (metres) for so long (seconds) since it stopped: it stands there of its own will, and whoever comes by it later is not what
 * keeps it. */
const FREE_AHEAD=12,OF_ITS_OWN=5;
/** A road goes on at least this far either side of where another crosses it (metres), or it ends there; and lights this near are for it. */
const OPEN_ROAD=8,LIT=25;
/** Backed this far to make room (metres), the learner is somewhere else. */
const BACKED_OFF=12;
/** So many of the queue behind it back with it. */
const QUEUE_BACKS=4;
/** One standing out past a parked car this long (seconds) is not coming through. */
const NOT_COMING=6;
/** One the learner waited for at a narrow place goes on through a junction kept clear for this long after (seconds). */
const LET_OUT=6;

/** Slower than this (m/s) a car waits in its lane for one coming the other way this near (metres), before it pulls out round anything. */
const STANDS_OVER=1,OWN_COMES=25;
/** A point on somebody's way, and the soonest they are there (seconds from now). `h`: only for who goes this way there (heading, within 60 degrees). */
/** `own`: of a question's own vehicle, not the learner's way. */
export interface TimedPoint{x:number;z:number;t:number;h?:number;own?:boolean}
/** Brought in to be in the picture at a question: this many for each, no further ahead of it than this (seconds) and with this much
 * time to come from out of sight at least; where they are looked for then, from the learner (metres, and degrees to each side of straight ahead). */
const CAST=6,CAST_WAIT=3,CAST_FROM=30,CAST_LEAST=3,CAST_NEAR=11,CAST_FAR=78,CAST_TO=60,CAST_ASIDE=62;
/** Clear of everyone's way there by this much (metres, middle to middle), and of the line from the camera behind the learner's car to
 * whoever is asked about by this much; the camera is this far back. */
const CAST_CLEAR=2.62,CAST_ACROSS=2.8,CAST_CAMERA=11;
/** This many places tried each time, and this often (seconds). */
const CAST_TRIES=14,CAST_EVERY=.15;
/** How high one is in the picture (shares of it: 24 and 14 of a phone's 390 pixels): as good as beside the learner, and near enough to be more than a
 * speck; no more than this many are brought in further off. */
const CAST_BESIDE=24/390,CAST_HIGH=14/390,CAST_SMALL=2;
/** A question soon to come (decision/runner.ts). */
export interface Moment{key:string;in:number;car:{x:number;z:number;heading:number};about:Vec2|null;frame:{yaw:number;pitch:number;shift?:number};right:boolean;
  /** At lights that are not at red for the learner. */
  through:boolean}
/** A place to be in the picture: how far along its road, driving `dir`; `line`: at its own line, to stand there. */
interface CastPlace{road:Road;dir:1|-1;along:number;line?:true;high:number}
/** A fixed way for one to be in the picture: a point a metre, `goal` where it is as the question comes, `v` how fast it goes (m/s). */
interface Rail{points:Array<Vec2&{dir:Vec2;leg:Leg;s:number}>;goal:number;v:number;key:string;at:Vec2}
/** Clear of whoever's way it crosses by this long before them (seconds), and from one to the next this far apart then (metres); on for this far after (metres). */
const RAIL_BEFORE=4,RAIL_APART=9,RAIL_ON=90;
/** Past a parked car with this much between them, and out to that by a metre in this many (metres). */
const RAIL_ROOM=.4,RAIL_EASE=7;
/** A queue at red: so many, this far apart (metres, bumper to bumper), in this much of the road before the line. */
const QUEUE=3,QUEUE_GAP=1.8,QUEUE_LONG=24;
/** Brought in up to this far off (metres), and from up to this many roads back. */
const CAST_RANGE=330,CAST_BACK=7;
/** How much slower and faster than it would it goes to be there in time. */
const CAST_PACE={least:.45,most:1.15};
/** For this long after the drive is put somewhere (seconds), before it is looked at, traffic may come in in view. */
const CAST_CUT=.1;

export interface TrafficOptions{
  count:number;
  /** Parked cars (their centres, and sizes where known): traffic eases towards the crown of the road to pass them. */
  parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>;
  learner:()=>{pose:Pose;speed:number};
  /** Roadworks on the roads: both ways take turns through them, or go by their lights (world/roadworks). None of it is among `parked`. */
  works?:readonly Works[];
  /** How many of `count` are buses (they stop at the bus stops on their way, at the kerb). */
  buses?:number;
  /** How many of `count` are cyclists (after the buses). */
  cycles?:number;
  busStops?:Vec2[];
  seed?:number;
  /** Traffic lights (stop lines and their state now): traffic stops at red, and at amber when it can. */
  signals?:()=>readonly LiveStop[];
  /** Circles kept clear now (a decision test's junction in hand, kept to its own road users): traffic takes another
   * way rather than into one, is never brought in near one, and one in it out of the learner's sight turns off. */
  keepClear?:()=>ReadonlyArray<{x:number;z:number;radius:number}>;
  /** The learner's way ahead and that of the scenario's own road users, while circles are kept clear for them: each
   * point with the soonest (seconds from now) anyone is there. Traffic whose way through a circle never comes near
   * them, or is past well before, drives on through it as on any day; the rest waits at its edge. */
  ways?:()=>ReadonlyArray<TimedPoint>;
  /** The learner's planned way and how far along it the learner is (a decision test, where the car drives itself): at the
   * narrow places on it they take turns (narrowPlaces.ts; the car asks learnerStop). */
  learnerWay?:()=>{path:readonly Vec2[];s:number;
    /** On its way to a question at something standing in its lane, with somebody coming: how far along that is (metres). */
    meets?:number}|null;
  /** Traffic heading down the learner's road towards it as often as anywhere (it keeps to its lane: a decision test),
   * rather than kept for junctions. */
  oncoming?:boolean;
  /** Now and then a motorbike among the cars (MOTORBIKE_EVERY); true by default. Not on a decision test's streets: each
   * route's challenges are checked against its traffic as it was (tests/unit/decisionDrive.centre.test.ts). */
  motorbikes?:boolean;
  /** Vans, lorries and now and then an emergency vehicle among the cars (vehicleKinds.ts): which are which goes by this name
   * (a set's, a drive's), the same every time for it. Or given one by one. None: cars only. */
  work?:string|readonly (WorkId|undefined)[];
  /** Only small vans and police cars of those, each with a car's body and driven as one: the traffic moves as it does without
   * them. For a decision test's streets, whose challenges are checked against their traffic as it is (as `motorbikes`). */
  asCars?:boolean;
  /** With `asCars`, false: no police car among them. */
  police?:boolean;
  /** How far from the learner (metres) traffic is kept: a car further away comes back nearer, out of sight (320 m
   * by default; a decision test keeps its streets busier round the car). */
  range?:number;
  /** Coming out of a side road, slowing in good time for the give way or STOP line and waiting with the nose short of
   * the main road's edge (a decision test, where every junction is looked at closely). */
  careful?:boolean;
  /** How fast everyday traffic drives now, as a share of a dry day's speed (fog, snow). */
  pace?:()=>number;
  /** The questions soon to come (a decision test's), for traffic to be in the picture at them: brought in out of sight, timed to be
   * going by where it is seen and meets nobody (`cast`). Each with the seconds until it comes, the learner's place then, and
   * whoever it is about, never to be stood before. */
  moments?:()=>readonly Moment[];
  /** The road users on wheels of the scenario in hand and the next, as they are called: nobody who could be taken for one of them comes in, and those
   * out of sight are painted another colour or taken away. */
  alike?:()=>ReadonlyArray<{kind:TrafficCar['kind'];colour:ColourName|null}>;
  /** How high a car there would be in the picture at a question (a share of it); 0: not seen, or before whoever it is about. */
  pictured?:(m:Moment,p:Vec2,heading:number)=>number;
  /** Whether a place is behind buildings from where the drive is looked at now: there traffic may come in though it is ahead. */
  hidden?:(p:Vec2)=>boolean;
  /** The colours a decision names a car by now ("the red car"): everyday cars take others, so that there is one such car. */
  named?:()=>readonly ColourName[];
  /** Roads kept to the learner (ids): a decision test's start road, the test centre's own. */
  offLimits?:ReadonlySet<string>;
  /** Other road users on the roads (a scenario's own): followed, or waited for when across the way, as traffic is. */
  others?:()=>ReadonlyArray<{id:string;pose:Pose;speed:number;halfLength:number;halfWidth?:number;
    /** Where it is about to drive (its path ahead): kept out of, as its body is. */
    ahead?:()=>ReadonlyArray<Pose>;
    /** On foot, at the kerb and looking for a way over: where, and for how long (seconds). */
    wants?:{step:StepOut;for:number}|null}>;
}

export class Traffic implements SimModule{
  readonly id='traffic';
  readonly cars:TrafficCar[]=[];
  /** The learner, standing waiting for this road user (one waiting for the learner in turn), waves it on. */
  waveOn(id:string):void{const d=this.drivers.find(x=>x.car.id===id);if(!d)return;d.wavedByLearner=WAVED_SECONDS;if(d.why==='junction kept clear')d.letOut=LET_OUT}
  /** Takes a road user off the road (it comes back elsewhere, out of sight): the last resort when it and the learner's
   * car are stuck with no way past (a decision test, where the car is driven for the learner). Where the learner can see
   * it, it makes way instead: backs, facing the car, or goes on, as one waved on; and turns off once out of sight. Only
   * asked again and still there does it go in view. */
  // (`inView` false: asked for no more than room, it is never gone from where the learner sees it, however often.)
  // (`by`: the scenario's own road user it holds up: face to face with that, it backs for it, and is not gone while it does. Guildford
  // 1, Moorfield Road: each stood for the other.)
  // (`leaves` false: once on its way it stays on the road, and is not gone at the edge of what the learner sees.)
  retire(id:string,inView=true,by?:string,leaves=true):void{
    const d=this.drivers.find(x=>x.car.id===id);
    if(!d)return;
    const car=d.car,l=this.options.learner();
    if(!car.visible||!this.seen(car.pose.position,l)||inView&&!(by&&(d.backing??d.yieldTo)?.for===by)&&d.asked!==undefined&&this.time-d.asked<ASKED_AGAIN){car.visible=false;car.speed=0;return}
    d.asked=this.time;if(leaves)d.leaving=true;
    const them=by?this.others.find(o=>o.id===by):undefined;
    // (Nor one told to make way for another, and at it: it stopped after a metre, and the bus it went back for stood on. Loughborough 1, 108 s.)
    if((d.backing??d.yieldTo)?.for===by&&by||(d.gives??0)>this.time&&d.backing)return;
    // (Backing off the learner's way, or keeping off it: it goes on with that.)
    if((d.backing??d.yieldTo)?.tries!==undefined)return;
    if(them&&this.inWay(d,them.pose.position,20)&&Math.cos(them.pose.heading-car.pose.heading)<-.3){d.yieldTo=undefined;d.backing={for:them.id,moved:0,extra:MAKE_WAY}}
    else if(this.inWay(d,l.pose.position,20)&&Math.cos(l.pose.heading-car.pose.heading)<-.3){d.yieldTo=undefined;d.backing={for:'learner',moved:0,extra:MAKE_WAY}}
    else{d.yieldTo=undefined;d.backing=undefined;d.waved=d.letOut=LET_OUT;d.wavedByLearner=WAVED_SECONDS}
  }
  /** Diagnostics: why each car is slowing or waiting, and for how long it has stood. */
  reasons():Array<{id:string;why:string;waited:number}>{return this.drivers.map(d=>({id:d.car.id,why:d.why??'',waited:d.waited}))}
  private drivers:Driver[]=[];
  private readonly nodes:Array<{x:number;z:number;junction:boolean;radius:number}>=[];
  private readonly minis:MiniRoundabout[]=[];
  /** Road ends at each node: road, and whether the road starts (+1, leaves the node along its direction) there. */
  private readonly ends:Array<Array<{road:Road;dir:1|-1}>>=[];
  /** The roads traffic comes to each node by, and the way it comes along them. */
  private readonly comes:Array<Array<{road:Road;dir:1|-1}>>=[];
  private seed:number;

  private readonly location:Location;
  /** Main roads that end at a bridge (passingRoads.ts): closed to it. */
  private readonly passing:ReadonlySet<string>;
  /** Where traffic stops for people on a zebra. */
  private readonly zebraLines:readonly ZebraLine[];
  /** And the lines of every crossing, whether anyone is there or not: no cyclist is passed short of one. */
  private readonly crossingLines:readonly ZebraLine[];
  private readonly works:readonly Works[];
  /** Whether anybody, the learner too, is between the two ends of these works (their lights ask). */
  inWorks(w:Works):boolean{
    const l=this.options.learner().pose.position;
    return insideWorks(w,[{x:l.x,z:l.z,halfLength:2.15},...this.drivers.filter(d=>d.car.visible).map(d=>({x:d.car.pose.position.x,z:d.car.pose.position.z,halfLength:d.car.halfLength})),...(this.options.others?.()??[]).filter(o=>o.halfLength>.5).map(o=>({x:o.pose.position.x,z:o.pose.position.z,halfLength:o.halfLength}))]);
  }
  constructor(place:Location,private readonly options:TrafficOptions){
    this.works=options.works??[];
    // (As the scene has them: the place as driven, below, has no islands.)
    this.bollards=layoutRoundabouts(place).bollards;
    // The place as driven: a roundabout's ring is one junction, gone round clockwise.
    const location=this.location=drivingView(place);this.banned=bannedAt(place.bannedTurns);
    this.halfArms=halfArms(place);
    this.passing=passingRoads(place);
    this.zebraLines=zebraLines(place);this.crossingLines=zebraLines(place,true);
    this.seed=options.seed??20261021;
    // Nodes: junctions, then road ends (merged where they meet, within 3 m).
    for(const j of location.junctions){this.nodes.push({x:j.position.x,z:j.position.z,junction:true,radius:j.radius});this.ends.push([]);this.comes.push([]);this.minis.push(j)}
    const nodeAt=(p:Vec2)=>{
      for(let i=0;i<this.nodes.length;i++){const n=this.nodes[i]!;if(n.junction?joinsJunction(this.minis[i]!,p):Math.hypot(n.x-p.x,n.z-p.z)<SAME_NODE)return i}
      this.nodes.push({x:p.x,z:p.z,junction:false,radius:0});this.ends.push([]);this.comes.push([]);
      return this.nodes.length-1;
    };
    for(const road of location.roads){
      if(road.centreline.length<2)continue;
      const a=nodeAt(road.centreline[0]!),b=nodeAt(road.centreline.at(-1)!);
      // Leaving a node: forwards from its start; backwards from its end unless one way.
      for(const dir of this.waysAlong(road)){this.ends[dir>0?a:b]!.push({road,dir});this.comes[dir>0?b:a]!.push({road,dir})}
      this.roadNodes.set(road,[a,b]);
    }
    // Side roads joining part-way along a road (a T-junction: the side road's end meets the road's side, not its end).
    for(const road of location.roads){
      const len=roadLength(road),list:Array<{along:number;road:Road;dir:1|-1}>=[];
      for(const other of location.roads){
        if(other===road||other.centreline.length<2||other.level!==road.level)continue;
        for(const [end,dir] of [[other.centreline[0]!,1],[other.centreline.at(-1)!,-1]] as const){
          if(!this.waysAlong(other).includes(dir)||this.shut(other,dir>0?-1:1))continue;
          const at=sampleRoad(road,end.x,end.z);
          if(at.distance<7&&at.along>8&&at.along<len-8&&!this.beyond(road,other,end)&&!this.runsPast(road,other,end)&&!this.goesBy(road,other,dir,end)){list.push({along:at.along,road:other,dir});this.joins.add(this.roadNodes.get(other)![dir>0?0:1])}
        }
      }
      this.sideRoads.set(road,list);
    }
    // Where roads meet (traffic is brought in near these): junctions, road ends three or more roads share, and the
    // points where side roads join part-way along a road.
    for(const [k,n] of this.nodes.entries())if(n.junction||new Set(this.ends[k]!.map(e=>e.road)).size>=3)this.junctionPoints.push({x:n.x,z:n.z});
    for(const [road,list] of this.sideRoads)for(const e of list){const p=pointAtAlong(road,e.along);this.junctionPoints.push({x:p.x,z:p.z})}
    for(const m of junctionMouths(location))
      this.mouths.set(`${m.road.id}|${m.atEnd?1:0}`,{kind:m.kind,main:m.main2?[m.main,m.main2]:[m.main],point:m.atEnd?m.road.centreline.at(-1)!:m.road.centreline[0]!,lineAlong:m.lineAlong});
    // A slip road that ends where a main road is drawn in two pieces, inside a junction with lights (so no line is
    // painted there): it waits for the main road all the same.
    for(const [k,comes] of this.comes.entries())for(const e of this.nodes[k]!.junction?[]:comes){
      const length=roadLength(e.road);
      if(!slip(e.road)||length<10||this.mouths.has(`${e.road.id}|${e.dir>0?1:0}`)||this.lit(e.road,e.dir))continue;
      const way=(r:Road,dir:1|-1,end:boolean)=>{const t=pointAtAlong(r,(dir>0)===end?roadLength(r):0).direction;return {x:t.x*dir,z:t.z*dir}};
      const a=comes.find(a=>!slip(a.road)&&this.ends[k]!.some(b=>b.road!==a.road&&!slip(b.road)&&Math.abs(turnBetween(way(a.road,a.dir,true),way(b.road,b.dir,false)))<BEND_TURN));
      const b=a&&this.ends[k]!.find(b=>b.road!==a.road&&!slip(b.road)&&Math.abs(turnBetween(way(a.road,a.dir,true),way(b.road,b.dir,false)))<BEND_TURN);
      if(!a||!b||Math.abs(turnBetween(way(e.road,e.dir,true),way(b.road,b.dir,false)))<SIGNAL_TURN)continue;
      const main=[a.road,b.road];let back=0;
      while(back<length-6&&main.some(r=>{const p=pointAtAlong(e.road,e.dir>0?length-back:back);return sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)+.5}))back+=.5;
      this.mouths.set(`${e.road.id}|${e.dir>0?1:0}`,{kind:'give-way',main,point:e.dir>0?e.road.centreline.at(-1)!:e.road.centreline[0]!,lineAlong:e.dir>0?length-back:back});
    }
    // A road that ends a little short of the side of the one it leads on to, too far off it for a line to be drawn: cars gave way to nobody there,
    // and one that came alongside drove into the learner's car (Farnborough 2, Farnborough Road). They wait at its end as at any side road's.
    for(const road of location.roads)for(const dir of road.centreline.length<2?[]:this.waysAlong(road)){
      const key=`${road.id}|${dir>0?1:0}`,k=this.roadNodes.get(road)![dir>0?1:0];
      if(this.mouths.has(key)||this.nodes[k]!.junction||this.ends[k]!.some(e=>e.road!==road)||this.lit(road,dir))continue;
      const end=dir>0?road.centreline.at(-1)!:road.centreline[0]!,length=roadLength(road);
      const beside=location.roads.filter(r=>r!==road&&r.level===road.level&&this.nearBox(r,end,LEADS_ON)).map(r=>({r,at:sampleRoad(r,end.x,end.z)}))
        .filter(({r,at})=>at.distance<=LEADS_ON&&at.along>=3&&at.along<=roadLength(r)-3&&!this.beyond(r,road,end)&&!this.runsPast(r,road,end)&&!this.goesBy(r,road,dir>0?-1:1,end));
      if(!beside.length||beside.some(({r,at})=>at.distance<=roadHalfWidth(r)+1.5))continue;
      this.mouths.set(key,{kind:'give-way',main:beside.map(b=>b.r),point:end,lineAlong:dir>0?length:0});
    }
    // A street with no way out but over a closed end: nobody drives there.
    for(const road of location.roads)if(road.centreline.length>1&&([1,-1] as const).some(dir=>this.shut(road,dir))&&!this.sideRoads.get(road)!.length
      &&this.waysAlong(road).every(dir=>!this.waysOn(this.probe(road,dir),'car').length))this.cutOff.add(road);
    this.narrow=new NarrowPlaces(location.roads,options.parked,this.works);
    this.reset();
  }
  private readonly narrow:NarrowPlaces;
  private readonly cutOff=new Set<Road>();
  /** Whether a road is closed to cars where it ends, going this way along it, and meets no other road there (world/closedEnds.ts). */
  private shut(road:Road,dir:1|-1):boolean{
    return closedEnd(road,dir>0)&&!this.ends[this.roadNodes.get(road)![dir>0?1:0]]!.some(e=>e.road!==road);
  }
  /** Where cars could go on over the end of a road to one it does not meet, closed there or not (tools/centres/closed_ends.mjs asks the map about each). */
  overEnds():Array<{road:Road;atEnd:boolean}>{
    return this.location.roads.filter(r=>r.centreline.length>1).flatMap(road=>this.waysAlong(road).filter(dir=>{
      const k=this.roadNodes.get(road)![dir>0?1:0],end=dir>0?road.centreline.at(-1)!:road.centreline[0]!;
      return !this.nodes[k]!.junction&&!this.ends[k]!.some(e=>e.road!==road)&&!this.location.roads.some(r=>r!==road&&this.nearBox(r,end,.5)&&sampleRoad(r,end.x,end.z).distance<.5)
        &&this.waysOn(this.probe(road,dir),'car',true).length>0;
    }).map(dir=>({road,atEnd:dir>0})));
  }
  /** Where the learner is to wait for those coming through a narrow place ahead (metres along its way, its front). */
  learnerStop(){return this.options.learnerWay?this.atWorks?.stop??this.narrow.learnerStop():null}
  /** The learner's turn at roadworks near it: where its own way has it wait (`stop`), and whether it stands there for one coming. */
  private atWorks:{stop:{at:number;who:string}|null;waits:boolean}|null=null;
  private learnerAtWorks(learner:{pose:Pose;speed:number},s:number):void{
    this.atWorks=null;
    const p=learner.pose.position,w=this.works.length?this.works.find(w=>nearWorks([w],p,90)):undefined;
    if(!w)return;
    const road=this.location.roads.find(r=>r.id===w.road.id)!,q=sampleRoad(road,p.x,p.z),same=q.direction.x*Math.sin(learner.pose.heading)-q.direction.z*Math.cos(learner.pose.heading);
    if(Math.abs(same)<.7)return;
    const dir:1|-1=same>0?1:-1,turn=this.narrow.turn({id:'learner',halfLength:2.15,speed:Math.abs(learner.speed),worksOnly:true,ways:[{road,dir,at:q.along,end:dir>0?roadLength(road):0,off:0}],
      stopAt:()=>Math.min(Infinity,...this.lights.filter(st=>st.road.id===road.id&&st.dir===dir&&st.state!=='green'&&(st.along-q.along)*dir>0).map(st=>(st.along-q.along)*dir))});
    this.atWorks={stop:turn.room<Infinity&&turn.who!=='queue'?{at:s+turn.room+2.15,who:turn.who}:null,waits:turn.room<8};
  }
  private readonly roadNodes=new Map<Road,[number,number]>();
  /** The ways in and out of a roundabout that the map leaves two-way, and which way each is driven. */
  private halfArms:ReadonlyMap<Road,1|-1>=new Map();
  /** The ways a road is driven: along its line, against it, or both. */
  private waysAlong(road:Road):ReadonlyArray<1|-1>{const half=this.halfArms.get(road);return half?[half]:road.oneway?[1]:[1,-1]}
  /** One of the ways a road is driven, either as likely. */
  private someWay(road:Road):1|-1{const ways=this.waysAlong(road);return ways.length===1?ways[0]!:this.rand()<.5?1:-1}
  /** Nodes where a road ends at the side of another that goes on past it (a T-junction the map does not split). */
  private readonly joins=new Set<number>();
  /** Side-road ends with give way or STOP lines (as the road markings have them), by road and end. */
  /** The learner held up at lights or behind traffic (fixedUpdate): queued behind, not gone round. */
  private learnerQueued=false;
  /** The one the learner's car stands behind, both standing a while (undefined: none, or the learner on the move). */
  private learnerBehind:string|undefined;
  /** Only that the road round it is kept clear, no junction ahead: at the kerb there, it has pulled up. */
  private learnerParks=false;
  private readonly mouths=new Map<string,{kind:'give-way'|'stop';/** (Both its pieces, where the map splits it there.) */main:readonly Road[];point:Vec2;lineAlong:number}>();
  private readonly sideRoads=new Map<Road,Array<{along:number;road:Road;dir:1|-1}>>();
  private readonly junctionPoints:Vec2[]=[];
  /** The road the learner is on and which way along it (worked out twice a second), and when it was worked out. */
  private learnerOn:{road:Road;dir:1|-1}|null=null;
  private learnerOnAge=Infinity;
  /** Seconds driven. */
  private time=0;
  /** What there is about in this step (the options' own answers, each asked for once a step: they are worked out afresh every
   * time, and are wanted dozens of times). */
  private readonly now:{others?:ReturnType<NonNullable<TrafficOptions['others']>>;zones?:ReturnType<NonNullable<TrafficOptions['keepClear']>>;
    lights?:readonly LiveStop[];ways?:ReadonlyArray<TimedPoint>;zebras?:ReadonlyArray<ZebraLine&{waits:boolean}>}={};
  private get others(){return this.now.others??=this.options.others?.()??[]}
  private get zones(){return this.now.zones??=this.options.keepClear?.()??[]}
  private get lights(){return this.now.lights??=this.options.signals?.()??[]}
  private get ways(){return this.now.ways??=this.options.ways?.()??[]}
  /** The zebras' lines with someone on the crossing now, or at the kerb wanting to cross (`waits`). */
  private get zebras(){return this.now.zebras??=this.zebraLines.flatMap(z=>this.others.some(o=>o.halfLength<.5&&z.taken(o.pose.position))?[{...z,waits:false as boolean}]:this.others.some(o=>o.wants?.step.zebra&&o.wants.step.line.some(p=>z.taken(p)))?[{...z,waits:true as boolean}]:[])}
  private afresh():void{delete this.now.others;delete this.now.zones;delete this.now.lights;delete this.now.ways;delete this.now.zebras}
  /** The parked cars near a car (within PARKED_NEAR of where it was when they were last picked out). */
  private parkedBy(d:Driver):TrafficOptions['parked']{
    const p=d.car.pose.position,n=d.parked;
    if(n&&Math.abs(p.x-n.x)<PARKED_AGAIN&&Math.abs(p.z-n.z)<PARKED_AGAIN)return n.cars;
    const reach=PARKED_NEAR+PARKED_AGAIN,cars=this.options.parked.filter(q=>Math.abs(q.x-p.x)<reach&&Math.abs(q.z-p.z)<reach);
    d.parked={x:p.x,z:p.z,cars};
    return cars;
  }
  /**
   * The learner and one coming the other way holding each other up, nose to nose, for good (a bus on a narrow street with a queue behind
   * it and one behind the learner: five minutes, until the test was ended. Ayr, Moor Park Crescent): it makes way, and is gone in
   * the end, by the decision tests' own rule (jam.ts; there the car's runner asks). Not one held by the lights or by another, nor
   * one behind the learner, nor with the learner queued. Once begun, it goes on until the learner is on again, whoever stands ahead.
   * And whoever stands ahead of a learner stood long, for the learner or not: a bus waiting for a junction that others in the same knot
   * held, and one at the end of its road, were never asked, and the mock test ended there (Warwick, Haywood Road; Wanstead, Spratt Hall
   * Road). `redAt`: how far ahead the line of a light not at green is (metres).
   */
  private clearJam(learner:{pose:Pose;speed:number},fwd:Vec2,atRed:boolean,dt:Seconds,redAt=atRed?0:Infinity):void{
    const p=learner.pose.position,from=this.jamAt;
    // (Having backed to make room, the learner is no further on: until well back from there, whether anyone has been asked yet or not. It backed 7 m
    // and came on again every half minute, and nobody was asked for two minutes, then not again for as long. King's Lynn, Beveridge Way.)
    if(!from||Math.hypot(p.x-from.x,p.z-from.z)>((p.x-from.x)*fwd.x+(p.z-from.z)*fwd.z<0?BACKED_OFF:STOOD_BY)){this.jamAt={x:p.x,z:p.z};this.jamWith=null;this.jam.over();this.freeAhead=0}
    for(const d of this.drivers){
      const q=d.car.pose.position,was=this.stoodAt.get(d);
      if(was&&d.car.visible&&Math.hypot(q.x-was.x,q.z-was.z)<=STOOD_BY)was.s+=dt;else this.stoodAt.set(d,{x:q.x,z:q.z,s:0});
    }
    const begun=this.jam.asked>0;
    const nose={x:p.x+fwd.x*HALF_LENGTH,z:p.z+fwd.z*HALF_LENGTH};
    // (Cars that turned round and queued about a learner standing at a road's end for minutes were gone one after another, 5 to 10 m in front of it.
    // Goodmayes, Gartmore Road.)
    if(Math.abs(learner.speed)<1&&!atRed&&!this.drivers.some(({car:c})=>c.visible&&(c.pose.position.x-p.x)*fwd.x+(c.pose.position.z-p.z)*fwd.z>0&&pointToBox(nose.x,nose.z,c.pose,c.halfWidth,c.halfLength)<FREE_AHEAD))this.freeAhead+=dt;
    const long=this.learnerIdle>STOOD_LONG&&this.freeAhead<OF_ITS_OWN;
    if(Math.abs(learner.speed)>1||(long?false:begun?atRed:this.learnerQueued))return;
    const why=(id:string)=>{const d=this.drivers.find(q=>q.car.id===id&&q.car.visible);return d&&(d.why??'')};
    let held:Driver|null=null,near=Infinity;
    for(const d of this.drivers){
      const c=d.car,dx=c.pose.position.x-p.x,dz=c.pose.position.z-p.z,on=dx*fwd.x+dz*fwd.z;
      // (Stood long, the learner waits for a red light only if its line is nearer than this one.)
      if(!c.visible||c.speed>1||on<=0||on>=near||long&&on>redAt)continue;
      if(long&&this.stoodAlso(d)&&pointToBox(nose.x,nose.z,c.pose,c.halfWidth,c.halfLength)<BEFORE_NOSE&&!/^(lights|stop line)/.test(why(headOf(c.id,why))??'')){held=d;near=on;continue}
      // (A bus to and fro across the learner's road, its middle 6 m to the side, was not counted as in the way for 40 s. Wanstead, Spratt Hall Road.)
      const aslant=isLong(c.kind)&&pointToBox(nose.x,nose.z,c.pose,c.halfWidth,c.halfLength)<ASLANT_NEAR;
      if(!aslant&&(on>c.halfLength+HALF_LENGTH+FACE_TO_FACE||Math.abs(dx*fwd.z-dz*fwd.x)>c.halfWidth+BY_SIDE))continue;
      if(begun){if(/^(lights|stop line)/.test(why(headOf(c.id,why))??''))continue}
      else{
        // (Facing the learner with them in its way; or turning across in front of them, stopped just short of them.)
        const turned=Math.cos(c.pose.heading-learner.pose.heading),faces=turned<-.5&&(aslant||this.inWay(d,p,c.halfLength+HALF_LENGTH+FACE_TO_FACE,BY_SIDE));
        if(!faces&&(turned>.5||Math.hypot(dx,dz)>c.halfLength+HALF_LENGTH+SHORT_OF_IT))continue;
        // (Once they do, each time it comes on again too.)
        if((d.backing??d.yieldTo)?.for!=='learner'&&!/^(learner|kept off)/.test(d.why??'')&&(this.jamWith!==d||/^(lights|behind)/.test(d.why??'')))continue;
      }
      held=d;near=on;
    }
    if(!held)return;
    this.jamWith=held;
    this.jam.stood+=dt;
    const who=this.jam.next(held.car.id,id=>headOf(id,why));
    if(who===null)return;
    // (Nor is one gone in sight of a learner who stood there long with the road free, of their own will: it is asked for room. Goodmayes, Gartmore Road.)
    this.retire(who,lastSeconds(this.jam.stood)&&this.freeAhead<STOOD_LONG,undefined,!long);
    // (The queue behind it backs as far: without room behind, it came on again at once.)
    for(let back=this.drivers.find(d=>d.car.id===who),k=0;back?.car.visible&&back.backing&&k<QUEUE_BACKS;k++){
      const id:string=back.car.id,way=back.car.pose.heading;
      const next=this.drivers.find(d=>d.car.visible&&!d.backing?.extra&&(d.why===`behind ${id}`||d.backing?.for===id)&&Math.cos(d.car.pose.heading-way)>.5);
      if(!next)break;
      next.yieldTo=undefined;next.backing={for:id,moved:0,extra:MAKE_WAY};back=next;
    }
  }
  /** Whether this one too has stood where it is, a few steps to and fro and all, for as long as makes a stand long. (One that only comes by a
   * learner standing there of its own will, and waits its turn, holds up nobody.) */
  private stoodAlso(d:Driver):boolean{return (this.stoodAt.get(d)?.s??0)>STOOD_LONG}
  private readonly stoodAt=new WeakMap<Driver,{x:number;z:number;s:number}>();
  /** How long nobody has been ahead of the learner since it stopped here (seconds). */
  private freeAhead=0;
  private readonly jam=new Jam();
  /** Who the learner stands nose to nose with. */
  private jamWith:Driver|null=null;
  /** Where the learner stopped. */
  private jamAt:Vec2|null=null;
  /**
   * A cyclist who has led the learner's car a while (it does not pass them) turns off its way: by the next side road on their left, or left
   * or straight on at the end of the road where the car's way goes elsewhere. Never to the right, across whoever follows; never at a
   * junction kept clear, nor so near that there is no time to signal.
   */
  private leadLong(d:Driver,learner:{pose:Pose},planned:{path:readonly Vec2[];s:number},dt:Seconds):void{
    const p=d.car.pose.position,l=learner.pose.position;
    // (Turning off already.)
    if(d.turnsOff){if(d.turnsOff===d.leg)return;d.turnsOff=undefined;d.leads=0}
    if(Math.hypot(p.x-l.x,p.z-l.z)>LED_NEAR||!this.nearWay(p,planned,d.car.pose.heading)){d.leads=Math.max(0,(d.leads??0)-dt*LED_FORGOT);return}
    const before=d.leads??0,now=d.leads=before+dt,leg=d.leg,road=leg.road,room=leg.lengths.at(-1)!-d.s;
    // (Looked for once a second, and all the while its next road is to be signalled for.)
    if(now<LED_LONG||Math.floor(now)===Math.floor(before)&&(room>SIGNAL_AHEAD||room<SIGNAL_ROOM)||!road||d.backing||this.bending(d)||this.inQuiet(p))return;
    const end=leg.lengths.at(-1)!,off=(road:Road,dir:1|-1,from:number)=>[OFF_WAY,OFF_WAY*2].every(m=>{
      const q=pointAtAlong(road,Math.max(0,Math.min(roadLength(road),from+dir*m)));
      return !this.nearWay(q,planned);
    });
    // (A cul-de-sac too, if it goes well out of the car's sight and nobody stands in it: there they are home.)
    const fits=(road:Road,dir:1|-1)=>!this.closedTo(road,dir)&&!this.privateWay(road)&&(this.keepsGoing(road,dir)?roadLength(road)>=STANDING_ROOM:roadLength(road)>=HOME&&!this.drivers.some(o=>o.car.visible&&o.leg.road===road));
    const here=leg.endAlong!-leg.dir*(end-d.s);
    const side=(this.sideRoads.get(road)??[]).filter(e=>{
      const on=(e.along-here)*leg.dir,left=(leg.endAlong!-e.along)*leg.dir;
      if(on<SIGNAL_ROOM||left<(leg.exit?-.5:SIGNAL_ROOM/2)||!fits(e.road,e.dir))return false;
      const way=pointAtAlong(road,e.along),out=pointAtAlong(e.road,e.dir>0?0:roadLength(e.road)).direction;
      const turn=turnBetween({x:way.direction.x*leg.dir,z:way.direction.z*leg.dir},{x:out.x*e.dir,z:out.z*e.dir});
      return turn<-SIGNAL_TURN&&turn>-LEFT_MOST&&!this.inQuiet(way,CLEAR_OF)&&!this.leadsBack(e.road,e.dir,road)&&off(e.road,e.dir,e.dir>0?0:roadLength(e.road));
    }).sort((a,b)=>(a.along-b.along)*leg.dir)[0];
    if(side){
      const to=d.s+(side.along-here)*leg.dir,k=leg.lengths.findIndex(v=>v>=to-.5),q=pointAtAlong(road,side.along);
      if(k<1)return;
      const points=[...leg.points.slice(0,k),{x:q.x,z:q.z}],{then:_,thenVia:__,laneFor:___,ways:____,splitEnd:_____,easeEnd:______,...rest}=leg;
      const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z));
      d.leg={...rest,points,lengths,endNode:-1,exit:{road:side.road,dir:side.dir},endAlong:side.along,rightTurn:false};
      Object.assign(d,{upcoming:undefined,signal:undefined,deadEnd:undefined,atLine:undefined,bend:undefined,via:undefined,turnsOff:d.leg});
      return;
    }
    // The end of the road, its way on chosen and near enough to signal for: another, if that is the car's.
    const n=leg.endNode;
    if(leg.exit||n<0||room<SIGNAL_ROOM||room>SIGNAL_AHEAD||!d.upcoming?.road||this.ringAt(n)||this.nodes[n]!.junction&&this.minis[n]||this.inQuiet(leg.points.at(-1)!,CLEAR_OF))return;
    const startAt=(o:{road:Road;dir:1|-1;at?:number})=>o.at??(o.dir>0?0:roadLength(o.road));
    if(off(d.upcoming.road,d.upcoming.dir,d.upcoming.dir>0?0:roadLength(d.upcoming.road)))return;
    const other=this.waysOn(leg,'cycle').filter(o=>{
      const t=pointAtAlong(o.road,startAt(o)).direction,turn=turnBetween(endDir(leg),{x:t.x*o.dir,z:t.z*o.dir});
      return turn<SIGNAL_TURN&&turn>-LEFT_MOST&&fits(o.road,o.dir)&&off(o.road,o.dir,startAt(o));
    })[0];
    if(!other)return;
    d.upcoming=other.make();d.signal=this.signalFor(leg,d.upcoming);d.turnsOff=leg;
  }
  /** Whether a point is on the way the learner's car will go, or beside it (and `heading` that way). */
  private nearWay(p:Vec2,planned:{path:readonly Vec2[];s:number},heading?:number):boolean{
    let run=0;
    for(let i=1;i<planned.path.length&&run<planned.s+WAY_SEEN;i++){
      const a=planned.path[i-1]!,b=planned.path[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;run+=l;
      if(run<=planned.s)continue;
      const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l)));
      if(Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)<BESIDE_WAY&&(heading===undefined||(dx*Math.sin(heading)-dz*Math.cos(heading))/l>.7))return true;
    }
    return false;
  }
  /** Seconds since the learner last got 3 m on from where it was (standing, or edging to and fro, is waiting). */
  private learnerIdle=0;
  private learnerAnchor:Vec2|null=null;

  /** Buses standing at a bus stop now (`stop`: its index in the options' busStops). */
  atStops():Array<{stop:number;pose:Pose;halfLength:number;halfWidth:number}>{
    return this.drivers.filter(d=>d.dwell>0&&d.stop!==undefined&&d.car.visible).map(d=>({stop:d.stop!,pose:d.car.pose,halfLength:d.car.halfLength,halfWidth:d.car.halfWidth}));
  }

  /** Whether the learner can see a point now (as below). */
  canSee(p:Vec2):boolean{return this.seen(p,this.options.learner())}

  /** Whether the learner can see a point: ahead of it (within 75° of straight ahead) up to 120 m, or anywhere close
   * (mirrors, a glance round). Traffic never vanishes, or appears, where the learner can see. */
  private seen(p:Vec2,learner:{pose:Pose}):boolean{
    const lp=learner.pose.position,dx=p.x-lp.x,dz=p.z-lp.z,d=Math.hypot(dx,dz);
    if(d<30)return true;
    if(d>120)return false;
    return (dx*Math.sin(learner.pose.heading)-dz*Math.cos(learner.pose.heading))/d>Math.cos(75*Math.PI/180);
  }

  /** Heading down the learner's road towards it, from ahead of it: the oncoming traffic kept for junctions. */
  private towardsLearner(road:Road,dir:1|-1,p:Vec2,learner:{pose:Pose}):boolean{
    const on=this.learnerOn;
    if(!on||on.road!==road||on.dir===dir||road.oneway)return false;
    const lp=learner.pose.position,dx=p.x-lp.x,dz=p.z-lp.z;
    return dx*Math.sin(learner.pose.heading)-dz*Math.cos(learner.pose.heading)>0&&Math.hypot(dx,dz)<260;
  }

  /** Going the learner's way just ahead of it (within 150 m): it leads the learner through a junction kept clear. */
  private leadsLearner(pose:Pose,learner:{pose:Pose}):boolean{
    const lp=learner.pose.position,dx=pose.position.x-lp.x,dz=pose.position.z-lp.z;
    const sin=Math.sin(learner.pose.heading),cos=Math.cos(learner.pose.heading),ahead=dx*sin-dz*cos;
    // (Not one on another road that happens to run the same way: taken for a leader until it was too near to stop, it was in
    // the junction when the question came, coming to Stafford's Broad Eye by Broad Street.)
    return Math.cos(pose.heading-learner.pose.heading)>.7&&ahead>0&&Math.hypot(dx,dz)<150&&Math.abs(dx*cos+dz*sin)<LEADS_SIDE+ahead*LEADS_BEND;
  }
  /** On the way the learner's car will go, just ahead of it, and going along it, round a bend or a turn too: it leads the learner. (It stopped half way
   * round the turn, for the junction kept clear for the learner behind it. Knaresborough 1, York Road.) */
  private onItsWay(pose:Pose,planned:{path:readonly Vec2[];s:number}):boolean{
    const p=pose.position,sums=routeSums(planned.path);
    for(let i=pieceAt(sums,planned.s);i<planned.path.length&&sums[i-1]!<planned.s+ON_WAY_FAR;i++){
      const a=planned.path[i-1]!,b=planned.path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(sums[i]!<=planned.s||Math.hypot(b.x-p.x,b.z-p.z)>ON_WAY_SIDE+l)continue;
      const dx=(b.x-a.x)/(l||1),dz=(b.z-a.z)/(l||1);
      if(Math.abs((p.x-a.x)*dz-(p.z-a.z)*dx)<ON_WAY_SIDE&&dx*Math.sin(pose.heading)-dz*Math.cos(pose.heading)>.7)return true;
    }
    return false;
  }
  /** Going the learner's way, ahead of it, on the last LED_TO metres before a circle kept clear. */
  private ledTo(d:Driver,learner:{pose:Pose}):boolean{
    const p=d.car.pose,l=learner.pose,dx=p.position.x-l.position.x,dz=p.position.z-l.position.z;
    return Math.cos(p.heading-l.heading)>.7&&dx*Math.sin(l.heading)-dz*Math.cos(l.heading)>0&&Math.hypot(dx,dz)<LED_FROM&&this.toQuiet(d,LED_TO)<LED_TO;
  }
  /** Whether a point is in a circle kept clear now (or within `margin` metres of one). */
  /** Where questions have traffic brought in for them: how far on a car's own line is, give way or lights not at green, where going up to it
   * comes near nobody's way (null: none). It waits there, as cars do, not at the edge of the circle kept clear round it. */
  private toOwnLine(leg:Leg,s:number,car:{halfWidth:number;halfLength:number}):{at:number;why:string}|null{
    if(!this.options.moments||!leg.road||leg.exit)return null;
    const m=this.mouths.get(`${leg.road.id}|${leg.dir>0?1:0}`),remaining=leg.lengths.at(-1)!-s,here=this.at(leg,s);
    let at=m?remaining-Math.abs((leg.endAlong??0)-m.lineAlong):Infinity,why='giving way';
    for(const st of this.lights){
      const dx=st.lane.x-here.x,dz=st.lane.z-here.z,on=dx*here.dir.x+dz*here.dir.z;
      if(st.state!=='green'&&on>0&&on<remaining+2&&Math.abs(dx*here.dir.z-dz*here.dir.x)<6&&Math.sin(st.heading)*here.dir.x-Math.cos(st.heading)*here.dir.z>.8&&on<at){at=on;why='lights'}
    }
    if(at===Infinity||at<car.halfLength-.5)return null;
    for(let q=s;q<=s+at-1;q+=2){const p=this.at(leg,q),lat=laneAt(leg,q),x=p.x+p.dir.z*lat,z=p.z-p.dir.x*lat;if(!this.offWays({x,z}))return null}
    return {at,why};
  }
  private inQuiet(p:Vec2,margin=0):boolean{
    return this.zones.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<c.radius+margin);
  }
  /** Whether a road is no way to go now: into a circle kept clear, or a single-track road where a scenario's road user
   * stands waiting (a car waiting to come out of a car park: there would be no getting by). */
  private closedTo(road:Road,dir:1|-1):boolean{
    if(this.intoQuiet(road,dir))return true;
    // (Nor one ending just short of one: the way on from it would lead in.)
    const end=dir>0?road.centreline.at(-1)!:road.centreline[0]!;
    if(this.zones.some(c=>Math.hypot(end.x-c.x,end.z-c.z)<c.radius+QUIET_NEAR))return true;
    if(roadHalfWidth(road)>=SINGLE_TRACK)return false;
    return this.others.some(x=>x.speed<.3&&sampleRoad(road,x.pose.position.x,x.pose.position.z).distance<roadHalfWidth(road)+.5);
  }
  /** How far along its way a car comes to a circle kept clear, up to `reach` metres
   * (Infinity: not that soon). */
  private toQuiet(d:Driver,reach:number):number{
    const zones=this.zones;
    if(zones.length===0)return Infinity;
    // (Where the way crosses into a circle, not the first point of it drawn inside: the points of a road can be tens of
    // metres apart, and a car stopping short of the first one inside stood well into the circle, in the picture
    // (Salisbury 2, the Castle Road roundabout: waiting at its give way line, inside the circle).)
    // (Along a stretch from a to b, the first point (as a share of it, from `from` on) inside a circle: where the stretch
    // crosses into one, or `from` itself in one it starts in. Infinity: none.)
    // (The stretch is the road's line; the car drives its lane, off to the side of it by its offset, so its body is in
    // the circle that much before the line is: the circle is widened by it. Not where the car is already within that
    // width of it (going by its edge, or out of it): there, by the circle itself. Stopped where the line came in, it
    // stood just inside, waiting at the Castle Road give way line in Salisbury 2.)
    const off=Math.abs(d.lat);
    const cross=(a:Vec2,dx:number,dz:number,l2:number,c:Vec2,r:number)=>{
      const fx=a.x-c.x,fz=a.z-c.z,k=fx*fx+fz*fz-r*r,h=fx*dx+fz*dz,disc=h*h-l2*k;
      if(disc<0||l2===0)return k<0?{u0:-Infinity,u1:Infinity}:null;
      return {u0:(-h-Math.sqrt(disc))/l2,u1:(-h+Math.sqrt(disc))/l2};
    };
    const entry=(a:Vec2,b:Vec2,from:number)=>{
      let t=Infinity;
      const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;
      for(const c of zones){
        let u=cross(a,dx,dz,l2,c,c.radius+off);
        if(u&&u.u0<from&&from<u.u1)u=cross(a,dx,dz,l2,c,c.radius);
        if(!u||u.u1<from||u.u0>1)continue;
        t=Math.min(t,Math.max(u.u0,from));
      }
      return t;
    };
    let base=-d.s;
    // (Past the end of the road it is on too: seen only once it had turned into the next, at 9 m/s, it was in the circle before it could
    // stop. Stafford 2, Broad Eye.)
    for(const leg of this.legsAhead(d,reach)){
      for(let i=1;i<leg.points.length;i++){
        const a0=base+leg.lengths[i-1]!,a1=base+leg.lengths[i]!;
        if(a1<0)continue;
        if(a0>reach)return Infinity;
        // (From where the car is on it: a circle its way has already gone into, behind it, is not ahead.)
        const u=entry(leg.points[i-1]!,leg.points[i]!,a0<0&&a1>a0?-a0/(a1-a0):0);
        if(u===Infinity)continue;
        const along=a0+(a1-a0)*u;
        return along>reach?Infinity:along;
      }
      base+=leg.lengths.at(-1)!;
    }
    return Infinity;
  }
  /** Whether a road driven one way runs into a circle kept clear (it ends in one, or passes through one): not one
   * coming out of one. */
  private intoQuiet(road:Road,dir:1|-1):boolean{
    const zones=this.zones;
    if(zones.length===0)return false;
    const line=dir>0?road.centreline:[...road.centreline].reverse(),inside=(p:Vec2)=>zones.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<c.radius);
    let out=!inside(line[0]!);
    for(const p of line.slice(1)){const now=inside(p);if(now&&out)return true;out=!now}
    return false;
  }

  /** The roads a car is about to drive, and its ways through the junctions between them, as far as they are chosen (up to `reach` metres). */
  private legsAhead(d:Driver,reach:number):Leg[]{
    const legs=[d.leg];
    if(d.leg.road&&d.upcoming){
      if(d.via?.to!==d.upcoming)d.via={to:d.upcoming,leg:this.connector(d.leg,d.upcoming)};
      legs.push(d.via.leg,d.upcoming);
    }else if(d.next)legs.push(d.next);
    // (And on, where the pieces of road after it are chosen already.)
    for(let last=legs.at(-1)!,far=legs.reduce((l,g)=>l+g.lengths.at(-1)!,-d.s);legs.length>1&&last.road&&last.then&&far<reach&&legs.length<THROUGH_LEGS;last=legs.at(-1)!){
      if(last.thenVia?.to!==last.then)last.thenVia={to:last.then,leg:this.connector(last,last.then)};
      legs.push(last.thenVia.leg,last.then);far+=last.thenVia.leg.lengths.at(-1)!+last.then.lengths.at(-1)!;
    }
    return legs;
  }

  /** Where a car is about to drive, in its lane, every 2 m: the rest of this leg, then through the junction and along the
   * road it takes there. (`d`: how far off, metres; `v`: the most it goes there: slowly up to a junction and round a corner.)
   * `size`: where it is gone out of its lane round those parked along it as well, for a car this big. */
  private wayAhead(d:Driver,reach:number,size?:{halfWidth:number;halfLength:number}):Array<WayPoint>{
    const out:Array<WayPoint>=[],legs=this.legsAhead(d,reach);
    let base=-d.s;
    for(const [k,leg] of legs.entries()){
      const end=leg.lengths.at(-1)!,on=k===0&&this.runsOn(leg,d.upcoming),corner=!leg.road&&(!!leg.ring||!!leg.inLane||Math.abs(turnBetween(startDir(leg),endDir(leg)))>BEND_TURN);
      for(let s=k?0:d.s;s<=end;s+=2){
        if(base+s>reach)return out;
        const p=this.at(leg,s),lat=leg.ring||leg.inLane?0:laneAt(leg,s),round=size&&leg.road&&lat>0?this.latRound(leg,s,lat,size):lat;
        out.push({x:p.x+p.dir.z*lat,z:p.z-p.dir.x*lat,...(round<lat?{out:{x:p.x+p.dir.z*round,z:p.z-p.dir.x*round}}:{}),d:base+s,v:leg.road&&!on?Math.max(CORNER,end-s<20?(end-s)*.45:Infinity):corner?CORNER:Infinity});
      }
      base+=end;
    }
    return out;
  }
  /** How far left of the middle of its road a car is at `s` along a leg, `lane` being its lane: out of that round those parked along it, as it
   * drives (below, "Out far enough to clear its side"). By its lane alone one was "never near" the question's own car, was let through a
   * mini-roundabout kept clear, and went out round a car parked past it into that one's way (Southampton Maybush 6, Windermere Avenue). */
  private latRound(leg:Leg,s:number,lane:number,size:{halfWidth:number;halfLength:number}):number{
    let lat=lane;
    for(const q of this.parkedBeside(leg)){
      if(q.left<=.4||q.left-lane>=PASSED_WITHIN)continue;
      const to=q.left-q.halfWidth-size.halfWidth-PASSED_WITH,past=s-(q.s+q.halfLength+size.halfLength+.5);
      if(to>=lat||s<q.s-PASS_AHEAD)continue;
      lat=Math.min(lat,Math.max(to,lane-(past>0?lane-to-past*OUT_A_METRE:(s-Math.max(0,q.s-PASS_AHEAD))*OUT_A_METRE)));
    }
    return lat;
  }
  /** Those parked along a leg: how far along it, and how far left of the middle of the road (metres). */
  private parkedBeside(leg:Leg):ReadonlyArray<{s:number;left:number;halfWidth:number;halfLength:number}>{
    const known=this.alongLeg.get(leg);if(known)return known;
    const out:Array<{s:number;left:number;halfWidth:number;halfLength:number}>=[],P=leg.points,xs=P.map(p=>p.x),zs=P.map(p=>p.z);
    const x0=Math.min(...xs)-PARKED_BY,x1=Math.max(...xs)+PARKED_BY,z0=Math.min(...zs)-PARKED_BY,z1=Math.max(...zs)+PARKED_BY;
    for(const q of this.options.parked){
      if(q.x<x0||q.x>x1||q.z<z0||q.z>z1)continue;
      let near=PARKED_BY,s=0,left=0;
      for(let i=1;i<P.length;i++){
        const a=P[i-1]!,b=P[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);if(!l)continue;
        const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l,along=Math.max(0,Math.min(l,(q.x-a.x)*dx+(q.z-a.z)*dz)),off=Math.hypot(q.x-a.x-dx*along,q.z-a.z-dz*along);
        if(off<near){near=off;s=leg.lengths[i-1]!+along;left=(q.x-a.x)*dz-(q.z-a.z)*dx}
      }
      if(near<PARKED_BY)out.push({s,left,halfWidth:q.halfWidth??.9,halfLength:q.halfLength??2.2});
    }
    this.alongLeg.set(leg,out);return out;
  }
  private readonly alongLeg=new WeakMap<Leg,ReadonlyArray<{s:number;left:number;halfWidth:number;halfLength:number}>>();
  /** How far over from its lane a car is to be for its body to go by the learner's, each along its way from here, with ROOM_EACH round
   * it (metres, up to TUCK; 0 where their ways cross: there is no passing). */
  private overFor(d:Driver,planned:{path:readonly Vec2[];s:number}):number{
    // (On the road it is on: the next one's lane is drawn from the very point they meet at.)
    const end=d.leg.lengths.at(-1)!,mine:Array<Vec2&{dir:Vec2;lat:number}>=[],theirs:Array<{id:string;cx:number;cz:number;heading:number;halfW:number;halfD:number}>=[];
    for(let s=d.s;s<d.s+PASSING_FROM;s=s<end&&s+1.5>end?end:s+1.5){if(s>end)break;const p=this.wayAt(d,s);mine.push({x:p.x,z:p.z,dir:p.dir,lat:laneAt(d.leg,s)})}
    const sums=routeSums(planned.path);let next=planned.s;
    for(let i=pieceAt(sums,planned.s);i<planned.path.length&&sums[i-1]!<planned.s+PASSING_FROM;i++){
      const a=planned.path[i-1]!,b=planned.path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z),run=sums[i-1]!;
      for(;next<run+l&&next<planned.s+PASSING_FROM;next+=1.5){const k=(next-run)/l;theirs.push({id:'learner',cx:a.x+(b.x-a.x)*k,cz:a.z+(b.z-a.z)*k,heading:Math.atan2(b.x-a.x,a.z-b.z),halfW:.9,halfD:2.15})}
    }
    const {halfWidth,halfLength}=d.car,clear=(over:number)=>mine.every(p=>{
      const me={id:d.car.id,cx:p.x+p.dir.z*(p.lat+over),cz:p.z-p.dir.x*(p.lat+over),heading:headingFromDirection(p.dir),halfW:halfWidth+ROOM_EACH,halfD:halfLength};
      return theirs.every(q=>Math.hypot(q.cx-me.cx,q.cz-me.cz)>halfLength+4||!boxesOverlap(me,q));
    });
    if(mine.some(p=>theirs.some(q=>Math.hypot(q.cx-p.x-p.dir.z*p.lat,q.cz-p.z+p.dir.x*p.lat)<PASSING)))return 0;
    return [0,.15,.3,.45].find(clear)??TUCK;
  }
  /** Whether a way ever comes near the learner's or a scenario road user's, for a car this size, now going this fast (`more`: kept this much further from them, metres). */
  private meeting(way:readonly WayPoint[],car:{halfWidth:number;halfLength:number;kind?:TrafficCar['kind'];as?:WorkId|undefined},now:number,cruise:number,more=0):'never'|'before'|'meets'{
    const apart=WAY_APART-HALF_WIDTH+car.halfWidth+more,others=this.ways,zones=this.zonesDue(others);
    // (`late`: still in a circle when somebody comes into it. Past the learner's way in good time, one was still going
    // round the roundabout in the picture when the question came: Stafford 2, Broad Eye.)
    let near:'never'|'before'='never',v=now,t=0,d=0,late=false;
    for(const [i,p] of way.entries()){
      // (When it is there, as it drives: getting up to speed, and slowly to the junction and round the corner. At its
      // cruising speed all the way, one let through to be gone in good time was still there, waiting at the lights or
      // stopped in the middle, when the question came: Sheffield 2, Herries Road.)
      const far=Math.max(0,p.d-d);d=p.d;v=Math.min(p.v,cruise,Math.sqrt(v*v+2*pull(car)*far));t+=far/Math.max(v,.5);
      const off=t+2*car.halfLength/Math.max(v,1)+WELL_BEFORE;
      if(!late)late=zones.some(z=>off+OUT_BY>z.t&&Math.hypot(z.x-p.x,z.z-p.z)<z.radius);
      for(const q of others){
        // (Out round a parked car only against a question's own: the learner, met so, is given way to as anybody is. Judged so against the learner's
        // way too, cars were held at junctions all along it, and let go as it came: Brentwood 2, Warley Hill.)
        const at=q.own&&p.out?p.out:p;
        if(Math.abs(q.x-at.x)>apart||Math.abs(q.z-at.z)>apart||Math.hypot(q.x-at.x,q.z-at.z)>apart)continue;
        // (Which way it goes there: from the point before to the one after. By the next step alone, where two pieces of road join and its way jumps
        // back a metre or so, a cyclist going straight on turned off or did not five times a second, and crept into the picture: Dudley 1, First Avenue.)
        if(q.h!==undefined){const a=way[i-1]??p,b=way[i+1]??p,dx=b.x-a.x,dz=b.z-a.z;if(dx*Math.sin(q.h)-dz*Math.cos(q.h)<.5*Math.hypot(dx,dz))continue}
        if(off>q.t)return 'meets';
        if(late)return 'meets';
        near='before';
      }
      if(late&&near==='before')return 'meets';
    }
    return near;
  }
  /** The circles kept clear, each with when anyone first comes into it (seconds from now; worked out again as the ways are). */
  private zonesDue(others:ReadonlyArray<TimedPoint>):ReadonlyArray<{x:number;z:number;radius:number;t:number}>{
    if(this.due?.of!==others)this.due={of:others,zones:this.zones.map(c=>({...c,t:others.reduce((t,q)=>q.t<t&&Math.hypot(q.x-c.x,q.z-c.z)<c.radius?q.t:t,Infinity)}))};
    return this.due.zones;
  }
  private due:{of:ReadonlyArray<TimedPoint>;zones:ReadonlyArray<{x:number;z:number;radius:number;t:number}>}|null=null;
  /**
   * Chooses a car's way on through the circles kept clear, one short piece of road after another, until it is out of them: a
   * mini-roundabout is drawn in pieces of a few metres, and a way known only as far as the next one came near nobody's (Pembroke
   * Dock 2, the Tremeyrick Street mini-roundabout). False where there is none.
   */
  private knowsWay(d:Driver,learner:{pose:Pose}):boolean{
    let leg=d.leg.road?d.upcoming:d.next,far=d.leg.lengths.at(-1)!-d.s;
    for(let k=0;leg?.road&&k<THROUGH_LEGS/2&&far+leg.lengths.at(-1)!<THROUGH_REACH&&this.inQuiet(leg.points.at(-1)!);k++){
      far+=leg.lengths.at(-1)!;
      leg.then??=this.choose(leg,d.car.kind,learner);
      if(!leg.then)return false;
      leg=leg.then;
    }
    return true;
  }
  /** Whether a car may go on through the circles kept clear, as its way is now (worked out a few times a second). */
  private goesOn(d:Driver,learner:{pose:Pose}):boolean{
    // (Nothing tall goes by a question, however clear its way: it would stand between the learner and what is asked about.)
    if(!this.options.ways||isTall(d.car.as))return false;
    if(d.goes===undefined||(d.goesAge??Infinity)>=THROUGH_EVERY){
      // (The road it takes at the junction chosen in good time: its way through is what is asked about. Chosen again with none
      // found, the junction in a circle; and not let in without one: taken for one that stops there and meets nobody, it chose its
      // way in the middle, and stood there at the question. Pembroke Dock 2, Warrington 2.)
      const kept=!!d.leg.road&&this.inQuiet(d.leg.points.at(-1)!);
      if(d.leg.road&&(d.upcoming===undefined||d.upcoming===null&&kept)&&d.leg.lengths.at(-1)!-d.s<THROUGH_REACH*.7){
        d.upcoming=this.choose(d.leg,d.car.kind,learner,d.car.pose);
        d.signal=this.signalFor(d.leg,d.upcoming);
      }
      if(d.upcoming===null&&kept||!this.knowsWay(d,learner)){d.goes='meets';d.goesAge=0;return false}
      // (One held is let on only with a little more room. Its way and the learner's just about 2.6 m apart, the answer changed several times a
      // second, and at each "never" it crept on, until it stood in the circle with nothing to hold it: Malton 1, Peasey Hills Road.)
      d.goes=this.meeting(this.wayAhead(d,THROUGH_REACH,d.car),d.car,d.car.speed,Math.max(d.leg.cruise*.8,1),d.goes==='meets'?HELD_APART:0);d.goesAge=0;
      // (Its lights red: it will not be through before anyone.)
      if(d.goes==='before'&&d.red)d.goes='meets';
    }
    return d.goes!=='meets';
  }
  /** The way one is about to drive, from where it is: round the corner it is turning at, or about to, and on (metres and points as wayAhead has them). */
  way(id:string):ReadonlyArray<Vec2>{const d=this.drivers.find(x=>x.car.id===id&&x.car.visible);return d?this.wayAhead(d,WAY_SHOWN):[]}
  /** Those whose way never comes near the learner's, or a scenario road user's: going by, as traffic does. */
  goingBy():ReadonlySet<string>{return new Set(this.drivers.filter(d=>d.car.visible&&d.goes==='never').map(d=>d.car.id))}

  private rand(){this.seed=Math.imul(this.seed^(this.seed>>>15),2246822507)+0x9e3779b9>>>0;return (this.seed>>>8)/16777216}

  /**
   * A road driven one way from `from` (metres along the road's own direction; its start by default), as points every
   * 3 m in the direction of travel. Now and then it turns off into a side road part-way along: the leg then ends there.
   */
  private legOf(road:Road,dir:1|-1,from?:number,kind:TrafficCar['kind']='car'):Leg{
    const bus=isLong(kind),cycle=kind==='cycle';
    const len=roadLength(road);
    let a0=from??(dir>0?0:len);
    let a1=dir>0?len:0,exit:Leg['exit'];
    const back=this.comesBack(road);
    for(const e of (this.sideRoads.get(road)??[]).filter(e=>dir>0?e.along>a0+10:e.along<a0-10).sort((p,q)=>dir*(p.along-q.along))){
      if(isBig(kind)||bus&&!busRoad(e.road)||this.closedTo(e.road,e.dir)||this.privateWay(e.road))continue;
      // (Nor one that leads almost straight back.)
      const on=pointAtAlong(road,e.along).direction,off=pointAtAlong(e.road,e.dir>0?0:roadLength(e.road)).direction;
      if((on.x*off.x+on.z*off.z)*dir*e.dir<=-UTURN_COS)continue;
      // (Nor into a dead end too short to stand in: parked there, its back was across the road it came off, for good.)
      if(roadLength(e.road)<STANDING_ROOM&&!this.waysOn(this.probe(e.road,e.dir),kind).length||this.leadsBack(e.road,e.dir,road))continue;
      // (Nor into a cul-de-sac behind another: it would stand in the mouth of it, behind the one parked at its end.)
      if((this.rand()<.3||back)&&this.turnBanned(road,dir,e.along,e)!==true&&(this.keepsGoing(e.road,e.dir)||!this.drivers.some(o=>o.car.visible&&o.leg.road===e.road))){a1=e.along;exit={road:e.road,dir:e.dir};break}
    }
    // Where the road's own end leads nowhere and is only a few metres on, by the last side road off it that does: a car stood parked at the end, just past the
    // turning, in front of the learner about to take it.
    // (A bus only where what is left of the road is too short for it to stand in, clear of the turning: it stood with its back across that for good, and the learner
    // behind those it held. Wanstead, New Wanstead at Spratt Hall Road.)
    if(!exit&&!isBig(kind)&&!this.options.careful&&this.sideRoads.get(road)?.length&&!this.waysOn(this.probe(road,dir),kind).some(o=>roadLength(o.road)>=STANDING_ROOM||this.waysOn(this.probe(o.road,o.dir),kind).length>0)){
      const last=this.sideRoads.get(road)!.filter(e=>(e.along-a0)*dir>10&&(a1-e.along)*dir<(bus?BUS_STUB:STUB_END)&&(!bus||e.road.lanes.width>=3)&&this.keepsGoing(e.road,e.dir)&&!this.closedTo(e.road,e.dir)&&!this.privateWay(e.road)&&this.turnBanned(road,dir,e.along,e)!==true).sort((p,q)=>dir*(q.along-p.along))[0];
      if(last){a1=last.along;exit={road:last.road,dir:last.dir}}
    }
    // At a roundabout bigger than a mini: from and to the ring's edge, not its middle line (the way round begins and
    // ends there, in a lane: connector).
    {
      const [na0,nb0]=this.roadNodes.get(road)!;
      const edge=(at:number,node:number,step:number)=>{
        const r=this.ringAt(node);
        if(r){let b=at;for(let k=0;k<60&&onRing(r,pointAtAlong(road,b),.3);k++)b+=step;return b}
        // A mini-roundabout mapped as one point (the roads meet at its middle): from and to its edge, so the way through
        // goes round the painted disc, not over it.
        const n=this.nodes[node],m=n?.junction?this.minis[node]!:null;
        if(!m)return at;
        let b=at;for(let k=0;k<20;k++){const p=pointAtAlong(road,b);if(Math.hypot(p.x-m.position.x,p.z-m.position.z)>=m.radius*MINI_EDGE)break;b+=step}
        return b;
      };
      // (A road shorter than that, as far back as it goes: driven on to the middle, a car turned on the spot there.)
      if(!exit){const b=edge(a1,dir>0?nb0:na0,-dir);if((b-a0)*dir>STUB)a1=b;else if((a1-a0)*dir>STUB)a1=a0+dir*STUB}
      if(from===undefined){const b=edge(a0,dir>0?na0:nb0,dir);if((a1-b)*dir>STUB)a0=b;else if((a1-a0)*dir>STUB)a0=a1-dir*STUB}
    }
    const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/3));
    const points:Vec2[]=[];
    for(let k=0;k<=n;k++){const p=pointAtAlong(road,a0+(a1-a0)*k/n);points.push({x:p.x,z:p.z})}
    const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z));
    const limit=road.speedLimitMph?mph(road.speedLimitMph):road.markings.centre==='none'?mph(22):mph(29);
    // Cyclists ride near the kerb; cars and buses in the middle of the lane (of the road, one way).
    const lane=cycle?roadHalfWidth(road)-CYCLE_KERB:road.oneway?road.lanes.count>1?roadHalfWidth(road)-road.lanes.width/2:0:laneOf(road);
    const [na,nb]=this.roadNodes.get(road)!;
    // A one-way carriageway meeting a two-way road (the two-way road's own lane offset there).
    // (One carrying straight on from it, as the map draws a split: not a side road meeting it there.)
    const twoWayAt=(node:number)=>{
      const mine=pointAtAlong(road,node===na?0:len).direction;
      return this.ends[node]!.find(e=>{
        if(e.road===road||e.road.oneway)return false;
        const theirs=pointAtAlong(e.road,e.dir>0?0:roadLength(e.road)).direction;
        return Math.abs(mine.x*theirs.x+mine.z*theirs.z)>.85;
      })?.road;
    };
    // The other carriageway there (one way the other way, meeting it at the split): how far along from the split the two
    // are close enough together that cars on them need the two-way road's lanes. A one-way street has none.
    const easeFrom=(node:number,atStart:boolean)=>{
      const other=this.ends[node]!.find(e=>e.road!==road&&e.road.oneway&&(e.dir>0)!==atStart)?.road;
      if(!other)return STREET_EASE;
      for(let s=2;s<SPLIT_EASE;s+=2){const p=pointAtAlong(road,atStart?s:len-s);if(sampleRoad(other,p.x,p.z).distance>SPLIT_ROOM)return Math.max(STREET_EASE,s)}
      return SPLIT_EASE;
    };
    const fromStart=a0===(dir>0?0:len),toEnd=!exit&&a1===(dir>0?len:0);
    const splitStart=road.oneway&&fromStart?twoWayAt(dir>0?na:nb):undefined,splitEnd=road.oneway&&toEnd?twoWayAt(dir>0?nb:na):undefined;
    // Turning off to the right (across the oncoming lane): the side road leaves to the right of the way of travel.
    let rightTurn=false;
    if(exit){
      const t=pointAtAlong(road,a1).direction,way={x:t.x*dir,z:t.z*dir};
      const out=pointAtAlong(exit.road,exit.dir>0?0:roadLength(exit.road)).direction,o={x:out.x*exit.dir,z:out.z*exit.dir};
      rightTurn=!road.oneway&&o.x*way.z-o.z*way.x<-.3;
    }
    // (A motorbike rides nearer the limit than a car.)
    const cruise=cycle?mph(11+this.rand()*4):Math.min(limit,mph(30))*(kind==='motorbike'?.93+this.rand()*.07:.85+this.rand()*.12)*(this.options.pace?.()??1);
    return {points,lengths,road,dir,cruise,lane,endNode:exit?-1:dir>0?nb:na,exit,endAlong:a1,rightTurn,
      ...(splitStart?{splitStart:laneOf(splitStart),easeStart:easeFrom(dir>0?na:nb,true)}:{}),...(splitEnd?{splitEnd:laneOf(splitEnd),easeEnd:easeFrom(dir>0?nb:na,false)}:{})};
  }

  private readonly onward=new Map<string,boolean>();
  /**
   * Whether a road runs on into the next as one road that the map draws in pieces (a new name, a new speed limit): no
   * roundabout, no line to give way at, no turn, and nobody coming in from the side with as much right to go.
   */
  private runsOn(from:Leg,to:Leg|null|undefined):boolean{
    if(!from.road||from.exit||from.endNode<0||!to?.road)return false;
    const key=`${from.road.id}|${from.dir}|${to.road.id}|${to.dir}`;
    let on=this.onward.get(key);
    if(on===undefined){
      const line=(r:Road,dir:1|-1)=>this.mouths.has(`${r.id}|${dir>0?1:0}`)||this.lit(r,dir),way=endDir(from),out=startDir(to),bend=Math.abs(turnBetween(way,out));
      on=!this.nodes[from.endNode]!.junction&&!this.mouths.has(`${from.road.id}|${from.dir>0?1:0}`)&&bend<BEND_TURN&&!this.comes[from.endNode]!.some(e=>{
        if(e.road===from.road||e.road===to.road||line(e.road,e.dir)||slip(e.road)&&!slip(from.road!)&&!slip(to.road!))return false;
        const t=pointAtAlong(e.road,e.dir>0?roadLength(e.road):0).direction,d={x:t.x*e.dir,z:t.z*e.dir};
        // (The other carriageway, coming the other way; or one joining alongside, which is the one to give way.)
        if(Math.abs(turnBetween(d,{x:-out.x,z:-out.z}))<SIGNAL_TURN||Math.abs(turnBetween(d,{x:-way.x,z:-way.z}))<SIGNAL_TURN)return false;
        return Math.abs(turnBetween(way,d))>SIGNAL_TURN||Math.abs(turnBetween(d,out))<bend-.1;
      });
      this.onward.set(key,on);
    }
    return on;
  }
  /** Whether lights say when traffic comes out of a road at its end. */
  private lit(road:Road,dir:1|-1):boolean{
    return lightsAtEnd(this.location,road,dir>0,dir);
  }
  /** The most a car may go as it comes on to its next road, to be slow enough at the end of that one: a short one's own
   * way on is chosen now too. */
  private onTo(leg:Leg,kind:TrafficCar['kind'],learner:{pose:Pose},more=3):number{
    const length=leg.lengths.at(-1)!;
    if(length>SIGNAL_AHEAD||!leg.road||leg.exit)return Infinity;
    if(leg.then===undefined)leg.then=this.choose(leg,kind,learner);
    if(!leg.then||!more||!this.runsOn(leg,leg.then))return Math.max(CORNER,length*.45);
    return Math.min(Traffic.bendSpeed(turnBetween(endDir(leg),startDir(leg.then))),Math.sqrt(this.onTo(leg.then,kind,learner,more-1)**2+2*LINE_DECEL*length));
  }
  /** The most a car goes round a bend this sharp, over about 12 m (a comfortable sideways acceleration). */
  private static bendSpeed(turn:number):number{return Math.abs(turn)>.15?Math.max(4,Math.sqrt(2.6*12/Math.abs(turn))):Infinity}
  /** Roads that come to the node a leg ends at from the far side: traffic towards it, for a right turn there. */
  private facing(leg:Leg):ReadonlyArray<{road:Road;dir:1|-1}>{
    if(leg.exit||leg.endNode<0)return [];
    const way=endDir(leg);
    return this.comes[leg.endNode]!.filter(e=>{
      if(e.road===leg.road)return false;
      const t=pointAtAlong(e.road,e.dir>0?roadLength(e.road):0).direction;
      return Math.abs(turnBetween({x:-way.x,z:-way.z},{x:t.x*e.dir,z:t.z*e.dir}))<SIGNAL_TURN;
    });
  }

  /** Whether the learner's car, going its way, comes by the end of this one's road from the other side, not far off: round a bend it is not to be seen
   * coming until too late to stop (Isleworth 1, Dawes Avenue; Hastings 1, Pine Avenue). */
  private meetsLearner(d:Driver,learner:{speed:number},planned:{path:readonly Vec2[];s:number},within=MEETS,leg=d.leg):boolean{
    if(learner.speed<1)return false;
    const point=leg.points.at(-1)!,way=endDir(leg),sums=routeSums(planned.path);
    for(let i=pieceAt(sums,planned.s);i<planned.path.length&&sums[i-1]!<planned.s+within;i++){
      const a=planned.path[i-1]!,b=planned.path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(Math.hypot(b.x-point.x,b.z-point.z)<BY_TURN&&(b.x-a.x)*way.x+(b.z-a.z)*way.z<-.5*l)return true;
    }
    return false;
  }
  /** Whether it turns right off its road next, across whoever comes the other way. */
  private turnsRight(d:Driver):boolean{
    return !!d.leg.rightTurn||!this.nodes[d.leg.endNode]?.junction&&!!d.upcoming&&turnBetween(endDir(d.leg),startDir(d.upcoming))>SIGNAL_TURN&&this.facing(d.leg).length>0;
  }

  /** Whether it is a long one that turns left off its road next: it swings out for it, its tail over the middle line. */
  private swingsOut(d:Driver):boolean{
    return isLong(d.car.kind)&&!this.nodes[d.leg.endNode]?.junction&&!!d.upcoming&&turnBetween(endDir(d.leg),startDir(d.upcoming))<-SIGNAL_TURN;
  }

  /** How far on its turn off this road begins. */
  private toTurn(d:Driver,remaining:number):number{return remaining-(this.bendOf(d)?.before??TURN_ROOM/2)}

  /** A roundabout bigger than a mini at a node: its lanes. */
  private ringAt(node:number):RingLanes|undefined{
    const n=this.nodes[node];
    const m=n?.junction?this.minis[node]!:null;
    return m?ringLanes(m):undefined;
  }

  /** Through a node from one leg to the next: clockwise round a mini-roundabout's disc (round a bigger roundabout in
   * the lane for its exit, chosen among those allowed, out a lane at a time past the exits before), else a short
   * curve. */
  /** The signal for the road it takes at the end of this one: by the turn into it; at a roundabout, by the way round (the exit
   * is the same whichever lane is taken). */
  private signalFor(from:Leg,to:Leg|null):'left'|'right'|'off'{
    if(!to)return 'off';
    const way=this.connector(from,to);
    return way.ring||way.inLane?this.turnSignal(from,way):sideOf(turnBetween(endDir(from),startDir(to)));
  }
  /** The signal for a way through a junction: by its turn; round a roundabout, right when going past twelve o'clock
   * (more than a half turn round), left for the first exit, none ahead (Highway Code rule 186). */
  private turnSignal(_from:Leg|null,way:Leg):'left'|'right'|'off'{
    if(way.ring){
      let round=0;
      for(let i=2;i<way.points.length;i++)round+=turnBetween(dirOf(way.points[i-2]!,way.points[i-1]!),dirOf(way.points[i-1]!,way.points[i]!));
      return round>ROUND_PAST_TWELVE?'right':round<FIRST_EXIT?'left':'off';
    }
    return way.points.length<2?'off':sideOf(turnBetween(startDir(way),endDir(way)));
  }

  /** Where the lane is for going from one road of several lanes on to the next. */
  private laneTo(leg:Leg,to:Leg,road:Road):number{
    const ring=leg.endNode>=0?this.ringAt(leg.endNode):undefined,end=leg.points.at(-1)!,out=to.points[0]!;
    const turn=turnBetween(endDir(leg),startDir(to)),part=ring?round(ring,project(ring,end).along,project(ring,out).along)/ring.length:0;
    const move=ring?roundPoints(part<.02?1:part):turn>LANE_TURN?'right':turn<-LANE_TURN?'left':'ahead';
    return laneMiddle(road,leg.dir,lanesFor(road,leg.dir,move)[0]!);
  }

  /** On a road of several lanes, over to the one for where the car goes at its end, once nobody is beside it there; from the lane it
   * is in where there is no room any more. */
  private takeLane(d:Driver,learner:{pose:Pose;speed?:number}):void{
    const {leg,car}=d,to=d.upcoming,road=leg.road;
    if(!road||!to||car.kind==='cycle'||lanesOn(road,leg.dir)<2)return;
    const turn=this.bendOf(d),into=turn?this.into(d,turn):-Infinity,reach=isLong(car.kind)?wheelsOf('bus')[0]+1:0;
    if(leg.laneFor===to)return;
    // (Not in a turn, into this road or out of it: the curve it is on goes from lane to lane. Nor a bus with one axle in it.)
    if(into>=-reach||isLong(car.kind)&&d.s<reach+1+(d.outOf?.to===leg?d.outOf.turn?.after??0:0))return;
    const lane=this.laneTo(leg,to,road);
    if(Math.abs(lane-leg.lane)>.1){
      // (Slowing for the line as it goes over: about .7 of the way it would cover at this speed.)
      if(leg.lengths.at(-1)!-d.s<Math.max(LANE_LAST,Math.abs(lane-d.lat)/SIDEWAYS*car.speed*.7+2))return;
      const h=car.pose.heading,fx=Math.sin(h),fz=-Math.cos(h),over=lane-d.lat;
      const beside=(p:Vec2,long:number,gains=0)=>{const dx=p.x-car.pose.position.x,dz=p.z-car.pose.position.z,along=dx*fx+dz*fz,left=dx*fz-dz*fx;return Math.abs(along)<car.halfLength+long+LANE_ROOM+(along<0?gains:0)&&left*over>0&&Math.abs(left-over)<road.lanes.width*.8};
      /** How much one going this way faster gains on this car while it goes over (metres). */
      const gains=(o:{pose:Pose},speed:number)=>Math.max(0,speed*Math.cos(o.pose.heading-h)-car.speed)*Math.abs(over)/SIDEWAYS;
      if(beside(learner.pose.position,HALF_LENGTH,gains(learner,learner.speed??0))||this.drivers.some(o=>o!==d&&o.car.visible&&beside(o.car.pose.position,o.car.halfLength))||
        // (Nor with the learner or a question's own coming up in that lane, to be beside it before it is over: 6 m behind its back and 5 m/s the faster, it was moved over into.
        // Paisley 1, Pegasus Avenue.)
        this.others.some(o=>beside(o.pose.position,o.halfLength,gains(o,o.speed))))return;
      leg.lane=lane;d.via=undefined;d.bend=undefined;
    }
    leg.laneFor=to;
  }

  /** Whether its body keeps `room` metres from the learner's all the next `on` metres of its way, the learner staying where it is. */
  private passesLearner(d:Driver,on:number,room:number,learner:{pose:Pose}):boolean{
    const l=learner.pose,me={id:'learner',cx:l.position.x,cz:l.position.z,heading:l.heading,halfW:.9+room,halfD:2.15+room};
    for(let s=d.s;s<=Math.min(d.s+on,d.leg.lengths.at(-1)!);s+=.75){
      const p=this.bodyAt(d,s,d.lat);
      if(boxesOverlap({id:d.car.id,cx:p.x,cz:p.z,heading:headingFromDirection(p.dir),halfW:d.car.halfWidth,halfD:d.car.halfLength},me))return false;
    }
    return true;
  }

  /** Once more round the ring in the lane it is in, before it moves out: where the ring has that lane all the way round and it goes by the learner
   * with room, twice at most. */
  private roundAgain(d:Driver,learner:{pose:Pose}):boolean{
    const {leg,s}=d,ring=leg.ring!;
    if((leg.more??0)>=ROUNDS_MORE)return false;
    const p=this.at(leg,s),here={x:p.x,z:p.z},k=leg.lengths.findIndex(l=>l>s+.05);
    if(k<1)return false;
    // (A little nearer the island as it goes by the learner, where a bus's middle, inside its axles' way, would be close.)
    for(const inward of [0,NEARER_ISLAND]){
      const loop=onceMore(ring,p,inward);
      if(!loop)return false;
      const points=[...leg.points.slice(0,leg.lengths[k-1]!>s-.05?Math.max(1,k-1):k),here,...loop,here,...leg.points.slice(k)],lengths=[0];
      for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z));
      const longer=lengths.at(-1)!-leg.lengths.at(-1)!;
      d.leg={...leg,points,lengths,shifts:leg.shifts!.map(x=>x>s?x+longer:x),more:(leg.more??0)+1,ways:waysFrom(points,startDir(leg),endDir(leg))};
      if(this.passesLearner(d,MOVE_OUT,ROUND_CLEAR,learner)){d.besideStood=undefined;return true}
      d.leg=leg;
    }
    return false;
  }

  private connector(from:Leg,to:Leg):Leg{
    const a=from.points.at(-1)!,b=to.points[0]!,n=from.endNode>=0?this.nodes[from.endNode]!:null;
    const ring=from.endNode>=0?this.ringAt(from.endNode):undefined;
    if(ring){
      // From the lane it came in by to the lane of the way out (the way round is drawn in place: its lane offset is 0,
      // and the car's is set to match on and off it).
      const dir=(p:Vec2,q:Vec2)=>{const l=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:(q.x-p.x)/l,z:(q.z-p.z)/l}};
      const inDir=dir(from.points.at(-2)??a,a),outDir=dir(b,to.points[1]??b);
      const a2={x:a.x+inDir.z*laneAt(from,from.lengths.at(-1)!),z:a.z-inDir.x*laneAt(from,from.lengths.at(-1)!)};
      const b2={x:b.x+outDir.z*laneAt(to,0),z:b.z-outDir.x*laneAt(to,0)};
      // (Off a road of several lanes, on in the lane it is in.)
      const n=from.road?lanesOn(from.road,from.dir):1,own=n>1?Math.round((roadHalfWidth(from.road!)-from.lane)/from.road!.lanes.width+.5):0;
      const way=aroundRing(ring,a2,b2,inDir,outDir,l=>own?own===1?1:own>=n?ring.lanes:Math.min(own,ring.lanes):l.length>1?l[Math.floor(this.rand()*l.length)]!:l[0]!);
      const points=eased(way.points,inDir,outDir),lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]!+Math.hypot(points[i]!.x-points[i-1]!.x,points[i]!.z-points[i-1]!.z));
      // Round at a speed for the ring's size (about 2 m/s² sideways: 15 mph round a small one, 25 round a big one).
      const cruise=Math.min(to.cruise,9,Math.sqrt(1.2*ring.length/(2*Math.PI)));
      return {points,lengths,road:null,dir:1,cruise,lane:0,endNode:-1,shifts:way.shifts,ring,ways:waysFrom(points,inDir,outDir)};
    }
    const mini=n?.junction?this.minis[from.endNode]!:null;
    if(mini){
      // From its place in the lane in to its place in the lane out.
      const d0=endDir(from),d1=startDir(to),l0=laneAt(from,from.lengths.at(-1)!),l1=laneAt(to,0);
      const pts=throughMini(mini,{x:a.x+d0.z*l0,z:a.z-d0.x*l0},d0,{x:b.x+d1.z*l1,z:b.z-d1.x*l1},d1);
      const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths[i-1]!+Math.hypot(pts[i]!.x-pts[i-1]!.x,pts[i]!.z-pts[i-1]!.z));
      return {points:pts,lengths,road:null,dir:1,cruise:4.5,lane:0,endNode:-1,inLane:true,ways:waysFrom(pts,d0,d1)};
    }
    const c={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
    const pts:Vec2[]=[];
    for(let k=0;k<=8;k++){const t=k/8,u=1-t;pts.push({x:u*u*a.x+2*u*t*c.x+t*t*b.x,z:u*u*a.z+2*u*t*c.z+t*t*b.z})}
    const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths[i-1]!+Math.hypot(pts[i]!.x-pts[i-1]!.x,pts[i]!.z-pts[i-1]!.z));
    // Where a two-way road splits into one-way carriageways (or they join into one), the map has them meet at one
    // point: each direction keeps to its own side of the two-way road through it, not the middle (head on).
    const split=!!from.road&&!!to.road&&from.road.oneway!==to.road.oneway;
    return {points:pts,lengths,road:null,dir:1,cruise:n?.junction?4.5:this.runsOn(from,to)?Math.min(from.cruise,to.cruise,Traffic.bendSpeed(turnBetween(endDir(from),startDir(to)))):Math.min(6,to.cruise),lane:split?Math.max(from.lane,to.lane):Math.min(from.lane,to.lane),endNode:-1};
  }

  /** The way on at the end of a road (choice), which knows the road it is come on to from. */
  private choose(leg:Leg,kind:TrafficCar['kind'],learner:{pose:Pose},from?:Pose):Leg|null{
    const to=this.choice(leg,kind,learner,from);
    if(to&&leg.road)to.cameBy=leg.road;
    return to;
  }
  /** Whether a short piece of road leads nowhere but back on to the road it leaves. */
  private leadsBack(road:Road,dir:1|-1,off:Road,from?:number):boolean{
    // (What is left of it, joined part-way along.)
    const long=roadLength(road);
    if((from===undefined?long:dir>0?long-from:from)>=STANDING_ROOM)return false;
    const ways=this.waysOn(this.probe(road,dir),'car');
    return !!ways.length&&ways.every(o=>o.road===off);
  }
  /** Whether a way leads only out to the edge of the area, within QUEUE_OUT metres, and a car stands parked at it, or is on
   * its way there to stand (the learner sees the end). */
  private queuedOut(o:{road:Road;dir:1|-1;at?:number},kind:TrafficCar['kind'],learner:{pose:Pose}):boolean{
    let far=o.at===undefined?roadLength(o.road):o.dir>0?roadLength(o.road)-o.at:o.at;
    const way=new Map([[o.road,o.dir]]);
    for(let at={road:o.road,dir:o.dir};far<=QUEUE_OUT;){
      const on=this.waysOn(this.probe(at.road,at.dir),kind);
      if(!on.length){
        const c=at.road.centreline,stays=this.seen(at.dir>0?c.at(-1)!:c[0]!,learner);
        return this.drivers.some(q=>{
          const l=q.leg.road?q.leg:q.next;
          return q.car.visible&&!!l?.road&&way.has(l.road)&&(q.car.parked||stays&&way.get(l.road)===l.dir);
        });
      }
      if(on.length>1||way.has(on[0]!.road))return false;
      at=on[0]!;way.set(at.road,at.dir);far+=roadLength(at.road);
    }
    return false;
  }
  /** How far short of the end of its road a car stands (at most `short` metres) with none of it on a road that crosses there: a car's tail lay on
   * the carriageway its road goes over just before it ends, and all behind stood for good (Farnborough, Gladiator Way). `short` where it is nowhere clear. */
  private offOthers(d:Driver,short:number):number{
    const {leg,car}=d,road=leg.road!,end=leg.lengths.at(-1)!,long=2*car.halfLength+1;
    const roads=this.location.roads.filter(r=>r!==road&&r.level===road.level&&this.nearBox(r,leg.points.at(-1)!,short+long+10));
    for(let k=short;k>=0;k-=.5){
      const back=end-k-long-.5;
      if(back>0&&[0,.25,.5,.75,1].every(u=>{const q=this.at(leg,back+u*long);return !roads.some(r=>sampleRoad(r,q.x,q.z).distance<roadHalfWidth(r)+.3)}))return k;
    }
    return short;
  }
  /** Whether there is room behind those parked on a road that leads nowhere for this one to stand clear of the junction. */
  private roomOut(d:Driver,to:Leg):boolean{
    if(this.waysFor(to,d.car.kind).length)return true;
    return !this.drivers.some(q=>q!==d&&q.car.visible&&q.car.parked&&q.leg.road===to.road&&q.leg.dir===to.dir&&q.s-q.car.halfLength<2*d.car.halfLength+NODE_CLEAR);
  }
  /** The way on at the end of a leg: a side road it turns into, or another road at the node (not straight back). */
  private choice(leg:Leg,kind:TrafficCar['kind'],learner:{pose:Pose},from?:Pose):Leg|null{
    let options=this.waysFor(leg,kind);
    // (Not into a dead end too short to stand in, or with another standing in it, where there is another way: its back was across
    // the junction.)
    const taken=options.filter(o=>o.at===undefined&&!this.keepsGoing(o.road,o.dir)&&(roadLength(o.road)<STANDING_ROOM||roadLength(o.road)<40&&this.drivers.some(q=>q.car.visible&&q.car.parked&&q.leg.road===o.road)));
    if(taken.length<options.length)options=options.filter(o=>!taken.includes(o));
    // (Nor out to the edge of the area close by while another stands at it, in the learner's sight, where there is another way:
    // the queue for it stood back across the junction. Exeter, Alphinbrook Road.)
    const full=options.filter(o=>this.queuedOut(o,kind,learner));
    if(full.length<options.length)options=options.filter(o=>!full.includes(o));
    // (Nor a long one out to the edge of the area by a piece shorter than itself: it stands at the end, its tail across the junction. Abergavenny,
    // Monmouth Road; Portree.)
    if(!this.options.careful&&isLong(kind)){
      const fits=options.filter(o=>(o.at===undefined?roadLength(o.road):o.dir>0?roadLength(o.road)-o.at:o.at)>=LONG_OUT||this.waysOn(this.probe(o.road,o.dir),kind).length>0);
      if(fits.length)options=fits;
    }
    // (Off a road by a short piece, such as one arm of a triangle at a junction: not back on to it by the other end; nor into
    // a piece that leads only back.)
    const back=options.filter(o=>leg.cameBy===o.road&&leg.lengths.at(-1)!<SHORT||this.leadsBack(o.road,o.dir,leg.road!,o.at));
    if(back.length<options.length)options=options.filter(o=>!back.includes(o));
    // (Nor, by a piece a few metres long round the nose of an island, straight back by the other carriageway, where there is another way.)
    if(leg.came&&leg.road&&roadLength(leg.road)<TURNING_HEAD){
      const {x,z}=leg.came,on=options.filter(o=>{const t=pointAtAlong(o.road,o.at??(o.dir>0?0:roadLength(o.road))).direction;return (t.x*x+t.z*z)*o.dir>-UTURN_COS});
      if(on.length)options=on;
    }
    // Not into a road that leads nowhere (it stops at the edge of the area, where the map data ends): a car there
    // would have to vanish in view. Only when there is nothing else. (A bus, kept to the through roads, takes a side
    // road rather than one of those.)
    const leads=(o:{road:Road;dir:1|-1})=>this.waysOn(this.probe(o.road,o.dir),kind).length>0;
    if(kind==='bus'&&!options.some(leads))options=this.waysOn(leg,'car');
    // (And not round a corner a bus cannot get round, where there is any other way.)
    if(kind==='bus'){
      const able=(o:typeof options[number])=>this.turns(leg,o,kind),can=options.filter(able),other=can.length?can:this.waysOn(leg,'car').filter(able);
      if(other.some(leads)||can.length)options=other;
    }
    // (Nor a car across the grass, where two roads' ends lie some metres apart or meet at too sharp a corner.)
    else if(!isBig(kind)&&options.length>1){const can=options.filter(o=>this.turns(leg,o,kind));if(can.length)options=can}
    if(options.length===0)return null;
    // Nor into a cul-de-sac, however deep (every way on from it ends at a dead end): only roads it can drive on from,
    // and with a way on at their end where there is one (not out to the edge of the map, to stand at the end).
    const keeps=options.filter(o=>this.keepsGoing(o.road,o.dir)),best=keeps.filter(leads);
    const onward=best.length?best:keeps.length?keeps:options.filter(leads);
    let pick=onward.length?onward:options;
    // Out by a road that runs off the edge of the area only where the learner cannot see its end (it would stand there,
    // or queue into what looks like a road closure).
    // (Or whose every way on does so just past its own end.)
    const seenEnd=(o:{road:Road;dir:1|-1})=>this.seen(o.dir>0?o.road.centreline.at(-1)!:o.road.centreline[0]!,learner);
    const outOfSight=pick.filter(o=>{
      if(!leads(o))return !seenEnd(o);
      if(roadLength(o.road)>SHORT_WAY_OUT)return true;
      const on=this.waysOn(this.probe(o.road,o.dir),kind);
      return on.some(q=>leads(q)||!seenEnd(q));
    });
    if(outOfSight.length)pick=outOfSight;
    // (Every one a dead end, in sight: the longest, not a few metres past the junction.)
    else if(pick.length>1){const far=(o:typeof pick[number])=>o.at===undefined?roadLength(o.road):o.dir>0?roadLength(o.road)-o.at:o.at;pick=[pick.reduce((a,b)=>far(b)>far(a)?b:a)]}
    // Seldom down the learner's road towards it (oncoming traffic is kept for junctions): another way where there is one.
    const end=leg.points.at(-1)!;
    const away=pick.filter(o=>!this.towardsLearner(o.road,o.dir,end,learner));
    if(!this.options.oncoming&&away.length&&away.length<pick.length&&this.rand()<.95)pick=away;
    // (Nor out ahead of the learner on its way to a parked van, where there is another way.)
    const aside=pick.filter(o=>!this.aheadToMeet(o.road,o.dir));if(aside.length)pick=aside;
    // Nor round a corner on to the learner standing just past it (it would have to stop across the junction).
    if(this.learnerIdle>1&&pick.some(o=>this.justRound(leg,o,learner.pose.position))){
      const free=(from:typeof pick)=>from.filter(o=>!this.justRound(leg,o,learner.pose.position)),other=free(pick);
      pick=other.length?other:free(options.filter(leads)).length?free(options.filter(leads)):pick;
    }
    // Leading the learner into a junction kept clear (let in, as it is no part of the picture): straight on through it
    // where it can, out of it the way it came in. Turning there, it waited in the junction (across the oncoming lane,
    // or round a mini-roundabout for the scenario's own road user going round it) just as the learner came to the
    // moment, in the picture (Morden 2 at Churston Drive and the Cannon Hill Lane lights, Salisbury 1 at Bishopdown).
    // (Whatever is kept clear beyond: with every other way out closed, two cyclists went all the way round a roundabout, and the
    // question waited for them to come by again. Durham 2, Cock o' the North.)
    // (A roundabout by any of its way round, not by where the road up to it ends: that was .3 m outside the circle, and it went three quarters of the way
    // round by lot, across the learner's front as the question came. Stornoway 1, Perceval Road.)
    const ring=leg.endNode>=0?this.ringAt(leg.endNode):undefined;
    const leading=!!from&&!!this.options.keepClear&&(this.inQuiet(end)||!!ring&&ring.line.some(p=>this.inQuiet(p)))&&this.leadsLearner(from,learner);
    if(leading){
      const dir=endDir(leg);
      const ahead=pick.filter(o=>{const t=pointAtAlong(o.road,o.at??(o.dir>0?0:roadLength(o.road))).direction;return Math.abs(turnBetween(dir,{x:t.x*o.dir,z:t.z*o.dir}))<SIGNAL_TURN});
      if(ahead.length)return ahead[Math.floor(this.rand()*ahead.length)]!.make();
    }
    // Not into a junction kept clear, nor a single-track road with a road user waiting in it: another way; with none,
    // it turns off out of the learner's sight (no way on).
    if(this.options.keepClear||this.options.others){
      const clear=pick.filter(o=>!this.closedTo(o.road,o.dir));
      if(clear.length)pick=clear;
      else{
        // (Not up a dead end instead, with a way on that is only closed for now: it parked there, on the learner's way back into the
        // centre. Swindon 2, 9 m short of the end.)
        const others=options.filter(o=>!this.closedTo(o.road,o.dir)&&(!keeps.length||this.keepsGoing(o.road,o.dir)));
        if(others.length)pick=others;else if(!this.seen(end,learner))return null;
      }
    }
    // Any other at a junction kept clear: by a way that never comes near the learner's or a scenario road user's, where
    // there is one (it then goes on through, rather than wait at the edge). (One leading the learner, too, with no way straight on: by lot, it
    // went three quarters of the way round a roundabout, across the learner's front as the question came. Stornoway 1, Perceval Road.)
    if(this.options.ways&&(leading||this.inQuiet(end))){
      const size=sizeOf(kind);
      const ways=pick.map(o=>{const to=o.make(),d={leg,s:Math.max(0,leg.lengths.at(-1)!-20),upcoming:to} as unknown as Driver;return {to,goes:this.meeting(this.wayAhead(d,THROUGH_REACH,size),size,leg.cruise,Math.max(leg.cruise,1))}});
      const by=ways.filter(w=>w.goes==='never'),from=by.length?by:ways;
      return this.inItsLane(leg,from[Math.floor(this.rand()*from.length)]!.to,kind,learner);
    }
    return this.inItsLane(leg,pick[Math.floor(this.rand()*pick.length)]!.make(),kind,learner);
  }

  /** Turned (or come off a roundabout) into a road of several lanes too short to change lane in: straight into the lane for where
   * it goes at the far end, chosen now. */
  private inItsLane(from:Leg,to:Leg,kind:TrafficCar['kind'],learner:{pose:Pose}):Leg{
    from.onOneWay=!!to.road?.oneway;to.came=endDir(from);
    const road=to.road;
    if(!road||kind==='cycle'||this.ahead>1||lanesOn(road,to.dir)<2||to.lengths.at(-1)!>=LANE_AHEAD)return to;
    if(!(from.endNode>=0&&(this.ringAt(from.endNode)||this.minis[from.endNode]))&&Math.abs(turnBetween(endDir(from),startDir(to)))<LANE_TURN)return to;
    this.ahead++;
    if(to.then===undefined)to.then=this.choose(to,kind,learner);
    this.ahead--;
    if(to.then){to.lane=this.laneTo(to,to.then,road);to.laneFor=to.then}
    return to;
  }

  /** Whether the learner is just round the corner into a road: on the side a car turning into it comes out on. */
  private justRound(from:Leg,to:{road:Road;dir:1|-1;at?:number},p:Vec2):boolean{
    const at=sampleRoad(to.road,p.x,p.z),start=to.at??(to.dir>0?0:roadLength(to.road)),past=(at.along-start)*to.dir;
    if(at.distance>roadHalfWidth(to.road)||past<0||past>JUST_ROUND)return false;
    const q=pointAtAlong(to.road,at.along),way=pointAtAlong(to.road,start).direction;
    return ((p.x-q.x)*q.direction.z-(p.z-q.z)*q.direction.x)*to.dir>0&&Math.abs(turnBetween(endDir(from),{x:way.x*to.dir,z:way.z*to.dir}))>BEND_TURN;
  }

  /** Whether the only way on at the end of a road is a few metres out to the edge of the area, room for one to stand, and the learner has another there,
   * too sharp for the traffic: the next one stood short of the junction, in the learner's way for good (Londonderry Newbuildings, Gortin Manor). */
  private onlyStub(road:Road,dir:1|-1):boolean{
    const leg=this.probe(road,dir),ways=this.waysOn(leg,'car'),far=(o:typeof ways[number])=>o.at===undefined?roadLength(o.road):o.dir>0?roadLength(o.road)-o.at:o.at;
    if(!ways.length||!ways.every(o=>far(o)<STUB_OUT&&!this.waysOn(this.probe(o.road,o.dir),'car').length))return false;
    return ways.some(o=>o.at!==undefined&&roadLength(o.road)-far(o)>STUB_OUT&&this.waysAlong(o.road).length>1)||
      leg.endNode>=0&&this.ends[leg.endNode]!.some(e=>e.road!==road&&!ways.some(o=>o.road===e.road)&&roadLength(e.road)>STUB_OUT);
  }
  /**
   * Whether a road driven one way leads on (some way on from it goes round and round, or off the edge of the mapped
   * area, where the road carries on), as opposed to into a cul-de-sac. Worked out once for the area: every road-way
   * ending with no way on inside the area is trimmed, then every one whose ways on have all been trimmed, until none
   * is left to trim.
   */
  private keepsGoing(road:Road,dir:1|-1):boolean{
    if(!this.keeps){
      const key=(r:Road,d:1|-1)=>`${r.id}/${d}`;
      const atEdge=this.atEdge;
      const out=new Map<string,string[]>(),into=new Map<string,string[]>();
      for(const r of this.location.roads)for(const d of this.waysAlong(r)){
        const k=key(r,d),next=this.waysOn(this.probe(r,d),'car').map(o=>key(o.road,o.dir));
        // (Off the edge of the area, or a main road that just stops (where the map data was cut off): a way on that is
        // never trimmed.)
        // (Where its one way on is a street that ends so (onlyStub), it is no way off the area, near the edge or not.)
        const trap=!this.options.careful&&next.length>0&&this.waysOn(this.probe(r,d),'car').every(o=>this.onlyStub(o.road,o.dir));
        if(!trap&&atEdge(d>0?r.centreline.at(-1)!:r.centreline[0]!)||(!next.length&&r.markings.centre!=='none'))next.push('off the map');
        if(!this.options.careful&&next.length&&this.onlyStub(r,d))next.length=0;
        out.set(k,next);
        for(const n of next){if(!into.has(n))into.set(n,[]);into.get(n)!.push(k)}
      }
      const left=new Map([...out].map(([k,v])=>[k,v.length]));
      const trimmed=new Set([...left].filter(([,n])=>n===0).map(([k])=>k)),queue=[...trimmed];
      while(queue.length)for(const p of into.get(queue.pop()!)??[]){
        if(trimmed.has(p))continue;
        const n=left.get(p)!-1;left.set(p,n);
        if(n===0){trimmed.add(p);queue.push(p)}
      }
      this.keeps=new Set([...out.keys()].filter(k=>!trimmed.has(k)));
    }
    return this.keeps.has(`${road.id}/${dir}`);
  }
  /** Whether a road ends at the edge of the area, where the real one carries on. */
  private get atEdge():(p:Vec2)=>boolean{
    if(!this.edge){
      const points=this.location.roads.flatMap(r=>r.centreline),x=points.map(p=>p.x),z=points.map(p=>p.z);
      const x0=Math.min(...x),x1=Math.max(...x),z0=Math.min(...z),z1=Math.max(...z);
      this.edge=p=>Math.min(p.x-x0,x1-p.x,p.z-z0,z1-p.z)<40;
    }
    return this.edge;
  }
  private edge:((p:Vec2)=>boolean)|null=null;
  /** How many roads ahead a way on is being chosen for. */
  private ahead=0;
  private keeps:Set<string>|null=null;

  /** The end of a road driven one way, as a leg (to ask what way on there is from it). */
  private probe(road:Road,dir:1|-1):Leg{
    const [na,nb]=this.roadNodes.get(road)!;
    // (Its last two points, so that a way back almost the way it came counts as none, as for a car there.)
    const c=road.centreline,a=dir>0?c.at(-2)!:c[1]!,b=dir>0?c.at(-1)!:c[0]!;
    return {points:[a,b],lengths:[0,Math.hypot(b.x-a.x,b.z-a.z)],road,dir,cruise:0,lane:0,endNode:dir>0?nb:na};
  }

  /** The box round a road: least and most x, least and most z. */
  private boxOf(road:Road):[number,number,number,number]{
    let b=this.boxes.get(road);
    if(!b){
      const x=road.centreline.map(q=>q.x),z=road.centreline.map(q=>q.z);
      this.boxes.set(road,b=[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]);
    }
    return b;
  }
  private boxesMeet(a:Road,b:Road):boolean{const p=this.boxOf(a),q=this.boxOf(b);return p[0]<=q[1]&&q[0]<=p[1]&&p[2]<=q[3]&&q[2]<=p[3]}
  /** Whether a point is within `margin` metres of the box round a road: the quick question before how far it is from it. */
  private nearBox(road:Road,p:Vec2,margin:number):boolean{
    const b=this.boxOf(road);
    return p.x>b[0]-margin&&p.x<b[1]+margin&&p.z>b[2]-margin&&p.z<b[3]+margin;
  }
  private readonly boxes=new Map<Road,[number,number,number,number]>();

  /** Whether a road leaves a junction and comes back to it (a way out and the way in beside it, mapped as one round the end
   * of the island between them): driven only to turn off it part-way, never round and back. */
  private comesBack(road:Road):boolean{const n=this.roadNodes.get(road);return !!n&&n[0]===n[1]&&this.nodes[n[0]]!.junction}

  /** Whether a road is so short that both its ends are one node, and that no junction (the map cuts a road twice, a metre or two apart).
   * The roads at either end of it meet there without it. */
  private oneNode(road:Road):boolean{const n=this.roadNodes.get(road);return !!n&&n[0]===n[1]&&!this.nodes[n[0]]!.junction&&roadLength(road)<SAME_NODE*2}

  /** Whether this end of a very short road is its far end from a road it meets by the other (that is near enough to it to look
   * like an end meeting it too). */
  private beyond(road:Road,short:Road,end:Vec2):boolean{
    if(roadLength(short)>12)return false;
    const a=short.centreline[0]!,b=short.centreline.at(-1)!,other=Math.hypot(end.x-a.x,end.z-a.z)<Math.hypot(end.x-b.x,end.z-b.z)?b:a;
    return sampleRoad(road,other.x,other.z).distance<sampleRoad(road,end.x,end.z).distance-.5;
  }

  /** Whether this end of a road is a few metres past where it meets the other, at that one's own end: the map draws it on over
   * the junction. (Taken for a second junction beside the first, cars turned round through the two of them.) */
  private runsPast(road:Road,other:Road,end:Vec2):boolean{
    const d=sampleRoad(road,end.x,end.z).distance;
    return [road.centreline[0]!,road.centreline.at(-1)!].some(e=>Math.hypot(e.x-end.x,e.z-end.z)<STANDING_ROOM&&sampleRoad(other,e.x,e.z).distance<d-1);
  }
  /** Whether one gets round from one road into the next on the road (a roundabout's own way round is made for all). */
  private turns(from:Leg,to:{road:Road;dir:1|-1;at?:number;make:()=>Leg},kind:TrafficCar['kind']):boolean{
    if(!from.road)return true;
    const key=`${from.road.id},${from.dir},${from.endAlong?.toFixed(0)}|${to.road.id},${to.dir},${to.at?.toFixed(0)}|${kind}`;
    let turns=this.gotRound.get(key);
    if(turns===undefined){
      // (Looked at only: what chance has in store for the others stays as it was.)
      const seed=this.seed;
      turns=(this.bend(from,to.make(),{kind})?.off??0)<=(kind==='bus'?BUS_TURN_OFF:TURN_OFF);
      this.seed=seed;this.gotRound.set(key,turns);
    }
    return turns;
  }
  private readonly gotRound=new Map<string,boolean>();

  /** Whether a road has room for a big one: wide enough, and no half of it closed by roadworks. */
  private bigRoom(road:Road):boolean{return bigRoad(road)&&!this.works.some(w=>w.road.id===road.id)}
  /** The ways on for a lorry (an ambulance, a fire engine): on wide roads, round corners its whole length gets round, and with
   * more of the same beyond; not on to the learner's own way just ahead of it. None: it goes no further. */
  private bigWays(leg:Leg,options:ReturnType<Traffic['waysOn']>):ReturnType<Traffic['waysOn']>{
    const able=options.filter(o=>this.bigRoom(o.road)&&!this.privateWay(o.road)&&this.turns(leg,o,'bus')),on=able.filter(o=>this.bigGoesOn(o.road,o.dir)),clear=on.filter(o=>!this.leadsAlong(o.road,o.dir));
    for(const from of [clear,on,able])for(let far=BIG_AHEAD;far>=0;far--){const on=from.filter(o=>this.bigLeads(o.road,o.dir,far));if(on.length)return on}
    return [];
  }
  /** The ways on that this one takes: any, or a big one's own. None: it stops at the end, so it brakes for it as for a dead end. */
  private waysFor(leg:Leg,kind:TrafficCar['kind']):ReturnType<Traffic['waysOn']>{
    const ways=this.waysOn(leg,kind);
    return isBig(kind)?this.bigWays(leg,ways):ways;
  }
  /** Whether a lorry can drive on from a road, driven one way, for good, or off the edge of the area: never to where every way on is too
   * narrow, private, half closed or round too sharp a corner. It stood there at the end of its wide road, in the learner's sight
   * (Bletchley, Sherwood Drive). Worked out once for the area, as keepsGoing is. */
  private bigGoesOn(road:Road,dir:1|-1):boolean{
    if(!this.bigKeeps){
      const key=(r:Road,d:1|-1)=>`${r.id}/${d}`,out=new Map<string,string[]>();
      for(const r of this.location.roads)if(this.bigRoom(r)&&!this.privateWay(r))for(const d of r.oneway?[1] as const:[1,-1] as const){
        const ways=this.waysOn(this.probe(r,d),'lorry');
        out.set(key(r,d),ways.length?ways.filter(o=>this.bigRoom(o.road)&&!this.privateWay(o.road)&&this.bigTurns(r,d,o)).map(o=>key(o.road,o.dir)):this.atEdge(d>0?r.centreline.at(-1)!:r.centreline[0]!)?['off the map']:[]);
      }
      for(let last=-1;last!==out.size;){
        last=out.size;
        for(const [k,ways] of out)if(!ways.some(w=>w==='off the map'||out.has(w)))out.delete(k);
      }
      this.bigKeeps=new Set(out.keys());
    }
    return this.bigKeeps.has(`${road.id}/${dir}`);
  }
  private bigKeeps:Set<string>|null=null;
  /** Whether a lorry driving a road one way finds a way on at its end, and `more` times again after that. */
  private bigLeads(road:Road,dir:1|-1,more:number):boolean{
    if(more<=0)return true;
    const key=`${road.id}/${dir}/${more}`;
    let leads=this.big.get(key);
    if(leads===undefined){
      leads=this.waysOn(this.probe(road,dir),'lorry').some(o=>this.bigRoom(o.road)&&!this.privateWay(o.road)&&this.bigTurns(road,dir,o)&&this.bigLeads(o.road,o.dir,more-1));
      this.big.set(key,leads);
    }
    return leads;
  }
  private readonly big=new Map<string,boolean>();
  /** Whether its whole length gets round from a road, driven to its end, into the next. */
  private bigTurns(road:Road,dir:1|-1,to:ReturnType<Traffic['waysOn']>[number]):boolean{
    const seed=this.seed,leg=this.legOf(road,dir,undefined,'lorry'),turns=this.turns(leg,to,'bus');
    this.seed=seed;
    return turns;
  }
  /** Whether a road driven this way is the learner's own way, not far ahead of it: one there would lead the learner to the next question,
   * and hide it. */
  private leadsAlong(road:Road,dir:1|-1):boolean{
    const way=this.options.learnerWay?.();
    if(!way)return false;
    if(!this.ownWay||Math.abs(way.s-this.ownWay.s)>20)this.ownWay={s:way.s,at:wayFrom(way.path,way.s,KEEP_AHEAD,WAY_STEP)};
    return this.ownWay.at.filter(p=>{
      if(!this.nearBox(road,p,6))return false;
      const q=sampleRoad(road,p.x,p.z);
      return q.distance<roadHalfWidth(road)+.5&&(q.direction.x*p.dx+q.direction.z*p.dz)*dir>.7;
    }).length>1;
  }
  private ownWay:{s:number;at:ReturnType<typeof wayFrom>}|null=null;
  /** Whether a road driven this way is the learner's own way ahead to a question at a parked van, roadworks or the like, with somebody coming. An everyday
   * car there first met that one itself, and the learner stood behind it as the question came: one drive in three. */
  private aheadToMeet(road:Road,dir:1|-1):boolean{
    const way=this.options.learnerWay?.();
    return way?.meets!==undefined&&way.meets>way.s&&this.leadsAlong(road,dir);
  }
  /** Whether a point is on the learner's way, ahead of it by no more than this (metres along it). To call after leadsAlong. */
  private onWayAhead(p:Vec2,within:number):boolean{
    const past=(this.options.learnerWay?.()?.s??0)-(this.ownWay?.s??0);
    return !!this.ownWay?.at.some((q,k)=>{const on=k*WAY_STEP-past;return on>0&&on<within&&Math.hypot(q.x-p.x,q.z-p.z)<ON_WAY});
  }

  /** Whether a road's end beside another road does not meet it: there is something else than road between the two (cars drove
   * over the pavement to it); or it is only where the map divides it, clear of that road's carriageway, and it carries
   * straight on from there as another piece. (The two sides of a dual carriageway: cars turned round over the grass between
   * them.) `dir`: 1 for its start, -1 for its end. */
  private goesBy(road:Road,other:Road,dir:1|-1,end:Vec2):boolean{
    const at=sampleRoad(road,end.x,end.z);
    if(at.distance<roadHalfWidth(road)+.5)return false;
    const to=pointAtAlong(road,at.along),n=Math.ceil(at.distance*2);
    for(let i=1;i<n;i++)if(surfaceAt(this.location,end.x+(to.x-end.x)*i/n,end.z+(to.z-end.z)*i/n)?.kind!=='carriageway')return true;
    const out=(r:Road,start:boolean)=>{const t=pointAtAlong(r,start?0:roadLength(r)).direction;return start?t:{x:-t.x,z:-t.z}},a=out(other,dir>0);
    return this.location.roads.some(r=>r!==road&&r!==other&&r.level===other.level&&r.centreline.length>=2&&([[r.centreline[0]!,true],[r.centreline.at(-1)!,false]] as const).some(([e,start])=>{
      if(Math.hypot(e.x-end.x,e.z-end.z)>1)return false;
      const b=out(r,start);
      return a.x*b.x+a.z*b.z<-.8;
    }));
  }

  /** Whether a road has only just met the road it is about to go on to: whoever wanted that one took it there. */
  private justMet(road:Road,dir:1|-1,to:{road:Road;dir:1|-1;at?:number}):boolean{
    const L=roadLength(road),c=road.centreline,start=dir>0?c[0]!:c.at(-1)!,first=this.roadNodes.get(road)![dir>0?0:1];
    if(L<TURNING_HEAD&&(sampleRoad(to.road,start.x,start.z).distance<1||to.at===undefined&&this.ends[first]!.some(e=>e.road===to.road&&e.dir===to.dir)))return true;
    return to.at!==undefined&&[to.road.centreline[0]!,to.road.centreline.at(-1)!].some(p=>{const at=sampleRoad(road,p.x,p.z);return at.distance<1&&(dir>0?L-at.along:at.along)<TURNING_HEAD});
  }

  /** Whether a road, from where another meets it (`along`), is only the arm of a turning head: a few metres on, and nothing there. */
  private isArm(road:Road,dir:1|-1,along:number,from:Road):boolean{
    if((dir>0?roadLength(road)-along:along)>=TURNING_HEAD)return false;
    const end=dir>0?road.centreline.at(-1)!:road.centreline[0]!,other=(r:Road)=>r!==road&&r!==from&&r.level===road.level;
    return !this.ends[this.roadNodes.get(road)![dir>0?1:0]]!.some(e=>other(e.road))&&!this.location.roads.some(r=>other(r)&&this.nearBox(r,end,7)&&sampleRoad(r,end.x,end.z).distance<=7);
  }

  /** Turns banned here (Location.bannedTurns). */
  private readonly banned:Banned;
  /** Whether turning off a road (driven `dir`, at `along`) into another is banned; if not, what may not follow it. */
  private turnBanned(road:Road,dir:1|-1,along:number,to:{road:Road;dir:1|-1;at?:number},next?:Banned):Banned|true|undefined{
    return this.banned.size?bannedNext([this.banned.get(wayKeyOf(road,dir,along)),next],wayKeyOf(to.road,to.dir,to.at??(to.dir>0?0:roadLength(to.road)))):undefined;
  }

  /** The ways on at the end of a leg (none: a dead end, such as a road leaving the area, or only a U-turn). */
  private waysOn(leg:Leg,kind:TrafficCar['kind'],overClosed=false):Array<{road:Road;dir:1|-1;at?:number;make:()=>Leg}>{
    const bus=isLong(kind);
    if(!leg.road)return [];
    if(leg.exit){const exit=leg.exit,next=this.turnBanned(leg.road,leg.dir,leg.endAlong!,exit,leg.next);return [{road:exit.road,dir:exit.dir,make:()=>after(this.legOf(exit.road,exit.dir,undefined,kind),next)}]}
    // (Bollards, or only a path on: over the kerb there, cars came out on to the road beyond. Farnborough 2, Farnborough Road.)
    if(!overClosed&&this.shut(leg.road,leg.dir))return [];
    const end=leg.points.at(-1)!;
    let options:Array<{road:Road;dir:1|-1;at?:number;make:()=>Leg}>=[];
    // (A road with both its ends here only where it leads on to one it meets by its side. Cars that took one by lot stood on it as at a
    // dead end, one after another, in front of the learner: Tolworth 3, Ewell Road; Isle of Skye Broadford 1, the A87.)
    const nowhere=(e:{road:Road;dir:1|-1})=>this.oneNode(e.road)&&!this.waysOn(this.probe(e.road,e.dir),kind,overClosed).length;
    if(leg.endNode>=0&&!this.oneNode(leg.road))for(const e of this.ends[leg.endNode]!)if(e.road!==leg.road&&!nowhere(e)&&!(this.comesBack(e.road)&&!this.sideRoads.get(e.road)?.length))options.push({road:e.road,dir:e.dir,make:()=>this.legOf(e.road,e.dir,undefined,kind)});
    // The end of a side road at a T-junction: on to the road it meets, either way (unless one way).
    // (Not a road of the junction it ends at, which is a way on by its end: the leg stops at the junction's edge, and the
    // roads beside it there are near enough to look like ones it meets. Cars turned on the spot on to those.)
    const junction=leg.endNode>=0&&this.nodes[leg.endNode]!.junction?leg.endNode:-1;
    for(const road of this.location.roads){
      if(road===leg.road||(leg.road&&road.level!==leg.road.level)||!this.nearBox(road,end,7))continue;
      if(junction>=0&&this.roadNodes.get(road)?.includes(junction))continue;
      const at=sampleRoad(road,end.x,end.z);
      if(at.distance>7||at.along<3||at.along>roadLength(road)-3||leg.road&&(this.beyond(road,leg.road,end)||this.runsPast(road,leg.road,end)||this.goesBy(road,leg.road,leg.dir>0?-1:1,end)))continue;
      // (Not into the arm of a turning head.)
      for(const dir of this.waysAlong(road))if(!this.isArm(road,dir,at.along,leg.road))options.push({road,dir,at:at.along,make:()=>this.legOf(road,dir,at.along,kind)});
    }
    // Nor back on to a road it met just before (the arm of a turning head, or a loop at the end of a close, too short to come round in).
    options=options.filter(o=>!this.justMet(leg.road!,leg.dir,o));
    // A road that leaves this one just before its end (the lane of a split for one way out): a way on, joined a little way along it. By
    // neither its end nor its side, traffic stood parked there as at a dead end, in front of the learner.
    // (Nor one that is all turning head: back by where it came in.)
    if(!options.length&&!this.options.careful&&roadLength(leg.road)>=2*TURNING_HEAD)for(const road of this.location.roads){
      if(road===leg.road||road.level!==leg.road.level||!this.nearBox(road,end,NEAR_END))continue;
      for(const dir of this.waysAlong(road)){
        const from=dir>0?road.centreline[0]!:road.centreline.at(-1)!,L=roadLength(road);
        if(Math.hypot(from.x-end.x,from.z-end.z)>NEAR_END||L<NEAR_END*2)continue;
        const at=dir>0?NEAR_END:L-NEAR_END;
        options.push({road,dir,at,make:()=>this.legOf(road,dir,at,kind)});
      }
    }
    // Nor off a roundabout, round the nose of the island between its way out and its way in, and back on.
    if(this.waysAlong(leg.road).length===1){
      const off=this.roadNodes.get(leg.road)![leg.dir>0?0:1];
      if(this.nodes[off]?.junction)options=options.filter(o=>!(this.waysAlong(o.road).length===1&&this.roadNodes.get(o.road)![o.dir>0?1:0]===off&&roadLength(o.road)<SHORT_WAY_OUT));
    }
    // Nor by a turn the map says is banned, where there is any other way on.
    if(this.banned.size&&!overClosed){
      const at=leg.dir>0?roadLength(leg.road):0,rule=new Map(options.map(o=>[o,this.turnBanned(leg.road!,leg.dir,at,o,leg.next)])),may=options.filter(o=>rule.get(o)!==true);
      if(may.length)options=may.map(o=>{const next=rule.get(o);return next instanceof Map?{...o,make:()=>after(o.make(),next)}:o});
    }
    // Never into a private way (a test centre's way in, built only for the drive that starts there).
    // (The road a drive starts on is a way on where it is the only one: a main road, as often as not. Cars stood at it as at a
    // dead end, in front of the learner, one after another: Castle Douglas 1, Carlingwark Street.)
    const open=options.filter(o=>!this.privateWay(o.road)||overClosed&&this.cutOff.has(o.road));
    options=open.length?open:options.filter(o=>this.options.offLimits?.has(o.road.id));
    // Nor along a road one lane wide for both ways, where there is another way on (two meeting there are stuck).
    if(options.some(o=>!singleTrack(o.road)))options=options.filter(o=>!singleTrack(o.road));
    // Buses keep to the through roads where they can.
    if(bus&&options.some(o=>busRoad(o.road)))options=options.filter(o=>busRoad(o.road));
    // Never back the way it came (a U-turn): the other carriageway of a split road, or a road leaving almost straight
    // back. Where that is the only way on, it is a dead end.
    const prev=leg.points.at(-2);
    if(prev){
      const ax=end.x-prev.x,az=end.z-prev.z,al=Math.hypot(ax,az)||1;
      options=options.filter(o=>{
        const along=o.at??(o.dir>0?0:roadLength(o.road));
        const d=pointAtAlong(o.road,along).direction;
        const cos=(ax*d.x+az*d.z)*o.dir/al;
        // (The other carriageway of the same road, turned back on more sharply than a right angle and a third, is
        // still back the way it came.)
        return cos>-UTURN_COS&&!(cos<-.5&&!!o.road.name&&o.road.name===leg.road!.name&&o.road!==leg.road);
      });
      // (Nor round the nose of the island where a road's two halves meet, whatever each is called, with another way on there: off the A217 back
      // into Reigate Avenue, over 3 m to the side at once. Morden 1.)
      const from=leg.road,back=(o:{road:Road;dir:1|-1;at?:number})=>{
        if(!from.oneway||!o.road.oneway||o.at!==undefined||this.nodes[leg.endNode]?.junction)return false;
        const d=pointAtAlong(o.road,0).direction;
        return (ax*d.x+az*d.z)/al<-.5;
      };
      if(options.some(o=>!o.road.oneway))options=options.filter(o=>!back(o));
      // (Nor right round within a junction the map has in short pieces, one of a few metres on to the next, with a way on that goes on: a bus came round
      // on the spot, 1.8 m to the side at once. Chelmsford 2, Rectory Lane.)
      if(from.oneway&&roadLength(from)<SHORT_PIECE){
        const on=(o:{road:Road;dir:1|-1;at?:number})=>{const d=pointAtAlong(o.road,o.at??(o.dir>0?0:roadLength(o.road))).direction;return (ax*d.x+az*d.z)*o.dir/al};
        if(options.some(o=>on(o)>.3))options=options.filter(o=>!(o.road.oneway&&o.at===undefined&&roadLength(o.road)<SHORT_PIECE&&on(o)<-.35));
      }
    }
    return options.map(({road,dir,at,make})=>({road,dir,...(at===undefined?{}:{at}),make}));
  }

  private at(leg:Leg,s:number):{x:number;z:number;dir:Vec2}{
    const L=leg.lengths;
    let i=1;while(i<L.length-1&&L[i]!<s)i++;
    const a=leg.points[i-1]!,b=leg.points[i]!,seg=(L[i]!-L[i-1]!)||1,t=Math.min(1,Math.max(0,(s-L[i-1]!)/seg));
    // (Round a corner in the road a little at a time, not all at once at the corner: the car, beside the road's middle,
    // would jump sideways.)
    const ways=leg.ways??=waysAlong(leg.points),c=ways[i-1]!,e=ways[i]!,x=c.x+(e.x-c.x)*t,z=c.z+(e.z-c.z)*t,l=Math.hypot(x,z)||1;
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dir:{x:x/l,z:z/l}};
  }

  /** Whether it goes through the narrow place it is at, or waits short of it. `stopAt`: where it has to stop in any case. */
  private narrowTurn(d:Driver,pos:Vec2,fwd:Vec2,stopAt:()=>number):Turn{
    // (A cyclist takes less room: passed, and passing, as before. And on a free drive nobody takes turns: the learner drives
    // for themselves, and the rules for meeting them hold. But at roadworks everyone takes turns.)
    const worksOnly=d.car.kind==='cycle'||!this.options.learnerWay;
    if(worksOnly&&!this.works.length)return FREE;
    const ways:Stretch[]=[],left=d.leg.lengths.at(-1)!-d.s;
    const add=(leg:Leg|null|undefined,off:number,mouth?:number)=>{
      if(!leg?.road)return;
      const at=leg.endAlong!-leg.dir*(leg===d.leg?left:leg.lengths.at(-1)!);
      ways.push({road:leg.road,dir:leg.dir,at,end:leg.endAlong!,off,...(mouth===undefined?{}:{mouth})});
    };
    if(d.leg.road){
      add(d.leg,0);
      if(left<45&&d.upcoming?.road){
        const a=d.leg.points.at(-1)!,b=d.upcoming.points[0]!,on=this.runsOn(d.leg,d.upcoming),m=d.leg.exit?undefined:this.mouths.get(`${d.leg.road.id}|${d.leg.dir>0?1:0}`);
        add(d.upcoming,left+Math.hypot(b.x-a.x,b.z-a.z),on?undefined:left-(m?Math.abs(d.leg.endAlong!-m.lineAlong):1.5));
      }
    }else add(d.next,left,-1);
    return this.narrow.turn({id:d.car.id,halfLength:d.car.halfLength,speed:d.car.speed,crossing:!d.leg.road,worksOnly,ways,stopAt,queue:()=>{
      let back=Infinity,count=0;
      const same:Array<{along:number;back:number;speed:number}>=[];
      for(const o of this.drivers){
        if(o===d||!o.car.visible||o.car.kind==='cycle')continue;
        const dx=o.car.pose.position.x-pos.x,dz=o.car.pose.position.z-pos.z,along=dx*fwd.x+dz*fwd.z;
        if(along<=0||along>90||Math.abs(dx*fwd.z-dz*fwd.x)>3.5||Math.sin(o.car.pose.heading)*fwd.x-Math.cos(o.car.pose.heading)*fwd.z<.5)continue;
        same.push({along,back:along-o.car.halfLength,speed:o.car.speed});
        if(o.car.speed<1)back=Math.min(back,along-o.car.halfLength);
      }
      // (The learner going the same way, standing, or about to for one coming through a narrow place: a queue forms there.)
      const l=this.options.learner(),lx=l.pose.position.x-pos.x,lz=l.pose.position.z-pos.z,along=lx*fwd.x+lz*fwd.z;
      if(along>0&&along<90&&Math.abs(lx*fwd.z-lz*fwd.x)<3.5&&Math.cos(l.pose.heading-d.car.pose.heading)>.5&&(Math.abs(l.speed)<1||this.narrow.learnerStop()))back=Math.min(back,along-2.15);
      for(const o of same)if(o.speed>=1&&o.back<back)count++;
      return {back,count};
    }});
  }

  /** Buses first, then cyclists, then cars (now and then a motorbike among them). */
  private kindOf(i:number):TrafficCar['kind']{
    const buses=this.options.buses??0,cycles=this.options.cycles??0;
    return i<buses?'bus':i<buses+cycles?'cycle':this.options.motorbikes!==false&&(i-buses-cycles)%MOTORBIKE_EVERY===MOTORBIKE_AT?'motorbike':this.workOf(i)&&!this.options.asCars?WORK[this.workOf(i)!].kind:'car';
  }
  /** Which van, lorry or emergency vehicle the `i`th is, if any. */
  private workOf(i:number):WorkId|undefined{
    const first=(this.options.buses??0)+(this.options.cycles??0);
    const {work}=this.options;
    if(work===undefined||i<first)return undefined;
    const id=(this.mix??=typeof work==='string'?workMix(work,this.options.count-first):work)[i-first];
    return this.options.asCars?carSized(id,this.options.police):id;
  }
  private mix:readonly (WorkId|undefined)[]|null=null;

  private newCar(i:number):TrafficCar{
    const kind=this.kindOf(i),as=kind==='motorbike'?undefined:this.workOf(i),size=as&&kind!=='car'?{halfLength:WORK[as].halfLength,halfWidth:WORK[as].halfWidth}:sizeOf(kind);
    return {id:`traffic-${i}`,kind,pose:{position:{x:0,y:0,z:0},heading:0},speed:0,
      colour:kind==='bus'?'#c8102e':kind==='cycle'?JERSEYS[i%JERSEYS.length]!:COLOURS[i%COLOURS.length]!,model:i,visible:false,...size,...(as?{as,look:WORK[as].kind==='van'?vanLook(i):i}:{})};
  }

  /** The road the learner is on now (twice a second). */
  private updateLearnerOn(learner:{pose:Pose},dt:number){
    this.learnerOnAge+=dt;
    if(this.learnerOnAge<.5)return;
    this.learnerOnAge=0;
    this.repaint(learner);
    const lp=learner.pose.position,fx=Math.sin(learner.pose.heading),fz=-Math.cos(learner.pose.heading);
    let best:{road:Road;dir:1|-1;distance:number}|null=null;
    for(const road of this.location.roads){
      const s=sampleRoad(road,lp.x,lp.z);
      if(s.distance>roadHalfWidth(road)+2||(best&&s.distance>=best.distance))continue;
      best={road,dir:s.direction.x*fx+s.direction.z*fz>=0?1:-1,distance:s.distance};
    }
    this.learnerOn=best?{road:best.road,dir:best.dir}:null;
  }

  /**
   * Brings a road user in on a road near where roads meet, 60–260 m from the learner and out of its sight, clear of
   * other traffic; seldom heading down the learner's road towards it.
   */
  /** A service road built only because a drive starts on it (not a mini-roundabout's arm), or a road kept to the learner
   * (offLimits), or a street with no way out: traffic keeps off it. */
  private privateWay(r:Road):boolean{
    if(this.options.offLimits?.has(r.id)||this.passing.has(r.id)||this.cutOff.has(r))return true;
    if(!r.id.startsWith('service-'))return false;
    const ends=[r.centreline[0]!,r.centreline.at(-1)!];
    return !this.minis.some(m=>ends.some(e=>joinsJunction(m,e,3)));
  }

  /** Everyday cars the learner cannot see take a colour that no decision in hand names a car by. */
  private repaint(learner:{pose:Pose}):void{
    // (Just put somewhere, nobody has been looked at yet.)
    const cut=!!this.options.alike&&this.time<this.cutUntil,alike=this.options.alike?.()??[],named=[...this.options.named?.()??[],...alike.flatMap(l=>l.kind==='car'&&l.colour?[l.colour]:[])];
    if(alike.some(l=>l.kind!=='car'))for(const d of this.drivers)if(d.car.kind!=='car'&&d.car.visible&&this.takenFor(d.car)&&(cut||!this.seen(d.car.pose.position,learner)&&!this.inView(d.car.pose.position,learner))){d.car.visible=false;d.rail=undefined}
    if(!named.length)return;
    for(const [i,{car}] of this.drivers.entries()){
      if(car.kind!=='car'&&car.kind!=='van'||car.as==='police-car'||car.visible&&!cut&&this.seen(car.pose.position,learner))continue;
      if(car.as){if(VAN_LOOKS[car.look!]!.says.some(n=>named.includes(n)))car.look=vanLook(i,named)}
      // (A van's colour is its look; its other one, worn by nobody, is kept out of it all the same: whoever asks for it was told of a green car. Paisley 1.)
      if(!TAKEN_FOR[car.colour as typeof COLOURS[number]]?.some(n=>named.includes(n)))continue;
      const free=COLOURS.filter(c=>!TAKEN_FOR[c].some(n=>named.includes(n)));
      if(free.length)car.colour=free[i%free.length]!;
    }
  }

  /** When traffic was last looked for to be in the picture (seconds), and until when it may come in where the learner will look: the
   * drive has only just been put there. */
  private castAt=-Infinity;private cutUntil=0;
  /** The places where a car would be seen at a question and in nobody's way: worked out once for each. */
  private readonly castPlaces=new Map<string,CastPlace[]>();
  private seenAt(p:Vec2&{dir?:Vec2},m:Moment,dir=p.dir):boolean{
    const dx=p.x-m.car.x,dz=p.z-m.car.z,r=Math.hypot(dx,dz),fx=Math.sin(m.car.heading),fz=-Math.cos(m.car.heading);
    if(this.options.pictured)return r>7&&r<CAST_FAR&&this.options.pictured(m,p,dir?headingFromDirection(dir):m.car.heading)>0;
    if(r<CAST_NEAR||r>CAST_FAR||(dx*fx+dz*fz)/r<Math.cos(CAST_ASIDE*Math.PI/180))return false;
    if(!m.about)return true;
    // (Between the camera and whoever is asked about: from behind the car to just short of them.)
    const cx=m.car.x-fx*CAST_CAMERA,cz=m.car.z-fz*CAST_CAMERA,ax=m.about.x-cx,az=m.about.z-cz,l=Math.hypot(ax,az)||1,on=((p.x-cx)*ax+(p.z-cz)*az)/l,off=Math.abs((p.x-cx)*az-(p.z-cz)*ax)/l;
    return on>l+6||off>CAST_ACROSS;
  }
  /** How high one there is in the picture (a share of it; worked out from how far off it is where the picture is not known). */
  private highAt(p:Vec2,m:Moment,dir?:Vec2):number{return this.options.pictured?this.options.pictured(m,p,dir?headingFromDirection(dir):m.car.heading):1.4/Math.hypot(p.x-m.car.x,p.z-m.car.z)}
  /** Brings in traffic that is to be seen at the next questions, from those with no place on the road: driving by, near nobody's way. */
  private cast(learner:{pose:Pose;speed:number}):void{
    const cut=this.time<this.cutUntil;
    if(!this.options.moments||!cut&&this.time-this.castAt<CAST_EVERY)return;
    this.castAt=this.time;
    for(const m of this.options.moments()){
      if(m.in>CAST_FROM||m.in<CAST_LEAST&&!cut||!this.ways.length)continue;
      if(m.through)this.castQueues(m,learner,cut);
      let have=this.drivers.filter(d=>d.car.visible&&d.cast===m.key).length;
      have+=this.castWaiting(m,learner,cut,CAST_WAIT-this.drivers.filter(d=>d.car.visible&&d.cast===`${m.key} waits`).length);
      const all=this.placesAt(m),beside=all.filter(q=>q.high>=CAST_BESIDE),near=all.filter(q=>q.high>=CAST_HIGH),small=all.filter(q=>q.high<CAST_HIGH);
      let few=this.drivers.filter(d=>d.car.visible&&d.cast===m.key&&d.castFar).length;
      for(let k=0;k<(cut?CAST_TRIES*4:CAST_TRIES)&&have<CAST;k++){
        // (Those near enough to be more than a speck first.)
        const places=beside.length&&k%4<2?beside:near.length&&(k%4<3||few>=CAST_SMALL)?near:few<CAST_SMALL?small:[];if(!places.length)break;
        const idle=this.drivers.flatMap((d,i)=>d.car.visible||d.car.as||this.takenFor(d.car)?[]:[i]);if(!idle.length)return;
        const to=places[Math.floor(this.rand()*places.length)]!,may=idle.filter(i=>this.roadsFor(this.drivers[i]!.car.kind,[to.road]).includes(to.road)&&(this.drivers[i]!.car.kind!=='bus'||busRoad(to.road)));
        if(!may.length)continue;
        const pick=may[Math.floor(this.rand()*may.length)]!,rail=to.line||this.drivers.some(d=>d.car.visible&&d.rail?.key===m.key&&Math.hypot(d.rail.at.x-this.lineOf(to).x,d.rail.at.z-this.lineOf(to).z)<RAIL_APART)?null:this.railTo(this.drivers[pick]!,to,m,learner,cut);
        if(rail){
          const car=this.drivers[pick]!.car,first=rail.points[0]!;
          car.visible=true;car.parked=false;car.speed=rail.v;
          const driver:Driver={car,leg:first.leg,s:first.s,lat:0,next:null,dwell:0,served:new Set(),waited:0,goes:'never',goesAge:0,cast:m.key,castUntil:this.time+m.in+12,rail,railAt:0,castFar:to.high<CAST_HIGH};
          this.setOnRail(driver);this.drivers[pick]=driver;have++;if(to.high<CAST_HIGH)few++;continue;
        }
        const i=pick,at=this.castFrom(this.drivers[i]!,i,to,m,learner,cut);
        if(!at)continue;
        const d=this.drivers[i]!,car=d.car;
        car.visible=true;car.parked=false;car.speed=at.leg.cruise*.8;
        const driver:Driver={car,leg:at.leg,s:at.s,lat:at.leg.lane,next:null,dwell:0,served:new Set(),waited:0,upcoming:at.on,...(to.line?{}:{goes:'never' as const,goesAge:0}),cast:m.key,castUntil:this.time+m.in+8,castLeft:at.far,castIn:m.in,castFar:to.high<CAST_HIGH};
        this.place(driver);this.drivers[i]=driver;have++;if(to.high<CAST_HIGH)few++;
      }
    }
  }
  /** One brought in for a question goes again once that is over and nobody can see it: it would only make the next queue longer (Cambridge Brookmount
   * Court 1, Milton Road: 49 s in traffic). */
  private castAway(learner:{pose:Pose}):void{
    for(const d of this.drivers)if(d.cast&&!d.rail&&this.time>(d.castUntil??0)){
      const p=d.car.pose.position;
      if(d.car.visible&&!this.seen(p,learner)&&!this.inView(p,learner)&&!this.options.moments?.().some(m=>d.cast!.startsWith(m.key))){d.car.visible=false;d.cast=undefined}
    }
  }
  /** Whether one could be taken for somebody of the scenario in hand or the next. */
  private takenFor(car:TrafficCar):boolean{
    return !!this.options.alike?.().some(l=>l.kind===car.kind&&(car.kind!=='car'||!l.colour||!!TAKEN_FOR[car.colour as typeof COLOURS[number]]?.includes(l.colour)));
  }
  /** The lines at red now: the road and which way it is driven to each. */
  private redLines():Array<{road:Road;dir:1|-1;point:Vec2}>{
    return this.lights.flatMap(st=>{const road=this.location.roads.find(r=>this.nearBox(r,st.lane,4)&&sampleRoad(r,st.lane.x,st.lane.z).distance<roadHalfWidth(r)&&Math.abs(Math.sin(st.heading)*sampleRoad(r,st.lane.x,st.lane.z).direction.x-Math.cos(st.heading)*sampleRoad(r,st.lane.x,st.lane.z).direction.z)>.8);if(!road||st.state==='green')return [];const q=sampleRoad(road,st.lane.x,st.lane.z).direction;return [{road,dir:(Math.sin(st.heading)*q.x-Math.cos(st.heading)*q.z>0?1:-1) as 1|-1,point:st.lane}]});
  }
  /** Where the learner's own lights are not at red: a short queue at each line at red in the picture, nose to tail behind whoever is first there. They stand still,
   * on roads of their own, and contradict nobody's "nothing is coming". */
  private castQueues(m:Moment,learner:{pose:Pose},cut:boolean):void{
    for(const {road,dir,point} of this.redLines()){
      if(this.privateWay(road)||Math.hypot(point.x-m.car.x,point.z-m.car.z)>CAST_FAR)continue;
      const leg=this.legOf(road,dir,undefined,'car'),length=leg.lengths.at(-1)!,from=Math.max(0,length-60);
      if(leg.exit||length<14)continue;
      const line=this.toOwnLine(leg,from,{halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH});if(line?.why!=='lights')continue;
      const there=this.drivers.filter(d=>d.car.visible&&d.leg.road===road&&d.leg.dir===dir&&Math.abs(d.s-from-line.at)<QUEUE_LONG);
      // (Somebody still on the move there: it is looked at again once they stand.)
      if(there.length>=QUEUE||there.some(d=>d.car.speed>.5))continue;
      let back=Math.min(from+line.at-.6,...there.map(d=>d.s-d.car.halfLength-QUEUE_GAP));
      for(let n=there.length;n<QUEUE;n++){
        const i=this.drivers.findIndex(d=>!d.car.visible&&d.car.kind==='car'&&!d.car.as&&!this.takenFor(d.car));if(i<0)return;
        const {car}=this.drivers[i]!,s=back-car.halfLength;if(s<3)break;
        const p=this.at(leg,s),lat=laneAt(leg,s),q={x:p.x+p.dir.z*lat,z:p.z-p.dir.x*lat};
        if(!this.seenAt({...q,dir:p.dir},m)||!this.offWays(q)||!cut&&this.inView(q,learner)&&!this.options.hidden?.(q))break;
        if([...this.drivers.filter(o=>o.car.visible).map(o=>o.car.pose),...this.others.map(o=>o.pose)].some(o=>Math.hypot(o.position.x-q.x,o.position.z-q.z)<4.5)||nearWorks(this.works,p))break;
        car.visible=true;car.parked=false;car.speed=0;
        const driver:Driver={car,leg,s,lat:leg.lane,next:null,dwell:0,served:new Set(),waited:0,cast:`${m.key} queue`,castUntil:this.time+20};
        this.place(driver);this.drivers[i]=driver;back=s-car.halfLength-QUEUE_GAP;
      }
    }
  }
  /** Brings in some that wait at a line of their own at the question's place, on other ways in, while the learner cannot see there yet. */
  private castWaiting(m:Moment,learner:{pose:Pose},cut:boolean,want:number):number{
    let made=0;if(want<=0)return 0;
    const lines=[...[...this.mouths].map(([id,q])=>{const [road,end]=id.split('|');return {road:this.location.roads.find(r=>r.id===road),dir:(end==='1'?1:-1) as 1|-1,point:q.point}}),
      ...this.redLines()]
      .filter(l=>l.road&&!this.privateWay(l.road)&&Math.hypot(l.point.x-m.car.x,l.point.z-m.car.z)<CAST_FAR);
    for(let k=0;k<6&&made<want&&lines.length;k++){
      const l=lines[Math.floor(this.rand()*lines.length)]!,i=this.drivers.findIndex(d=>!d.car.visible&&d.car.kind==='car'&&!d.car.as&&!this.takenFor(d.car));if(i<0)return made;
      const d=this.drivers[i]!,car=d.car,leg=this.legOf(l.road!,l.dir,undefined,car.kind),length=leg.lengths.at(-1)!;
      if(leg.exit||length<14)continue;
      const line=this.toOwnLine(leg,Math.max(0,length-60),car);if(!line)continue;
      const s=Math.max(0,length-60)+line.at-car.halfLength-.6;if(s<3)continue;
      const p=this.at(leg,s),lat=laneAt(leg,s),q={x:p.x+p.dir.z*lat,z:p.z-p.dir.x*lat};
      if(!this.seenAt(q,m)||!this.offWays(q)||!cut&&this.inView(q,learner)&&!this.options.hidden?.(q))continue;
      if(this.drivers.some(o=>o!==d&&o.car.visible&&Math.hypot(o.car.pose.position.x-q.x,o.car.pose.position.z-q.z)<8)||this.others.some(o=>Math.hypot(o.pose.position.x-q.x,o.pose.position.z-q.z)<8)||nearWorks(this.works,p))continue;
      car.visible=true;car.parked=false;car.speed=0;
      const driver:Driver={car,leg,s,lat:leg.lane,next:null,dwell:0,served:new Set(),waited:0,cast:`${m.key} waits`,castUntil:this.time+20};
      this.place(driver);this.drivers[i]=driver;made++;
    }
    return made;
  }
  /** Whether one brought in for a question has room at its start: clear of traffic, the scenario's own and roadworks, no parked car on its side to
   * be passed at once, and lights not at green no nearer ahead than it can stop for. */
  private roomAt(d:Driver,leg:Leg,s:number,p:Vec2&{dir:Vec2}):boolean{
    const far=(q:Vec2)=>Math.hypot(q.x-p.x,q.z-p.z),lane=laneAt(leg,s),x=p.x+p.dir.z*lane,z=p.z-p.dir.x*lane;
    if(this.drivers.some(o=>o!==d&&o.car.visible&&far(o.car.pose.position)<(o.leg.road===leg.road?o.leg.dir===leg.dir?22:35:14)))return false;
    if(this.others.some(o=>far(o.pose.position)<30||(o.ahead?.()??[]).some(q=>far(q.position)<12))||nearWorks(this.works,p))return false;
    if(this.options.parked.some(q=>{const dx=q.x-x,dz=q.z-z;return Math.abs(dx*p.dir.z-dz*p.dir.x)<(q.halfWidth??.9)+1.1&&dx*p.dir.x+dz*p.dir.z>-5&&dx*p.dir.x+dz*p.dir.z<7}))return false;
    return !this.lights.some(st=>{const dx=st.lane.x-p.x,dz=st.lane.z-p.z,on=dx*p.dir.x+dz*p.dir.z;return st.state!=='green'&&on>-3&&on<30&&Math.abs(dx*p.dir.z-dz*p.dir.x)<6});
  }
  private placesAt(m:Moment):CastPlace[]{
    let list=this.castPlaces.get(m.key);
    if(list)return list;
    list=[];
    for(const road of this.location.roads){
      const len=roadLength(road);
      if(len<12||this.privateWay(road)||!this.nearBox(road,m.car,CAST_FAR))continue;
      for(const dir of road.oneway?[1] as const:[1,-1] as const)for(let along=4;along<len-3;along+=3){
        const p=pointAtAlong(road,along),lat=laneOf(road),q={x:p.x+p.direction.z*dir*lat,z:p.z-p.direction.x*dir*lat};
        if(this.seenAt(q,m,{x:p.direction.x*dir,z:p.direction.z*dir})&&Math.hypot(q.x-m.car.x,q.z-m.car.z)<CAST_TO&&this.offWays(q))list.push({road,dir,along,high:this.highAt(q,m,{x:p.direction.x*dir,z:p.direction.z*dir})});
      }
      // (And up to a line of its own there, where its way on would meet somebody's: it is come to a stand at it by then.)
      for(const dir of road.oneway?[1] as const:[1,-1] as const){
        const mouth=this.mouths.get(`${road.id}|${dir>0?1:0}`),ends=[...(mouth?[mouth.lineAlong]:[]),...this.lights.flatMap(st=>{const q=sampleRoad(road,st.lane.x,st.lane.z);return q.distance<roadHalfWidth(road)&&(Math.sin(st.heading)*q.direction.x-Math.cos(st.heading)*q.direction.z)*dir>.8?[q.along]:[]})];
        for(const line of ends){
          const along=line-dir*3;if(along<8||along>len-1)continue;
          const p=pointAtAlong(road,along),lat=laneOf(road),q={x:p.x+p.direction.z*dir*lat,z:p.z-p.direction.x*dir*lat};
          if(this.seenAt(q,m)&&this.offWays(q)){const to={road,dir,along,line:true as const,high:this.highAt(q,m)};list.push(to,to)}
        }
      }
    }
    if(this.castPlaces.size>40)this.castPlaces.clear();
    this.castPlaces.set(m.key,list);
    return list;
  }
  private lineOf(to:CastPlace):Vec2{const p=pointAtAlong(to.road,to.along),lat=laneOf(to.road)*to.dir;return {x:p.x+p.direction.z*lat,z:p.z-p.direction.x*lat}}
  private offWays(p:Vec2):boolean{return !this.ways.some(w=>Math.hypot(w.x-p.x,w.z-p.z)<CAST_CLEAR)}
  /** Whether the learner may see a place, from the seat or from behind the car: the picture is 95 degrees wide. */
  private inView(p:Vec2,learner:{pose:Pose}):boolean{
    const lp=learner.pose.position,dx=p.x-lp.x,dz=p.z-lp.z,d=Math.hypot(dx,dz);
    return d<45||d<125&&(dx*Math.sin(learner.pose.heading)-dz*Math.cos(learner.pose.heading))/d>Math.cos(58*Math.PI/180);
  }
  /** A fixed way to a place at a question: back from it as far as it drives until then, out of sight there, and on past it. */
  private railTo(d:Driver,to:CastPlace,m:Moment,learner:{pose:Pose},cut:boolean):Rail|null{
    const kind=d.car.kind,half=d.car.halfLength;
    let leg=this.legOf(to.road,to.dir,undefined,kind);
    const chain=[leg],v=leg.cruise*[.95,.8,.6][Math.floor(this.rand()*3)]!,there=leg.lengths.at(-1)!-leg.dir*((leg.endAlong??0)-to.along);
    if(there>leg.lengths.at(-1)!-1)return null;
    let s=there-v*m.in;
    for(let k=0,road=to.road,dir=to.dir;s<4&&k<CAST_BACK;k++){
      const node=this.roadNodes.get(road)![dir>0?0:1],from=this.comes[node]!.filter(e=>e.road!==road&&!this.privateWay(e.road)),e=from[Math.floor(this.rand()*from.length)];
      if(!e)return null;
      const before=this.legOf(e.road,e.dir,undefined,kind);
      if(before.exit||!this.waysOn(before,kind).some(o=>o.road===road&&o.dir===dir))return null;
      leg.cameBy=before.road!;s+=before.lengths.at(-1)!+this.connector(before,leg).lengths.at(-1)!;chain.unshift(before);leg=before;({road,dir}=e);
    }
    if(s<4||s>leg.lengths.at(-1)!-1)return null;
    // On past it, for as far as it is seen.
    for(let far=chain.at(-1)!.lengths.at(-1)!-there;far<RAIL_ON&&chain.length<14;){
      const last=chain.at(-1)!,on=this.choose(last,kind,learner);
      if(!on)break;
      chain.push(on);far+=on.lengths.at(-1)!;
    }
    const points:Rail['points']=[];let goal=-1,x=-s,over=0;
    for(const [k,l] of chain.entries())for(const g of k?[this.connector(chain[k-1]!,l),l]:[l]){
      const long=g.lengths.at(-1)!;
      for(let q=g===leg?s:over;q<=long;q+=1){
        const p=this.at(g,q),lat=g.ring||g.inLane?0:laneAt(g,q);
        if(l.road===to.road&&g===l&&goal<0&&q>=there)goal=points.length;
        points.push({x:p.x+p.dir.z*lat,z:p.z-p.dir.x*lat,dir:p.dir,leg:g.road?g:l,s:g.road?q:0});over=q+1-long;
      }
      x+=long;
      if(goal>=0&&points.length>goal+RAIL_ON)break;
    }
    if(goal<0||points.length<goal+25)return null;
    points.length=Math.min(points.length,goal+RAIL_ON);
    this.roundParked(points,half,d.car.halfWidth);
    const first=points[0]!,off=Math.hypot(first.x-learner.pose.position.x,first.z-learner.pose.position.z);
    if(off>CAST_RANGE||!cut&&(off<45||this.inView(first,learner)&&!this.options.hidden?.(first)))return null;
    if(this.drivers.some(o=>o!==d&&o.car.visible&&Math.hypot(o.car.pose.position.x-first.x,o.car.pose.position.z-first.z)<14)||this.others.some(o=>Math.hypot(o.pose.position.x-first.x,o.pose.position.z-first.z)<14))return null;
    const aim=points[goal]!;
    if(!this.seenAt(aim,m)||!this.railClear(points,goal,v,m,d.car,half))return null;
    return {points,goal,v,key:m.key,at:points[goal]!};
  }
  /** Moves a fixed way out round the cars parked on its own side, and back in. */
  private roundParked(points:Rail['points'],half:number,wide:number):void{
    const out=points.map(()=>0);
    for(const q of this.options.parked)for(const [i,p] of points.entries()){
      const dx=q.x-p.x,dz=q.z-p.z;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;
      const left=dx*p.dir.z-dz*p.dir.x,need=(q.halfWidth??HALF_WIDTH)+wide+RAIL_ROOM-left;
      if(left>0&&need>0&&Math.abs(dx*p.dir.x+dz*p.dir.z)<(q.halfLength??HALF_LENGTH)+half+.5)out[i]=Math.max(out[i]!,need);
    }
    // (Out and in over this many metres for each metre aside.)
    for(let i=1;i<out.length;i++)out[i]=Math.max(out[i]!,out[i-1]!-1/RAIL_EASE);
    for(let i=out.length-2;i>=0;i--)out[i]=Math.max(out[i]!,out[i+1]!-1/RAIL_EASE);
    for(const [i,p] of points.entries())if(out[i])points[i]={...p,x:p.x-p.dir.z*out[i]!,z:p.z+p.dir.x*out[i]!};
  }
  /** Whether nobody's way is met on it, no parked car touched, and no line or lights passed where the learner looks. */
  private railClear(points:Rail['points'],goal:number,v:number,m:{in:number;car:{x:number;z:number;heading:number}},car:TrafficCar,half:number):boolean{
    const seen=(p:Vec2)=>{const dx=p.x-m.car.x,dz=p.z-m.car.z,l=Math.hypot(dx,dz);return l<12||l<CAST_FAR&&(dx*Math.sin(m.car.heading)-dz*Math.cos(m.car.heading))/l>.3};
    const parked=this.options.parked.filter(q=>points.some((p,i)=>i%8===0&&Math.abs(p.x-q.x)<14&&Math.abs(p.z-q.z)<14));
    for(let i=0;i<points.length;i+=2){
      const p=points[i]!,t=m.in+(i-goal)/v,apart=CAST_CLEAR-HALF_WIDTH+car.halfWidth;
      for(const w of this.ways)if((w.h===undefined||p.dir.x*Math.sin(w.h)-p.dir.z*Math.cos(w.h)>=.5)&&Math.abs(w.x-p.x)<apart&&Math.abs(w.z-p.z)<apart&&Math.hypot(w.x-p.x,w.z-p.z)<apart&&t+half/v>w.t-RAIL_BEFORE)return false;
      for(const q of parked){const dx=q.x-p.x,dz=q.z-p.z,far=(q.halfLength??HALF_LENGTH)+half;if(Math.abs(dx*p.dir.x+dz*p.dir.z)<far&&Math.abs(dx*p.dir.z-dz*p.dir.x)<(q.halfWidth??HALF_WIDTH)+car.halfWidth+.12)return false}
      if(nearWorks(this.works,p))return false;
      const next=points[i+2];
      if(next&&seen(p)&&p.leg!==next.leg&&p.leg.road&&this.mouths.has(`${p.leg.road.id}|${p.leg.dir>0?1:0}`))return false;
      if(seen(p)&&this.lights.some(st=>Math.hypot(st.lane.x-p.x,st.lane.z-p.z)<2.5&&Math.sin(st.heading)*p.dir.x-Math.cos(st.heading)*p.dir.z>.7))return false;
    }
    return true;
  }
  private setOnRail(d:Driver):void{
    const {points}=d.rail!,at=Math.max(0,Math.min(points.length-1.001,d.railAt!)),i=Math.floor(at),k=at-i,a=points[i]!,b=points[i+1]!;
    // (Pointing the way it goes, over its own length.)
    const f=points[Math.min(points.length-1,i+2)]!,g=points[Math.max(0,i-2)]!;
    d.leg=a.leg;d.s=a.s;d.lat=laneAt(a.leg,a.s);
    d.car.pose={position:{x:a.x+(b.x-a.x)*k,y:0,z:a.z+(b.z-a.z)*k},heading:headingFromDirection({x:f.x-g.x,z:f.z-g.z})};
  }
  /** One on its fixed way: where it should be for the question to come with it at its place, and never into anybody ahead. False: it is an everyday car again. */
  private onRail(d:Driver,dt:number,learner:{pose:Pose;speed:number}):boolean{
    const rail=d.rail!,{points,goal,v}=rail,car=d.car,m=this.options.moments?.().find(q=>q.key===rail.key),half=car.halfLength;
    let want=m?Math.max(0,Math.min(1.35*v,v+.8*(goal-v*m.in-d.railAt!))):v;
    // Whoever is on it ahead: as far as it needs to stop, and a car's length.
    const reach=car.speed*car.speed/6+7,bodies=[...this.drivers.filter(o=>o!==d&&o.car.visible).map(o=>({...o.car.pose.position,r:o.car.halfWidth,l:o.car.halfLength,h:o.car.pose.heading})),...this.others.map(o=>({...o.pose.position,r:o.halfWidth??HALF_WIDTH,l:o.halfLength,h:o.pose.heading})),{...learner.pose.position,r:.9,l:2.15,h:learner.pose.heading}].filter(o=>Math.hypot(o.x-car.pose.position.x,o.z-car.pose.position.z)<reach+half+o.l+3);
    if(bodies.length)for(let g=0;g<reach;g+=1.5){
      const p=points[Math.min(points.length-1,Math.floor(d.railAt!+half+g))]!;
      if(bodies.some(o=>{const fx=Math.sin(o.h),fz=-Math.cos(o.h),dx=p.x-o.x,dz=p.z-o.z;return Math.abs(dx*fx+dz*fz)<o.l+.3&&Math.abs(dx*fz-dz*fx)<o.r+car.halfWidth+.15})){want=Math.min(want,Math.sqrt(2*3*Math.max(0,g-2)));break}
    }
    car.speed=want>car.speed?Math.min(want,car.speed+2.5*dt):Math.max(want,car.speed-6*dt);
    d.railAt!+=car.speed*dt;d.waited=car.speed<.3?d.waited+dt:0;d.why='';d.goes='never';d.goesAge=0;car.parked=false;
    let turn=0;for(let i=Math.floor(d.railAt!);i<Math.min(points.length-1,d.railAt!+28);i+=2)turn+=i+2<points.length?turnBetween(points[i]!.dir,points[i+2]!.dir):0;
    car.indicating=sideOf(turn);
    const over=d.railAt!>=points.length-2,past=d.railAt!>goal+10&&!m;
    if((past||over)&&!this.inView(car.pose.position,learner)&&!this.seen(car.pose.position,learner)||d.waited>25&&!this.seen(car.pose.position,learner)){car.visible=false;d.rail=undefined;return true}
    if(over||d.waited>8){d.rail=undefined;d.upcoming=undefined;d.next=null;d.goes=undefined;return false}
    this.setOnRail(d);
    return true;
  }
  /** A start, out of the learner's sight, for one to be at a place when the question comes: back along its road, or the one before it. */
  private castFrom(d:Driver,i:number,to:CastPlace,m:Moment,learner:{pose:Pose;speed:number},cut:boolean):{leg:Leg;s:number;on:Leg|null;far:number}|null{
    const kind=d.car.kind;
    let leg=this.legOf(to.road,to.dir,undefined,kind),on:Leg|null=null;
    // (How far on along its road the place is; one that turns off before it will not come there.)
    const there=(l:Leg)=>l.lengths.at(-1)!-l.dir*((l.endAlong??0)-to.along);
    if(there(leg)>leg.lengths.at(-1)!-1)return null;
    let s=there(leg)-leg.cruise*.92*m.in;
    // From a road before it, or one before that.
    for(let k=0,road=to.road,dir=to.dir;s<8&&k<CAST_BACK;k++){
      const node=this.roadNodes.get(road)![dir>0?0:1],from=this.comes[node]!.filter(e=>e.road!==road&&!this.privateWay(e.road)&&(roadLength(e.road)>16||k<CAST_BACK-1)),e=from[Math.floor(this.rand()*from.length)];
      if(!e)return null;
      const before=this.legOf(e.road,e.dir,undefined,kind);
      if(before.exit||!this.waysOn(before,kind).some(o=>o.road===road&&o.dir===dir))return null;
      if(on)leg.then=on;
      leg.cameBy=before.road!;on=leg;s+=before.lengths.at(-1)!;leg=before;({road,dir}=e);
    }
    on??=leg.exit?null:this.choose(leg,kind,learner);
    if(s<8||s>leg.lengths.at(-1)!-8)return null;
    const p=this.at(leg,s),off=Math.hypot(p.x-learner.pose.position.x,p.z-learner.pose.position.z);
    if(off>CAST_RANGE||off<25||!leg.road)return null;
    if(!cut&&(off<45||this.inView(p,learner)&&!this.options.hidden?.(p)))return null;
    if(!this.roomAt(d,leg,s,p))return null;
    if(!on&&!leg.exit)return null;
    const car=d.car??this.newCar(i),way=this.wayAhead({leg,s,upcoming:on??undefined} as unknown as Driver,Math.max(THROUGH_REACH,leg.cruise*m.in+30),car);
    if(to.line){
      const end=way.findIndex(q=>Math.hypot(q.x-this.lineOf(to).x,q.z-this.lineOf(to).z)<2.5);
      if(end<0||way.slice(0,end+1).some(q=>!this.offWays(q)))return null;
      let t=0,v=leg.cruise*.8,x=0;for(const q of way.slice(0,end+1)){const far=Math.max(0,q.d-x);x=q.d;v=Math.min(q.v,leg.cruise,Math.sqrt(v*v+2*ACCEL*far));t+=far/Math.max(v,.5)}
      return t<m.in+1&&t>m.in*.5?{leg,s,on,far:way[end]!.d}:null;
    }
    // (Or it is across somebody's way well before them: gone over the crossing, and coming on, as they step out.)
    if(this.meeting(way,car,leg.cruise*.8,leg.cruise)==='meets')return null;
    // (Where it will be when the question comes, as it drives.)
    let t=0,v=leg.cruise*.8,x=0,then:WayPoint|null=null;
    for(const q of way){const far=Math.max(0,q.d-x);x=q.d;v=Math.min(q.v,leg.cruise,Math.sqrt(v*v+2*ACCEL*far));t+=far/Math.max(v,.5);if(t>=m.in){then=q;break}}
    return then&&this.seenAt(then,m)?{leg,s,on,far:then.d}:null;
  }

  private spawn(d:Driver|null,i:number):Driver{
    const kind=d?.car.kind??this.kindOf(i),learner=this.options.learner();
    this.learnerOnAge=Infinity;this.updateLearnerOn(learner,0);
    const at=this.options.ways?this.nearPlace(d,i,kind,learner):this.anyPlace(d,kind,learner),car=d?.car??this.newCar(i);
    car.visible=!!at;
    if(!at){
      const road=this.location.roads.find(r=>roadLength(r)>30)??this.location.roads[0]!;
      return {car,leg:this.legOf(road,1,undefined,kind),s:0,lat:0,next:null,dwell:0,served:new Set(),waited:0};
    }
    car.parked=false;car.speed=at.leg.cruise*.8;
    const driver:Driver={car,leg:at.leg,s:at.s,lat:at.leg.lane,next:null,dwell:0,served:new Set(),waited:0,...(at.on?{upcoming:at.on,goes:'never',goesAge:0}:{})};
    this.place(driver);
    // (Near the end of a road of several lanes, already in the one for where it goes: come in in the other, it went over at the last moment, and was
    // still between the two at the roundabout. Swindon, Whitehill Way. Not for a question's traffic: that is as it was looked at.)
    const {leg}=driver,{road}=leg;
    if(!this.options.ways&&road&&kind!=='cycle'&&lanesOn(road,leg.dir)>1&&leg.lengths.at(-1)!-at.s<LANE_AHEAD){
      const to=driver.upcoming=this.choose(leg,kind,learner,car.pose);
      driver.signal=this.signalFor(leg,to);
      if(to){leg.lane=driver.lat=this.laneTo(leg,to,road);leg.laneFor=to;this.place(driver)}
    }
    return driver;
  }

  /** The roads a kind of road user keeps to: buses to the through roads (a centre line), where the bus stops are; cyclists
   * to roads of 30 mph or less. (None of those near a scenario's car: no cyclist is brought in there. Put on any road instead, one rode
   * along the A167 at 70 mph ahead of the learner's car for minutes: Durham 2.) */
  private roadsFor(kind:TrafficCar['kind'],from:readonly Road[]):readonly Road[]{
    const open=from.filter(r=>roadLength(r)>30&&!this.privateWay(r)),wide=open.filter(r=>!singleTrack(r)),all=wide.length?wide:open;
    if(isBig(kind))return all.filter(r=>this.bigRoom(r));
    const own=kind==='bus'?all.filter(busRoad):kind==='cycle'?all.filter(r=>(r.speedLimitMph??30)<=30):all;
    return own.length||kind==='cycle'&&this.options.ways?own:all;
  }

  /** Whether traffic may appear here: on a road that goes on, and clear of everyone and everything on it. `follow`: how
   * near one going the same way may be (metres). */
  private clearAt(d:Driver|null,road:Road,dir:1|-1,p:Vec2,kind:TrafficCar['kind'],turnsOff:boolean,follow:number):boolean{
    // Not on a road that leads nowhere (it would stand at the edge of the area, or the end of a cul-de-sac, in the way).
    // (Where the area has no such road at all: any road with a way on.)
    if(!turnsOff&&(!this.keepsGoing(road,dir)&&(this.keeps!.size>0||this.waysOn(this.probe(road,dir),kind).length===0)))return false;
    if(isBig(kind)&&(!this.bigGoesOn(road,dir)||!this.bigLeads(road,dir,BIG_AHEAD)||this.leadsAlong(road,dir))||this.aheadToMeet(road,dir))return false;
    // Not in a narrow place the learner waits at: taken for in it already, it was let out first, and with one after another put there the learner
    // never went (Glasgow Baillieston 2, Baldinnie Road: 734 s).
    if(this.narrow.closedAt(road,dir,p))return false;
    // Clear of other traffic: well clear on the same road (a car appearing just ahead of one coming the other way,
    // perhaps out passing parked cars, would meet it head on).
    if(this.drivers.some(o=>{
      if(o===d||!o.car.visible)return false;
      const apart=Math.hypot(o.car.pose.position.x-p.x,o.car.pose.position.z-p.z);
      return apart<20||o.leg.road===road&&apart<(o.leg.dir===dir?follow:70);
    }))return false;
    // Nor near a scenario's own road users, nor in the way one is about to go (after Skip ahead, one set down in front
    // of a road user on the move was run into: Enfield).
    if(this.others.some(o=>Math.hypot(o.pose.position.x-p.x,o.pose.position.z-p.z)<40||(o.ahead?.()??[]).some(q=>Math.hypot(q.position.x-p.x,q.position.z-p.z)<15)))return false;
    // Not on top of a parked car (it would appear out of it), nor just behind one with no room to pull out.
    if(this.options.parked.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<9)||nearWorks(this.works,p))return false;
    // Not just short of traffic lights (a car appearing there could not stop for red).
    return !this.lights.some(st=>Math.hypot(st.lane.x-p.x,st.lane.z-p.z)<50);
  }

  /** A place for traffic to appear on a free drive: anywhere in the area out of the learner's sight. */
  private anyPlace(d:Driver|null,kind:TrafficCar['kind'],learner:{pose:Pose;speed:number}):{leg:Leg;s:number;on?:Leg}|null{
    const roads=this.roadsFor(kind,this.location.roads),{position}=learner.pose;
    if(!roads.length)return null;
    for(let tries=0;tries<80;tries++){
      const road=roads[Math.floor(this.rand()*roads.length)]!;
      const dir=this.someWay(road);
      const leg=this.legOf(road,dir,undefined,kind);
      // (Ten metres from either end: on a road too short for that it came in half-way round the corner, and jumped to it.)
      const room=leg.lengths.at(-1)!-20;
      if(room<0)continue;
      const s=10+this.rand()*room;
      const p=this.at(leg,s);
      const dist=Math.hypot(p.x-position.x,p.z-position.z);
      if(dist<60||dist>this.bringIn||this.seen(p,learner))continue;
      // Not near a junction kept clear, nor on a road into one.
      if(this.inQuiet(p,10)||this.intoQuiet(road,dir))continue;
      // Near where roads meet, mostly: traffic gathers at junctions, not along straight roads.
      if(tries<60&&!this.junctionPoints.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<70)&&this.rand()<.75)continue;
      if(!this.options.oncoming&&this.towardsLearner(road,dir,p,learner)&&this.rand()<.95)continue;
      if(this.clearAt(d,road,dir,p,kind,!!leg.exit,70))return {leg,s};
    }
    return null;
  }

  /**
   * A place for traffic to appear on a scenario's streets, busier than a free drive's: on the roads within reach (picked
   * from the whole town's, most tries went to roads too far off, and half the traffic never found a place), first those
   * into the junctions kept clear, going by: the streets round a scenario are where the traffic is.
   */
  private nearPlace(d:Driver|null,i:number,kind:TrafficCar['kind'],learner:{pose:Pose;speed:number}):{leg:Leg;s:number;on?:Leg}|null{
    const {position}=learner.pose,roads=this.reach(position)[kind];
    if(!roads.length)return null;
    // (Nothing tall by way of a junction in hand.)
    const again=!!d&&this.time-(this.cameNear.get(d.car.id)??-Infinity)<NOT_AGAIN;
    const into=again||isTall(d?.car.as??this.workOf(i))?[]:roads.flatMap(road=>this.waysAlong(road).filter(dir=>this.intoQuiet(road,dir)).map(dir=>({road,dir})));
    for(let tries=0;tries<80;tries++){
      const to=tries<INTO_TRIES&&into.length?into[Math.floor(this.rand()*into.length)]!:null;
      const road=to?.road??roads[Math.floor(this.rand()*roads.length)]!;
      const dir=to?.dir??this.someWay(road);
      const along=10+this.rand()*(roadLength(road)-20),p=pointAtAlong(road,along);
      const dist=Math.hypot(p.x-position.x,p.z-position.z);
      if(dist<60||dist>this.bringIn||this.seen(p,learner)||this.inQuiet(p,10))continue;
      if(again&&((position.x-p.x)*p.direction.x+(position.z-p.z)*p.direction.z)*dir>dist*.3)continue;
      if(tries<60&&!this.junctionPoints.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<70)&&this.rand()<.75)continue;
      if(!this.options.oncoming&&this.towardsLearner(road,dir,p,learner)&&this.rand()<.95)continue;
      if(!this.clearAt(d,road,dir,p,kind,false,28))continue;
      // (Its way along the road worked out only now, for a spot that will do.)
      const leg=this.legOf(road,dir,undefined,kind),length=leg.lengths.at(-1)!,s=length-dir*(leg.endAlong!-along);
      if(s<10||s>length-10)continue;
      // (Nor on one that ends just short of a circle: it only comes to stand there, in the way of whoever the question is about. Chertsey 2,
      // The Knoll: one after another in the same place.)
      if(!this.intoQuiet(road,dir)){if(!leg.exit&&this.closedTo(road,dir))continue;return {leg,s}}
      // On a road into a junction kept clear: only where its way through is clear of everyone's.
      if(!to)continue;
      const on=this.choose(leg,kind,learner,{position:{x:p.x,y:0,z:p.z},heading:headingFromDirection({x:p.direction.x*dir,z:p.direction.z*dir})});
      const car=d?.car??this.newCar(i);
      if(on&&this.meeting(this.wayAhead({leg,s,upcoming:on} as unknown as Driver,THROUGH_REACH+dist,car),car,leg.cruise,leg.cruise)==='never')return {leg,s,on};
    }
    return null;
  }

  /** How far from the learner traffic is brought in (metres). */
  private get bringIn(){return Math.min(260,(this.options.range??320)-20)}
  /** The roads a scenario's traffic is brought in on: those that come near enough to the learner. Worked out again as the
   * learner moves on. */
  private reach(p:Vec2):Record<TrafficCar['kind'],readonly Road[]>{
    if(!this.reachAt||Math.hypot(p.x-this.reachAt.x,p.z-this.reachAt.z)>15){
      const near=this.location.roads.filter(r=>this.nearBox(r,p,this.bringIn)&&sampleRoad(r,p.x,p.z).distance<this.bringIn);
      this.reachAt={x:p.x,z:p.z};this.reachable={car:this.roadsFor('car',near),motorbike:this.roadsFor('motorbike',near),bus:this.roadsFor('bus',near),cycle:this.roadsFor('cycle',near),van:this.roadsFor('van',near),police:this.roadsFor('police',near),
        lorry:this.roadsFor('lorry',near),ambulance:this.roadsFor('ambulance',near),'fire-engine':this.roadsFor('fire-engine',near)};
    }
    return this.reachable;
  }
  private reachAt:Vec2|null=null;
  /** When each was last near the learner (by its car's id): the same car, taken away past the junction and set down on the road back to it, came by
   * twice in half a minute, and the learner waited for it twice (Glasgow Shieldhall 1, Langlands Drive; Lowestoft Mobbs Way 1). */
  private readonly cameNear=new Map<string,Seconds>();
  private reachable:Record<TrafficCar['kind'],readonly Road[]>={car:[],motorbike:[],bus:[],cycle:[],van:[],police:[],lorry:[],ambulance:[],'fire-engine':[]};

  private place(d:Driver){
    const p=this.bodyAt(d,d.s,d.lat);
    d.car.pose={position:{x:p.x,y:0,z:p.z},heading:headingFromDirection(p.dir)};
  }

  /**
   * Where a car's body is at `s` along its leg, `lat` to the left of it: the middle of it, and the way it points.
   * A bus is lined up between its axles, each on the way it drives (as a car, its middle on the way and pointing along
   * it there, its front was out over the kerb wherever the way bends or moves over: into a roundabout, where the road
   * splits for its island).
   */
  private bodyAt(d:Driver,s:number,lat:number):{x:number;z:number;dir:Vec2}{
    const p=this.wayAt(d,s),q={x:p.x+p.dir.z*lat,z:p.z-p.dir.x*lat,dir:p.dir};
    if(!isLong(d.car.kind))return q;
    const beside=lat-laneOn(d.leg,s),front=this.axleAt(d,s,1,beside,q),back=this.axleAt(d,s,-1,beside,q);
    const x=front.x-back.x,z=front.z-back.z,l=Math.hypot(x,z)||1;
    return {x:(front.x+back.x)/2,z:(front.z+back.z)/2,dir:{x:x/l,z:z/l}};
  }
  /** Where the front (1) or back (-1) axle of a bus is, its middle at `q`, `s` along its leg: on its way, that far on or back. */
  private axleAt(d:Driver,s:number,way:1|-1,beside:number,q:Vec2):Vec2{
    const reach=d.car.as?WORK[d.car.as].axle:wheelsOf('bus')[0];
    let off=reach,p:Vec2=q;
    // (Round a turn the curve is shorter than the roads it stands for: on until it is that far off.)
    for(let k=0;k<4;k++){
      p=this.onWay(d,s+way*off,beside);
      const short=reach-Math.hypot(p.x-q.x,p.z-q.z);
      if(Math.abs(short)<.03)break;
      off+=short;
    }
    return p;
  }
  /** The point of a car's way at `s` along its leg, on into the next ones past its end, back into the last ones before its start. */
  private onWay(d:Driver,s:number,beside:number):Vec2{
    // (Turning by way of a short piece of road, the curve is one from the road it comes from to the one it goes to.)
    // (The last one only as far as it goes: past it the next turn counts. Taken on into that one, a bus's front axle was behind it,
    // and it jumped 2 to 4 m as it came on to the next road.)
    const now=this.bendOf(d)?d.bend:undefined,soon=this.soon(d);
    const by=[now,d.leg===d.outOf?.to?d.outOf:undefined,soon].find(b=>b?.turn&&b.via&&(d.leg===b.to?s<=b.turn.after:d.leg!==b.from||s>=b.from.lengths.at(-1)!-b.turn.before));
    if(by){
      const b=by.turn!,on=Math.max(0,Math.min(d.leg.lengths.at(-1)!,s)),into=intoTurn(by,d.leg,on,d.next===by.to)+s-on,all=b.before+b.middle+b.after;
      const leg=into<0?by.from:by.to,l=leg.lengths.at(-1)!,want=into<0?l-b.before+into:into-b.before-b.middle,k=Math.max(0,Math.min(l,want));
      // (Past it, by the way on from there: another turn, as like as not.)
      if((want>=0||into>=0)&&(into<=all||d.leg!==by.to)){
      const p=into>=0&&into<=all?this.onTurn(b,into,0):this.at(leg,k),lat=(into>=0&&into<=all?0:laneOn(leg,k))+beside,over=into>=0&&into<=all?0:want-k;
      return {x:p.x+p.dir.z*lat+p.dir.x*over,z:p.z-p.dir.x*lat+p.dir.z*over};
      }
    }
    let leg=d.leg,at=s,from=d.past?.[0];
    for(let k=0;at<0&&d.past?.[k];k++){leg=d.past[k]!;from=d.past[k+1];at+=leg.lengths.at(-1)!}
    for(let k=0;k<3&&at>leg.lengths.at(-1)!;k++){
      if(leg.road&&d.upcoming&&leg===d.leg&&d.via?.to!==d.upcoming)d.via={to:d.upcoming,leg:this.connector(leg,d.upcoming)};
      const on=leg===d.leg?(leg.road?d.upcoming?d.via!.leg:null:d.next):leg===d.via?.leg?d.via.to:null;
      if(!on)break;
      at-=leg.lengths.at(-1)!;from=leg;leg=on;
    }
    const most=leg.lengths.at(-1)!,k=Math.max(0,Math.min(most,at)),turn=[now,soon,d.outOf,d.before].find(b=>b?.turn&&(leg===b.from||leg===b.to||!leg.road&&from===b.from)&&intoTurn(b,leg,k)>=0&&intoTurn(b,leg,k)<=b.turn.before+b.turn.middle+b.turn.after);
    const p=turn?this.onTurn(turn.turn!,intoTurn(turn,leg,k),leg.lane):this.at(leg,k),plain=!turn&&leg!==d.leg&&![now,soon,d.outOf,d.before].some(b=>b?.turn&&(b.to===leg||b.to===d.leg)&&(b.from===leg||b.from===d.leg||b.via===leg||b.via===d.leg||!leg.road||!d.leg.road))&&[leg,d.leg].every(l=>!l.ring&&!l.inLane);
    // (Straight on into a road where it will take another lane, or out of one (a turn's curve goes from lane to lane): where the two meet it is as far over on the one as on the other.)
    const onward=s>0,meets=plain?laneOn(d.leg,onward?d.leg.lengths.at(-1)!:0)-laneOn(leg,onward?0:most):0,lat=beside+(turn?leg.lane:laneOn(leg,k)+meets);
    return {x:p.x+p.dir.z*lat+p.dir.x*(at-k),z:p.z-p.dir.x*lat+p.dir.z*(at-k)};
  }

  /** The turn after the one it is still coming out of, on a short piece of road between the two: a long one's front is on it already. */
  private soon(d:Driver):Driver['bend']{
    if(!d.leg.road||!d.upcoming||d.bend?.to!==d.leg)return undefined;
    if(d.after?.from!==d.leg||d.after.via!==d.upcoming&&d.after.to!==d.upcoming)d.after=this.turnTo(d,d.upcoming);
    return d.after;
  }
  /** Where a car's way runs at `s` along its leg (the car is `lat` to the left of it), round the curve of a turn as it is driven. */
  private wayAt(d:Driver,s:number):{x:number;z:number;dir:Vec2}{
    const b=this.bendOf(d),into=b?this.into(d,b,s):-1;
    if(!b||into<0||d.leg===d.bend!.to&&s>=b.after)return this.at(d.leg,s);
    return this.onTurn(b,into,laneOn(d.leg,s));
  }
  /** Where a turn's curve runs, `into` metres into it, for a car whose lane is `lane` to the left of its leg's line. */
  private onTurn(b:Bend,into:number,lane:number):{x:number;z:number;dir:Vec2}{
    const want=into/(b.before+b.middle+b.after)*b.lengths.at(-1)!;
    let i=1;while(i<b.lengths.length-1&&b.lengths[i]!<want)i++;
    const t=Math.min(1,(want-b.lengths[i-1]!)/(b.lengths[i]!-b.lengths[i-1]!||1)),h0=b.headings[i-1]!,dh=b.headings[i]!-h0,heading=h0+Math.atan2(Math.sin(dh),Math.cos(dh))*t;
    const dir={x:Math.sin(heading),z:-Math.cos(heading)},p=b.points[i-1]!,q=b.points[i]!;
    return {x:p.x+(q.x-p.x)*t-dir.z*lane,z:p.z+(q.z-p.z)*t+dir.x*lane,dir};
  }
  /** Whether a car's wheels are all on the road, this far to the left of its way. */
  private onRoad(d:Driver,lat:number):boolean{
    const p=this.bodyAt(d,d.s,lat),{x,z}=p,[half,wheel]=wheelsOf(d.car.kind);
    return [[half,wheel],[half,-wheel],[-half,wheel],[-half,-wheel]].every(([a,b])=>surfaceAt(this.location,x+p.dir.x*a!-p.dir.z*b!,z+p.dir.z*a!+p.dir.x*b!)?.kind==='carriageway');
  }
  /** How far over a bus is to be, to have the whole of it over the road, here and a moment from now: as wanted, or as near to that as does. */
  private busOver(d:Driver,want:number):number{
    const end=d.leg.lengths.at(-1)!,here=laneOn(d.leg,d.s),ons=[0,.6,1.5].map(t=>Math.min(end,d.s+t*(1+d.car.speed)));
    // (Nor over at anyone standing or coming there: moved over from the kerb where the road splits, it stood nose to nose with the
    // queue on the other side, and the learner behind it for 50 s. Ipswich 1, Central Avenue.)
    const p=d.car.pose.position,near=this.drivers.filter(o=>o!==d&&o.car.visible&&Math.hypot(o.car.pose.position.x-p.x,o.car.pose.position.z-p.z)<BUS_LOOKS).map(o=>({id:o.car.id,cx:o.car.pose.position.x,cz:o.car.pose.position.z,heading:o.car.pose.heading,halfW:o.car.halfWidth,halfD:o.car.halfLength}));
    const at=(s:number,by:number)=>this.bodyAt(d,s,want+by+laneOn(d.leg,s)-here);
    const meets=(by:number)=>near.length>0&&ons.some(s=>{const {x,z,dir}=at(s,by),box={id:d.car.id,cx:x,cz:z,heading:headingFromDirection(dir),halfW:d.car.halfWidth+.3,halfD:d.car.halfLength+.5};return near.some(o=>boxesOverlap(box,o))});
    let best=want,least=Infinity,met:boolean|undefined;
    for(const by of BUS_OVER){
      // (Round a roundabout its way is drawn in its lane: a little to one side at most, not over the island's edge.)
      if(!d.leg.road&&(by<-.3||by>.6))continue;
      const off=ons.reduce((n,s)=>{const {x,z,dir}=at(s,by);return n+this.busOffAt(x,z,dir)},0);
      // (One in its way keeps it from moving over that way; it does not send it over the kerb.)
      if(off<least&&(!by||!meets(by)||(met??=meets(0)))){least=off;best=want+by}
      if(!least)break;
    }
    return best;
  }
  /** How many parts of a bus's length are over the edge of the road, its middle here, pointing this way. */
  private busOffAt(x:number,z:number,dir:Vec2):number{
    const on=(a:number,c:number)=>surfaceAt(this.location,x+dir.x*a-dir.z*c,z+dir.z*a+dir.x*c)?.kind==='carriageway';
    let off=0;
    for(const [a,c] of BUS_ON)if(!on(a,c)||!on(a,-c))off++;
    // (Nor over the bollard on the nose of a roundabout's island: Camborne, Dundee.)
    for(const {at} of this.bollards){
      const bx=at.x-x,bz=at.z-z;
      if(Math.abs(bx)<7&&Math.abs(bz)<7&&Math.abs(bx*dir.x+bz*dir.z)<BUS.halfLength+BOLLARD_BY&&Math.abs(bx*dir.z-bz*dir.x)<BUS.halfWidth+BOLLARD_BY)off++;
    }
    return off;
  }
  private readonly bollards:ReturnType<typeof layoutRoundabouts>['bollards'];
  /** How far into its turn a car is at `s` along its leg (metres; below 0 before it). */
  private into(d:Driver,_b:Bend,s=d.s):number{return intoTurn(d.bend!,d.leg,s,!!d.bend!.via&&d.next===d.bend!.to)}
  /** The turn at the end of a car's road, or the one it is coming out of. */
  private bendOf(d:Driver):Bend|null{
    const b=d.bend;
    // (Still on the way out of the last one; or on the way to one, unless it has since chosen another road.)
    if(b&&(d.leg===b.to?!!b.turn&&d.s<b.turn.after:d.leg===b.from?!d.upcoming||d.upcoming===(b.via??b.to):d.leg===b.via?!d.upcoming||d.upcoming===b.to:!!d.next&&(d.next===b.via||d.next===b.to)))return b.turn;
    d.bend=undefined;
    if(!d.leg.road||!d.upcoming)return null;
    const via=d.upcoming;
    d.bend=this.turnTo(d,via);
    // (Its way chosen only once it is well into where the curve would be: round by a tighter one from here, where there is room for that.)
    if(d.bend.turn&&!d.backing&&!isLong(d.car.kind)&&this.into(d,d.bend.turn)>LATE_TURN){
      const tighter=this.curve(d.leg,via,d.car,false,undefined,d.leg.lengths.at(-1)!-d.s);
      if(tighter)d.bend={from:d.leg,to:via,turn:tighter};
    }
    return d.bend.turn;
  }
  private turnTo(d:Driver,via:Leg):NonNullable<Driver['bend']>{
    const through=this.through(d.leg,via,d.car);
    return through?{from:d.leg,via,to:via.then!,turn:through}:{from:d.leg,to:via,turn:this.bend(d.leg,via,d.car)};
  }
  /** The turn by way of a short piece of road: a corner at one end of it, the road carrying on at the other, or a corner at
   * each (the map draws a road in pieces, some 3 m long). Within the piece alone there is no room for it: cars swung round on the spot. */
  private through(from:Leg,via:Leg,car:TrafficCar):Bend|null{
    if(!via.road||via.exit||via.lengths.at(-1)!>=SHORT)return null;
    if(via.then===undefined)via.then=this.choose(via,car.kind,this.options.learner());
    const to=via.then;
    if(!to?.road)return null;
    const corner=(a:Leg,b:Leg)=>Math.abs(turnBetween(endDir(a),startDir(b)))>=BEND_TURN,first=corner(from,via);
    if(first===corner(via,to)){
      if(!first)return null;
      // (A corner at each end: both in one curve, where neither has room by itself; by whichever keeps more of its wheels on the road.)
      const round=this.round(from,via,to,car),off=[this.bend(from,via,car),this.bend(via,to,car)].reduce((n,b)=>n+(b?.off??0),0);
      if(off<20)return round;
      const over=this.bend(from,to,car,via,null);
      return over&&over.off<(round?.off??off)?over:round;
    }
    const by=this.bend(from,to,car,via,first),plain=this.bend(first?from:via,first?via:to,car);
    return by&&(!plain||by.off<=plain.off)?by:null;
  }
  /** One curve from road to road over a short piece with a corner at each end: a corner in the metre or two at each, it swung round on the spot. */
  private round(from:Leg,via:Leg,to:Leg,car:TrafficCar):Bend|null{
    const by=this.bend(from,to,car),ins=this.connector(from,via),outs=this.connector(via,to);
    if(!by||ins.ring||ins.inLane||outs.ring||outs.inLane||by.off>(this.bend(from,via,car)?.off??0)+(this.bend(via,to,car)?.off??0))return null;
    const first=ins.lengths.at(-1)!;
    return {...by,first,middle:first+via.lengths.at(-1)!+outs.lengths.at(-1)!};
  }
  /** The turn a car is in now, if any. */
  private bending(d:Driver):Bend|null{const b=this.bendOf(d);return b&&this.into(d,b)>=0?b:null}
  private readonly bends=new Map<string,Bend|null>();
  private bend(from:Leg,to:Leg,car:Pick<TrafficCar,'kind'>,via?:Leg,first:boolean|null=true):Bend|null{
    // (By the lanes it goes from and to: a curve kept from a car in another lane put this one metres to the side.)
    // (With how long each is driven: its points are spaced by that, so the corners in it fall a little differently.)
    const key=`${from.road!.id},${from.dir},${from.endAlong?.toFixed(1)},${from.lengths.at(-1)!.toFixed(0)}|${to.road!.id},${to.dir},${to.lengths.at(-1)!.toFixed(0)}|${isLong(car.kind)?'bus':car.kind}|${from.lane.toFixed(1)},${to.lane.toFixed(1)}${via?`|${via.road!.id},${via.dir},${via.lane.toFixed(1)}`:''}`;
    let b=this.bends.get(key);
    if(b===undefined){b=!via?this.curve(from,to,car):first===null?this.curveOver(from,via,to,car):this.curveBy(from,via,to,car,first);this.bends.set(key,b)}
    return b;
  }
  /** Where a bus is every `step` metres of its way round a curve, its axles on it, from before its front ones are in it to its back ones out. */
  private*busRound(points:readonly Vec2[],headings:readonly number[],lengths:readonly number[],step:number):Generator<{x:number;z:number;dir:Vec2}>{
    const all=lengths.at(-1)!,reach=wheelsOf('bus')[0];
    const at=(s:number)=>{
      const e=s<0?0:s>all?points.length-1:-1;
      if(e>=0){const p=points[e]!,h=headings[e]!,k=s<0?s:s-all;return {x:p.x+Math.sin(h)*k,z:p.z-Math.cos(h)*k}}
      let i=1;while(i<points.length-1&&lengths[i]!<s)i++;
      const a=points[i-1]!,b=points[i]!,t=(s-lengths[i-1]!)/(lengths[i]!-lengths[i-1]!||1);
      return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
    };
    for(let s=-reach;s<=all+reach;s+=step){
      const f=at(s+reach),b=at(s-reach),l=Math.hypot(f.x-b.x,f.z-b.z)||1;
      yield {x:(f.x+b.x)/2,z:(f.z+b.z)/2,dir:{x:(f.x-b.x)/l,z:(f.z-b.z)/l}};
    }
  }
  /** How often a bus going round a curve, its axles on it, has a wheel off the road, or its body well over the kerb. */
  private busOff(points:readonly Vec2[],headings:readonly number[],lengths:readonly number[],most:number):number{
    let off=0;
    for(const p of this.busRound(points,headings,lengths,1.5)){
      off+=this.busOffAt(p.x,p.z,p.dir);
      if(off>=most)break;
    }
    return off;
  }
  /** Where cars stand at the lights of a road one turns into, on the way out of it: at the line, and a little back. */
  private standAt(to:Leg):Box[]{
    const start=to.points[0]!;
    return this.lights.filter(st=>st.road===to.road&&st.dir!==to.dir&&Math.hypot(st.lane.x-start.x,st.lane.z-start.z)<IN_MOUTH)
      .map(st=>({id:st.id,cx:st.lane.x-Math.sin(st.heading)*STANDS_BACK,cz:st.lane.z+Math.cos(st.heading)*STANDS_BACK,heading:st.heading,halfW:HALF_WIDTH,halfD:STANDS_BACK}));
  }
  /** The turn by way of `via` (through): the corner at its start (`first`) or at its end. None where the plain turn has room. */
  private curveBy(from:Leg,via:Leg,to:Leg,car:Pick<TrafficCar,'kind'>,first:boolean):Bend|null{
    const on=first?this.connector(via,to):this.connector(from,via);
    if(on.ring||on.inLane)return null;
    // (The piece, the way on through its other end, and the road beyond as one road.)
    const piece=via.lengths.at(-1)!,gap=piece+on.lengths.at(-1)!,road=first?to:from,l=road.lengths.at(-1)!;
    const b=this.curve(first?from:via,first?via:to,car,false,{first,road,gap,at:s=>s<=piece?[via,first?s:piece-s]:[road,first?Math.max(0,s-gap):Math.min(l,l-(s-gap))]});
    if(!b)return null;
    const rest={before:first?b.before:b.before-gap,after:first?b.after-gap:b.after,middle:b.middle+gap};
    return {...b,...rest,first:first?b.middle:on.lengths.at(-1)!};
  }
  private curve(from:Leg,to:Leg,car:Pick<TrafficCar,'kind'>,carryOn=false,by?:{first:boolean;road:Leg;gap:number;at(s:number):[Leg,number]},room=Infinity):Bend|null{
    const way=this.connector(from,to);
    if(way.ring||way.inLane)return null;
    const L=from.lengths.at(-1)!,M=to.lengths.at(-1)!,din=endDir(from),dout=startDir(to),turn=turnBetween(din,dout);
    const lane=(leg:Leg,s:number)=>{const p=this.at(leg,s),l=laneAt(leg,s);return {x:p.x+p.dir.z*l,z:p.z-p.dir.x*l,dir:p.dir}};
    const cross=(a:Vec2,b:Vec2)=>a.x*b.z-a.z*b.x;
    /** Where two lines meet: how far along each. */
    const meet=(p:Vec2,d:Vec2,q:Vec2,e:Vec2)=>{const c=cross(d,e),v={x:q.x-p.x,z:q.z-p.z};return Math.abs(c)<.05?null:[cross(v,e)/c,cross(v,d)/c] as const};
    // (Turning, from where the two lanes meet; carrying on, or straight back, from the end of the one road.)
    const plain=carryOn||Math.abs(turn)<BEND_TURN||Math.abs(turn)>2.8,x=plain?null:meet(lane(from,L),din,lane(to,0),dout);
    // (Half of each road, the other half being for the turn at its other end; all of one that comes from, or goes to, a
    // roundabout, where there is none.)
    const round=(n:number|undefined)=>n!==undefined&&!!this.nodes[n]?.junction,begins=(leg:Leg)=>this.roadNodes.get(leg.road!)![leg.dir>0?0:1];
    const most=(leg:Leg,open:boolean)=>{const l=leg.lengths.at(-1)!;return open?Math.max(l/2,l-.5):l/2};
    const most0=Math.min(room,by&&!by.first?by.gap+most(by.road,round(begins(by.road))):most(from,round(begins(from))));
    const most1=by?.first?by.gap+most(by.road,round(by.road.endNode)):most(to,round(to.endNode));
    // (By way of a short piece: on past it, where the turn needs more of it than half; and past where the lane of the road
    // beyond moves over, from a two-way road into a one-way street: along that its wheels were over the kerb.)
    const past=(d:number)=>by&&d>by.gap/2?Math.max(d,by.gap+((by.first?by.road.splitStart:by.road.splitEnd)===undefined?.4:CARRY_ON)):d;
    let best:Bend|null=null,least=Infinity,leastCut=Infinity;
    // (Carrying on, over to the next lane where there is room: before the end of the one road, or after, not always half and
    // half: into a two-way road out of a one-way street half as wide, its wheels were over the kerb.)
    // (Not short of where the lane of either itself moves over: along that a car is behind its lane, and off the road.)
    const over=OVER.filter(([b,a])=>(from.splitEnd===undefined||b>=CARRY_ON)&&(to.splitStart===undefined||a>=CARRY_ON));
    // (A bus or lorry: clear of a car at the line of the road it turns into, where the road has room for that. Nose to nose with it, the lights red, the two stood 50 s.
    // West Wickham 3, Glebe Way.)
    const bus=isLong(car.kind),stand=bus?this.standAt(to):[],tries=x?(bus?BUS_BENDS:BENDS).map(r=>[r,r] as const):over;
    for(const [reach,on,swing] of tries.flatMap(([b,a])=>(bus?BUS_WIDE:[0]).map(w=>[b,a,w] as const))){
      const wide=reach-(x?.[0]??0),far=on+(x?.[1]??0),last=!x||reach===BENDS.at(-1),before=by&&!by.first?past(wide):wide,after=by?.first?past(far):far;
      if(by&&(by.first?after:before)<=by.gap||before<.4||after<.4||!last&&(before>most0||after>most1))continue;
      const b0=Math.min(before,most0),a0=Math.min(after,most1),B=by&&!by.first?lane(...by.at(b0)):lane(from,L-b0),A=by?.first?lane(...by.at(a0)):lane(to,a0),m=meet(B,B.dir,A,A.dir);
      const round=x&&m&&m[0]>0&&m[1]<0,span=Math.hypot(A.x-B.x,A.z-B.z),k=(4/3)*Math.tan(Math.abs(turn)/4)/Math.tan(Math.abs(turn)/2);
      const h0=round?m[0]*k:span*.4,h1=round?-m[1]*k:span*.4,P1={x:B.x+B.dir.x*h0,z:B.z+B.dir.z*h0},P2={x:A.x-A.dir.x*h1,z:A.z-A.dir.z*h1};
      const {points,headings,lengths,off}=this.driven(B,P1,P2,A,car.kind,swing*Math.sign(turn),least);
      const cost=off<least&&stand.length&&[...this.busRound(points,headings,lengths,.5)].some(p=>stand.some(q=>boxesOverlap({id:'bus',cx:p.x,cz:p.z,heading:headingFromDirection(p.dir),halfW:BUS.halfWidth+CLEAR_OF_LINE,halfD:BUS.halfLength},q)))?off+OVER_LINE:off;
      const cut=x&&!bus&&turn>SIGNAL_TURN&&cost<=least?this.overMiddle([from,to,...by?[by.road]:[]],points,headings,car.kind):0;
      if(cost<least||cost===least&&reach>=CUT_TIGHTEST&&cut<leastCut){least=cost;leastCut=cut;best={before:b0,middle:way.lengths.at(-1)!,after:a0,points,headings,lengths,signal:sideOf(turn),off}}
      if(!cost&&(cut<=OVER_MIDDLE||reach<=CUT_TIGHTEST))break;
    }
    // (The lanes meet too far from the junction, their ends some way apart: from the one road's end to the other's. Or where
    // that keeps more of its wheels on the road.)
    if(carryOn||by||best&&!best.off)return best;
    const plainly=this.curve(from,to,car,true,undefined,room);
    return !best||plainly&&plainly.off<best.off?plainly:best;
  }

  /** How far a body going round a turn comes over the middle of a two-way road it goes from or to, outside the junction (metres; more than it is over in its own lane). */
  private overMiddle(legs:readonly Leg[],points:readonly Vec2[],headings:readonly number[],kind:TrafficCar['kind']):number{
    const {halfWidth}=sizeOf(kind);let most=0;
    for(const leg of legs)if(leg.road&&!leg.road.oneway&&leg.lane>0)points.forEach((q,i)=>{
      const at=sampleRoad(leg.road!,q.x,q.z),half=roadHalfWidth(leg.road!),h=headings[i]!;
      if(at.distance>half||(at.direction.x*Math.sin(h)-at.direction.z*Math.cos(h))*leg.dir<.3||legs.some(l=>l.road!==leg.road&&l.road&&sampleRoad(l.road,q.x,q.z).distance<roadHalfWidth(l.road)))return;
      most=Math.max(most,halfWidth+at.lateral*leg.dir-Math.max(0,halfWidth-leg.lane));
    });
    return most;
  }
  /** A curve from one point to another (its ends' directions towards P1 and out of P2), as this kind of road user drives it. */
  private driven(B:Vec2&{dir:Vec2},P1:Vec2,P2:Vec2,A:Vec2&{dir:Vec2},kind:TrafficCar['kind'],wide=0,least=Infinity):Pick<Bend,'points'|'headings'|'lengths'|'off'>{
    const [half,wheel]=wheelsOf(kind),bus=isLong(kind);
    const points:Vec2[]=[],headings:number[]=[],lengths:number[]=[];
    // (A bus goes wide into a turn, out from the corner, so that its back wheels come round on the road.)
    let off=Math.abs(wide)*.5;
    const side=wide/(Math.hypot(B.dir.x+A.dir.x,B.dir.z+A.dir.z)||1),out={x:(B.dir.z+A.dir.z)*side,z:-(B.dir.x+A.dir.x)*side};
    for(let i=0;i<=20;i++){
      const t=i/20,u=1-t,q={x:u*u*u*B.x+3*u*u*t*P1.x+3*u*t*t*P2.x+t*t*t*A.x,z:u*u*u*B.z+3*u*u*t*P1.z+3*u*t*t*P2.z+t*t*t*A.z};
      const v={x:u*u*(P1.x-B.x)+2*u*t*(P2.x-P1.x)+t*t*(A.x-P2.x),z:u*u*(P1.z-B.z)+2*u*t*(P2.z-P1.z)+t*t*(A.z-P2.z)};
      if(wide){
        const k=Math.sin(Math.PI*t)**2,dk=Math.PI*Math.sin(2*Math.PI*t)/3;
        q.x+=out.x*k;q.z+=out.z*k;v.x+=out.x*dk;v.z+=out.z*dk;
      }
      const l=Math.hypot(v.x,v.z)||1,f={x:v.x/l,z:v.z/l};
      // (Nor turning on the spot.)
      if(i&&turnBetween({x:Math.sin(headings[i-1]!),z:-Math.cos(headings[i-1]!)},f)**2>.1)off+=20;
      points.push(q);headings.push(headingFromDirection(f));lengths.push(i?lengths[i-1]!+Math.hypot(q.x-points[i-1]!.x,q.z-points[i-1]!.z):0);
      if(!bus)for(const [a,c] of [[half,wheel],[half,-wheel],[-half,wheel],[-half,-wheel]] as const)if(surfaceAt(this.location,q.x+f.x*a-f.z*c,q.z+f.z*a+f.x*c)?.kind!=='carriageway')off++;
    }
    if(bus)off+=this.busOff(points,headings,lengths,least-off);
    return {points,headings,lengths,off};
  }
  /** Two corners with a short piece of road between them, driven in one: from the lane before the first to the lane after the
   * second, by whichever curve keeps its wheels on the road and turns the least at once. */
  private curveOver(from:Leg,via:Leg,to:Leg,car:Pick<TrafficCar,'kind'>):Bend|null{
    const one=this.connector(from,via),two=this.connector(via,to);
    if(one.ring||one.inLane||two.ring||two.inLane)return null;
    const L=from.lengths.at(-1)!,M=to.lengths.at(-1)!,first=one.lengths.at(-1)!,middle=first+via.lengths.at(-1)!+two.lengths.at(-1)!;
    const lane=(leg:Leg,s:number)=>{const p=this.at(leg,s),l=laneAt(leg,s);return {x:p.x+p.dir.z*l,z:p.z-p.dir.x*l,dir:p.dir}};
    let best:Bend|null=null,least=Infinity;
    for(const reach of BENDS)for(const pull of [.3,.4,.55,.75]){
      const before=Math.min(reach,L/2),after=Math.min(reach,M/2),B=lane(from,L-before),A=lane(to,after),h=Math.hypot(A.x-B.x,A.z-B.z)*pull;
      const way=this.driven(B,{x:B.x+B.dir.x*h,z:B.z+B.dir.z*h},{x:A.x-A.dir.x*h,z:A.z-A.dir.z*h},A,car.kind);
      const sharpest=Math.max(...way.headings.slice(1).map((a,i)=>Math.abs(Math.atan2(Math.sin(a-way.headings[i]!),Math.cos(a-way.headings[i]!))))),cost=way.off+sharpest;
      if(cost<least){least=cost;best={...way,before,middle,after,first,signal:sideOf(turnBetween(endDir(from),startDir(via)))}}
    }
    return best;
  }

  /** The stretches of road two cars cannot pass on, each with its roads (the map draws one in pieces) and its length. */
  private singles?:Map<Road,{roads:Set<Road>;length:number}>;
  /** The same with the few metres of wider road at their ends, for the learner coming out: one waiting there stands in its way. Not those that
   * part, where nobody knows which way it comes out. */
  private learnerSingles?:Map<Road,Set<Road>>;
  /** Who is coming out this way along the single-track stretch this road belongs to, if this car is not on it yet and it is
   * short enough to see along. (Queues went in from both ends, met in the middle, and stood there for good.) Or the learner, on a drive of
   * its own (learnerComesThrough). */
  private throughSingle(d:Driver,road:Road):string|undefined{
    if(!this.singles){
      this.singles=new Map();
      const narrow=new Set([...this.roadNodes.keys()].filter(r=>!r.oneway&&roadHalfWidth(r)<SINGLE_TRACK));
      for(const first of narrow){
        if(this.singles.has(first))continue;
        const s={roads:new Set([first]),length:0};
        for(const r of s.roads){
          s.length+=roadLength(r);this.singles.set(r,s);
          for(const n of this.roadNodes.get(r)!)if(!this.nodes[n]!.junction)for(const e of [...this.ends[n]!,...this.comes[n]!])if(narrow.has(e.road))s.roads.add(e.road);
        }
      }
    }
    if(this.learnerComesThrough(d,road))return 'learner';
    const single=this.singles.get(road);
    if(!single||single.length>SEE_ALONG||single.roads.has(d.leg.road!))return undefined;
    const p=d.leg.points.at(-1)!;
    return this.drivers.find(o=>{
      if(o===d||!o.car.visible||o.car.parked||o.car.kind==='cycle'||!o.leg.road||!single.roads.has(o.leg.road))return false;
      const q=o.car.pose;
      return (p.x-q.position.x)*Math.sin(q.heading)-(p.z-q.position.z)*Math.cos(q.heading)>1;
    })?.car.id;
  }
  /**
   * Whether the learner, on a drive of its own, is coming out this way along the single-track stretch this road belongs to, however long. One after
   * another came in to meet it there, none could back out for those behind, and they stood nose to nose for seven minutes (Rothesay,
   * Gallowgate; Lairg, Laundry Road). Not a learner pulled up there.
   */
  private learnerComesThrough(d:Driver,road:Road):boolean{
    if(this.options.learnerWay||this.learnerIdle>=PULLED_UP)return false;
    if(!this.learnerSingles){
      this.learnerSingles=new Map();
      const at=(n:number)=>new Set([...this.ends[n]!,...this.comes[n]!].map(e=>e.road));
      for(const {roads} of new Set(this.singles!.values())){
        const nodes=new Set([...roads].flatMap(r=>this.roadNodes.get(r)!)),all=new Set(roads);
        if([...nodes].some(n=>[...at(n)].filter(r=>roads.has(r)).length>2))continue;
        for(const n of nodes)if(!this.nodes[n]!.junction){const others=[...at(n)].filter(r=>!roads.has(r));if(others.length===1&&!others[0]!.oneway&&roadLength(others[0]!)<SHORT_END)all.add(others[0]!)}
        for(const r of all)this.learnerSingles.set(r,all);
      }
    }
    const all=this.learnerSingles.get(road);
    if(!all||all.has(d.leg.road!))return false;
    const p=d.leg.points.at(-1)!,{position:l,heading:h}=this.options.learner().pose;
    return (p.x-l.x)*Math.sin(h)-(p.z-l.z)*Math.cos(h)>1&&[...all].some(r=>nearRoad(r,l.x,l.z,roadHalfWidth(r))&&sampleRoad(r,l.x,l.z).distance<roadHalfWidth(r));
  }
  /** Held by one standing in its way that waits for this one in turn, a while: the one with road behind it backs to make room. */
  private tangled(d:Driver,held:Driver|undefined,dt:number,least=ROOM_MADE):void{
    // (Not from nothing each time it is held up by something else for a moment.)
    const car=d.car;
    d.heldBy=held&&held.car.speed<.3&&car.speed<.3&&(!d.leg.road||!held.leg.road||this.waitsOn(held,car.id))?(d.heldBy??0)+dt
      // (One of a ring edging on a few centimetres has not got out of it.)
      :car.speed>1?0:Math.max(0,(d.heldBy??0)-dt/2);
    if(!held||d.heldBy<=MAKE_ROOM||held.backing||d.yieldTo||Math.max(d.gives??0,held.gives??0)>this.time)return;
    d.heldBy=0;d.tries=(d.tries??0)+1;
    // (Room made twice and still not by, two buses and a car on a small mini each in the next one's way: it slips by,
    // rather than stand there for good.)
    if(d.tries>2){d.tries=0;this.slipBy(d,held);return}
    // (Neither on a road with any of it behind: nobody backs round a roundabout. This one edges on, past it by centimetres.)
    // (The one in the way first; where that did not do, itself.)
    const backer=(d.tries===1?[held,d]:[d,held]).find(x=>x.leg.road&&x.s>BACK_ROOM||this.backsRound(x));
    if(!backer)d.waved=6;
    else if(!backer.yieldTo){
      const other=backer===d?held:d;
      // (For a long one side on to it, turning in where it stands: out of all of its turn, and there until it is round. Three metres back
      // and straight on again, the two met in the same place a second time.)
      const swings=isLong(other.car.kind)&&Math.abs(Math.cos(other.car.pose.heading-backer.car.pose.heading))<SIDE_ON;
      backer.backing={for:other.car.id,moved:0,least:swings?ACROSS_BACK:least};
    }
  }
  /** Two tangled on a junction where neither can back: the one in front slips by, and the other stands until it is clear. (Both
   * let go at once, they drove off side by side, one inside the other.) */
  private slipBy(d:Driver,o:Driver):void{
    if(d.stay||o.stay)return;
    const p=d.car.pose,q=o.car.pose,ahead=(q.position.x-p.position.x)*Math.sin(p.heading)-(q.position.z-p.position.z)*Math.cos(p.heading);
    // (Only with its way on clear for as far as it takes to be past: into a queue, it stood there inside the other.)
    const free=(x:Driver)=>!this.drivers.some(y=>y!==d&&y!==o&&y.car.visible&&this.alongWay(x,y.car.pose.position,30,x.car.halfWidth+y.car.halfWidth)-y.car.halfLength-x.car.halfLength<x.car.halfLength+d.car.halfLength+o.car.halfLength);
    const order=!o.leg.road&&ahead>0&&Math.cos(q.heading-p.heading)>.3?[o,d]:[d,o],by=order.find(x=>free(x)&&this.passes(x,x===d?o:d)),tight=(d.tight??0)+1,first=by??(tight>LOOSEN?order.find(free):undefined)??(tight>NO_ROOM?order[0]:undefined),other=first===d?o:d;
    // (But where it does not clear, all round a roundabout standing for each other, it goes.)
    if(!first){d.tight=tight;d.tries=2;return}
    d.tight=0;
    // (And waved on: it stood out its turn at the line, for one that waited behind it.)
    first.waved=Math.max(first.waved??0,6);
    first.slip=3;other.slip=0;other.stay={for:first,left:8};
  }
  /** Whether a car's way takes it right past another standing there, their sides in one another by centimetres at most: beside it at the
   * one line, a queue behind them (Bradford, Toller Lane), or a bus out and a car in at a corner (Basildon, Paycocke Road). */
  private passes(d:Driver,o:Driver):boolean{
    const {halfWidth,halfLength}=d.car,beside=d.lat-laneOn(d.leg,d.s),q=o.car.pose,them={id:o.car.id,cx:q.position.x,cz:q.position.z,heading:q.heading,halfW:o.car.halfWidth,halfD:o.car.halfLength},axle=halfLength*.6;
    for(let k=0;;k+=.5){
      const f=this.onWay(d,d.s+k+axle,beside),b=this.onWay(d,d.s+k-axle,beside),me={id:d.car.id,cx:(f.x+b.x)/2,cz:(f.z+b.z)/2,heading:Math.atan2(f.x-b.x,b.z-f.z),halfW:halfWidth,halfD:halfLength};
      const depth=boxesOverlap(me,them)?overlapDepth(me,them):0;
      if(depth>NEARLY_CLEAR)return false;
      if(k>halfLength+o.car.halfLength+4)return !depth;
    }
  }
  /** The one a car says it is held up by. */
  private heldUpBy(d:Driver):Driver|undefined{
    const by=d.why==='junction busy'?d.busyBy:/(?:blocked by|crossing|waiting for|behind|letting|facing) (\S+)/.exec(d.why??'')?.[1];
    return by===undefined?undefined:this.drivers.find(x=>x.car.id===by);
  }
  /** Whether a car waits for this one, or for one that does (three on a narrow bend, each waiting for the next, stood there). */
  /** Whether this one, standing, waits for that one in the end: through the learner's car, standing in the queue behind that one. Each waiting
   * for the other is no way out. (Without the learner in it: waitsOn.) */
  private comesRoundTo(d:Driver,id:string):boolean{
    let on:Driver|undefined=d,through=false;
    for(let k=0;k<ROUND_MOST&&on&&on.car.speed<.3;k++){
      const by=holderIn(on.why,on.busyBy),next=by===LEARNER?this.learnerBehind:by;
      through||=by===LEARNER;
      if(next===id)return through;
      on=next===undefined?undefined:this.drivers.find(x=>x.car.id===next&&x.car.visible);
    }
    return false;
  }
  /** Whether that one, standing, is one that waits for this one in the end: once it is, until it is on the move (this one off, the circle is no longer closed). */
  private standsForMe(d:Driver,o:Driver):boolean{
    const before=(d.goesBefore?.from===d.leg?d.goesBefore:d.goesBefore={from:d.leg,ids:new Set()}).ids,{id,speed}=o.car;
    if(speed>=.3)before.delete(id);
    else if(!before.has(id)&&d.waited>2&&this.comesRoundTo(o,d.car.id))before.add(id);
    return before.has(id);
  }
  private waitsOn(d:Driver,id:string):boolean{
    let on:Driver|undefined=d;
    for(let k=0;k<4&&on;k++){on=this.heldUpBy(on);if(on?.car.id===id)return true}
    return false;
  }

  /**
   * Whether one that stands cannot come on until this one has gone: it waits for the learner's car, or for another, and so on, to one
   * that waits for this one. (At a narrow place the first of those coming stood short of it for the learner; the learner stood behind
   * those ahead of it; and the first of them stood facing the one waiting, 71 s. Cumnock 3.) Asked only once this one has stood a while.
   */
  private holdsUp(d:Driver,o:Driver):boolean{
    if(!this.options.learnerWay||o.car.speed>.3||d.waited<HOLDS_AFTER)return false;
    let on:Driver|undefined=o,met=false;
    for(let k=0;k<HOLDS_CHAIN&&on;k++){
      if(/^(?:waiting for |letting )?learner\b/.test(on.why??'')){if(met)return false;met=true;on=this.beforeLearner()}
      else on=this.heldUpBy(on);
      if(on===d)return met;
    }
    return false;
  }
  /** Who stands in the way of the learner's standing car, the nearest along its way. */
  private beforeLearner():Driver|undefined{
    const way=this.options.learnerWay?.(),l=this.options.learner();
    if(!way||Math.abs(l.speed)>.3)return undefined;
    const by=this.drivers.filter(o=>o.car.visible&&o.car.speed<.3&&Math.hypot(o.car.pose.position.x-l.pose.position.x,o.car.pose.position.z-l.pose.position.z)<16),sums=routeSums(way.path);
    for(let s=way.s+2;by.length&&s<way.s+12;s+=1){
      const i=pieceAt(sums,s),a=way.path[i-1],b=way.path[i];
      if(!a||!b)return undefined;
      const l=Math.hypot(b.x-a.x,b.z-a.z)||1,k=(s-sums[i-1]!)/l,me={id:'learner',cx:a.x+(b.x-a.x)*k,cz:a.z+(b.z-a.z)*k,heading:Math.atan2(b.x-a.x,a.z-b.z),halfW:1.05,halfD:2.15};
      const o=by.find(o=>boxesOverlap(me,{id:o.car.id,cx:o.car.pose.position.x,cz:o.car.pose.position.z,heading:o.car.pose.heading,halfW:o.car.halfWidth,halfD:o.car.halfLength}));
      if(o)return o;
    }
    return undefined;
  }

  /**
   * Two or three on a small roundabout, each behind the next all the way round to the first: none is at the front of that queue, and
   * all stood there for good (Basildon, Paycocke Road). The one there longest goes, past those standing, never into one; if it finds no way the next has its go. (On it, all of them: with a road
   * behind it one could back.)
   */
  private unring():void{
    const ring=(d:Driver)=>{
      const all=[d];
      for(let o=this.heldUpBy(d);o&&o!==d;o=this.heldUpBy(o)){if(all.length>3)return null;all.push(o)}
      return this.heldUpBy(all.at(-1)!)===d&&all.every(o=>o.car.visible&&o.car.speed<.3&&o.waited>=6&&!o.out&&!o.leg.road&&o.why?.startsWith('behind'))?all:null;
    };
    for(const d of this.drivers){
      if(d.waited<6||!d.why?.startsWith('behind'))continue;
      const all=ring(d);if(!all)continue;
      const first=[...all].sort((a,b)=>(a.outs??0)-(b.outs??0)||b.waited-a.waited)[0]!;
      first.outs=(first.outs??0)+1;first.out=6;
    }
  }

  /**
   * A knot at a junction: every car at it has stood a while, each giving way to another (as at a busy mini-roundabout
   * where a bus going round cannot get by the car waiting to come on). As drivers do, the one waiting longest (one
   * already on it first) is waved on: it no longer gives way to those standing, only to moving traffic and what is
   * right in front of it.
   */
  private unknot(dt:Seconds):void{
    for(const d of this.drivers){if(d.waved)d.waved=Math.max(0,d.waved-dt);if(d.out)d.out=d.leg.road?0:Math.max(0,d.out-dt)}
    if(!this.drivers.some(d=>d.waited>=6))return;
    this.unring();
    for(const [k,n] of this.nodes.entries()){
      // (Junctions, side roads, and road ends three or more roads share: a crossroads or T-junction.)
      if(!n.junction&&!this.joins.has(k)&&new Set(this.ends[k]!.map(e=>e.road)).size<3)continue;
      // (The queues behind them, following, are not part of the knot.)
      const here=this.drivers.filter(d=>d.car.visible&&!((d.gives??0)>this.time)&&!d.why?.startsWith('behind')&&Math.hypot(d.car.pose.position.x-n.x,d.car.pose.position.z-n.z)<n.radius+14);
      if(here.length<2||here.some(d=>d.waved)||Math.max(...here.map(d=>d.waited))<6)continue;
      // (Something moving there: not a knot, unless two have stood a long while, waiting for each other as others go
      // by. Then only those standing.)
      const standing=here.filter(d=>d.car.speed<=.3);
      if(standing.length<here.length&&(standing.length<2||Math.max(...standing.map(d=>d.waited))<KNOT_WAIT))continue;
      const onIt=(d:Driver)=>!d.leg.road&&d.waited>=6;
      let pick:Driver|undefined=[...standing].sort((a,b)=>Number(onIt(b))-Number(onIt(a))||b.waited-a.waited)[0]!;
      // And the one it is held up by (and so on): that one may be able to drive away from it.
      for(let k=0;k<4&&pick&&!pick.waved&&!((pick.gives??0)>this.time);k++){
        pick.waved=6;
        pick=this.heldUpBy(pick);
      }
    }
  }

  /** The circles of everyday cars standing now: how long in all, and where each was when it was first seen. */
  private readonly circles=new Map<string,{held:number;seen:number;at:Map<Driver,Vec2>;gives?:Driver|undefined;first?:Driver;tried:Set<Driver>}>();
  /**
   * Everyday cars standing for each other in a circle: one is told to make way, once, and does it for good. (Left to themselves they took turns: one
   * back a metre or three, both on again, both waved on at once; the same two for 43 s at Oswestry 2, 42 s at Barnstaple 4, the learner in the queue.)
   * The one with the most road free behind it backs clear of the one that stands for it, its queue with it, and stays there until that one is by; where it
   * cannot after all, or that did not do, the next. Each once: then they are left to get out of it as they can (one slips by: slipBy).
   */
  private settle(dt:Seconds):void{
    const by=new Map(this.drivers.filter(d=>d.car.visible).map(d=>[d.car.id,d])),stands=(d:Driver)=>d.car.speed<.3;
    const holder=(id:string)=>{const d=by.get(id);return d&&stands(d)?holderIn(d.why,d.busyBy):undefined},done=new Set<string>();
    for(const d of by.values()){
      if(d.waited<1&&!d.backing||done.has(d.car.id)||!holder(d.car.id))continue;
      const ids=circleOf(d.car.id,holder);
      ids?.forEach(id=>done.add(id));
      // (One through the learner is another matter; and one with a road user of the route's own in it, or somebody gone.)
      if(!ids||ids.includes(LEARNER)||ids.some(id=>!by.has(id)))continue;
      const ring=ids.map(id=>by.get(id)!);
      // (Nor with one backing off the learner's way in it: that has a rule of its own.)
      if(ring.some(offLearnersWay))continue;
      const key=[...ids].sort().join();
      const c=this.circles.get(key)??{held:0,seen:this.time,tried:new Set<Driver>(),at:new Map(ring.map(x=>[x,{x:x.car.pose.position.x,z:x.car.pose.position.z}]))};
      this.circles.set(key,c);c.held+=dt;c.seen=this.time;
      // (Told to, and it could not, or not far enough.)
      if(c.gives&&!c.gives.backing&&!c.gives.yieldTo?.across){c.gives.gives=0;c.gives=undefined;c.held=Math.max(c.held,CIRCLE_HELD)}
      if(c.held<CIRCLE_HELD||ring.some(x=>(x.gives??0)>this.time))continue;
      // (Who stands for each: the one before it.)
      const free=ring.map((x,i)=>{const queue=this.queueOf(x,ring);return {x,queue,first:ring[(i+ring.length-1)%ring.length]!,room:c.tried.has(x)?0:Math.min(this.freeBack(x,queue),...queue.map((q,k)=>this.freeBack(q,queue.slice(k+1))))}})
        .filter(q=>q.room>ACROSS_BACK).sort((a,b)=>Number(isLong(a.x.car.kind))-Number(isLong(b.x.car.kind))||a.queue.length-b.queue.length||b.room-a.room)[0];
      c.held=CIRCLE_HELD-CIRCLE_AGAIN;
      if(!free)continue;
      const {x,queue,first}=free;
      for(const o of [...ring,...queue]){o.backing=undefined;o.yieldTo=undefined;o.heldBy=0}
      x.backing={for:first.car.id,moved:0,least:ACROSS_BACK};x.waved=0;x.gives=this.time+CIRCLE_AGAIN;c.gives=x;c.first=first;c.tried.add(x);
      queue.forEach((q,k)=>{q.backing={for:(queue[k-1]??x).car.id,moved:0,extra:1}});
      first.waved=Math.max(first.waved??0,6);
    }
    for(const [key,c] of this.circles){
      // (Back out of its way: on with that one, waved on at first for as long as it takes to begin to.)
      if(c.first&&c.gives?.yieldTo?.across){c.first.waved=Math.max(c.first.waved??0,6);delete c.first}
      if(this.time-c.seen>CIRCLE_OVER||[...c.at].some(([x,p])=>!c.tried.has(x)&&(!x.car.visible||Math.hypot(x.car.pose.position.x-p.x,x.car.pose.position.z-p.z)>CIRCLE_LEFT)))this.circles.delete(key);
    }
  }
  /** Those standing right behind a car, one behind the other. */
  private queueOf(d:Driver,not:readonly Driver[]):Driver[]{
    const queue:Driver[]=[];
    for(let on:Driver|undefined=d;on&&queue.length<QUEUE_MOST;){
      const id:string=on.car.id,next:Driver|undefined=this.drivers.find(o=>o.car.visible&&o.why===`behind ${id}`&&o.car.speed<.3&&!offLearnersWay(o)&&!not.includes(o)&&!queue.includes(o)&&this.gapBehind(on!,o)<QUEUE_CLOSE);
      if(next)queue.push(next);
      on=next;
    }
    return queue;
  }
  /** How far behind a car another is, bumper to bumper, straight back (metres); Infinity: not behind it. */
  private gapBehind(d:Driver,o:{car:{pose:Pose;halfLength:number}}):number{
    const p=d.car.pose.position,q=o.car.pose.position,fx=Math.sin(d.car.pose.heading),fz=-Math.cos(d.car.pose.heading),dx=q.x-p.x,dz=q.z-p.z,back=-(dx*fx+dz*fz);
    // (One beside it, its middle a little further back, is not in its way.)
    const gap=back-o.car.halfLength-d.car.halfLength;
    return gap>-1&&Math.abs(dx*fz-dz*fx)<2.4?gap:Infinity;
  }
  /** How far a car can back along its road (metres, up to 15) before it is held up or in touch with something; those of its queue back too. */
  private freeBack(d:Driver,queue:readonly Driver[]):number{
    if(!d.leg.road)return 0;
    const box=(p:Pose,o:{halfWidth:number;halfLength:number}):Box=>({id:'',cx:p.position.x,cz:p.position.z,heading:p.heading,halfW:o.halfWidth,halfD:o.halfLength});
    const {halfWidth,halfLength}=d.car,l=this.options.learner().pose,others=this.drivers.filter(o=>o!==d&&o.car.visible&&!queue.includes(o));
    let most=Math.min(15,d.s>ACROSS_BACK||!this.backsRound(d)?d.s:ACROSS_BACK+1,this.gapBehind(d,{car:{pose:l,halfLength:HALF_LENGTH}})-3);
    for(const o of others)most=Math.min(most,this.gapBehind(d,o)-1.5);
    const boxes=[...others.map(o=>box(o.car.pose,o.car)),...this.parkedBy(d).map((q):Box=>({id:'parked',cx:q.x,cz:q.z,heading:q.heading??0,halfW:q.halfWidth??.9,halfD:q.halfLength??2.2})),box(l,{halfWidth:.9,halfLength:HALF_LENGTH})],beside=d.lat-laneOn(d.leg,d.s),axle=halfLength*.6;
    for(let k=1;k<=Math.min(most,d.s-axle);k++){
      const f=this.onWay(d,d.s-k+axle,beside),b=this.onWay(d,d.s-k-axle,beside),me:Box={id:d.car.id,cx:(f.x+b.x)/2,cz:(f.z+b.z)/2,heading:Math.atan2(f.x-b.x,b.z-f.z),halfW:halfWidth,halfD:halfLength};
      if(boxes.some(o=>boxesOverlap(me,o)&&overlapDepth(me,o)>overlapDepth(box(d.car.pose,d.car),o)+.02))return k-1;
    }
    return most;
  }

  fixedUpdate(dt:Seconds):void{
    const learner=this.options.learner();
    this.time+=dt;
    this.afresh();
    // (Looked for as the drive begins, not in the middle of it.)
    if(!this.options.careful)void this.openCrossings;
    this.updateLearnerOn(learner,dt);
    {
      const lp=learner.pose.position,a=this.learnerAnchor;
      if(!a||Math.hypot(lp.x-a.x,lp.z-a.z)>3){this.learnerAnchor={x:lp.x,z:lp.z};this.learnerIdle=0}else this.learnerIdle+=dt;
      // (Standing at a junction kept clear, the learner is waiting its turn there, not stuck: never gone round.)
      if(this.inQuiet(lp))this.learnerIdle=0;
    }
    this.castAway(learner);this.cast(learner);
    this.settle(dt);
    this.unknot(dt);
    const planned=this.options.learnerWay?.()??null;
    this.narrow.step(planned&&{...planned,speed:Math.abs(learner.speed)},dt);
    this.learnerAtWorks(learner,planned?.s??0);
    // The learner held up where it should be: at lights not at green (up to 40 m before the line, facing it), or behind a
    // vehicle close ahead going its way. Never gone round, as a car standing in the road would be: queued behind.
    const lp0=learner.pose.position,lf={x:Math.sin(learner.pose.heading),z:-Math.cos(learner.pose.heading)};
    const ahead0=(x:number,z:number,reach:number,width:number)=>{const dx=x-lp0.x,dz=z-lp0.z,a=dx*lf.x+dz*lf.z;return a>0&&a<reach&&Math.abs(dx*lf.z-dz*lf.x)<width};
    const reds=this.lights.filter(st=>st.state!=='green'&&Math.cos(st.heading-learner.pose.heading)>.8&&ahead0(st.lane.x,st.lane.z,40,2.5)),atRed=reds.length>0;
    const junctionNext=()=>this.nodes.some(n=>n.junction&&ahead0(n.x,n.z,n.radius+15,6));
    const held=atRed
      // (Not one driving off, having just come by it: the next one, on its way round too, would turn back in behind it.)
      ||this.drivers.some(o=>o.car.visible&&o.car.speed<1.5&&Math.cos(o.car.pose.heading-learner.pose.heading)>.7&&ahead0(o.car.pose.position.x,o.car.pose.position.z,15,1.8)&&!ahead0(o.car.pose.position.x,o.car.pose.position.z,2,1.8))
      // (Or its turn at roadworks.)
      ||!!this.atWorks?.waits;
    // (The nearest of those: who waits for the learner waits for that one, and for whoever that waits for.)
    this.learnerBehind=undefined;
    if(planned&&!atRed&&Math.abs(learner.speed)<.3&&this.learnerIdle>STANDS_BEHIND){
      let near=BEHIND_WITHIN;
      for(const {car:c} of this.drivers){
        const p=c.pose.position,on=(p.x-lp0.x)*lf.x+(p.z-lp0.z)*lf.z;
        if(c.visible&&c.speed<.3&&on>2&&on<near&&Math.cos(c.pose.heading-learner.pose.heading)>.7&&ahead0(p.x,p.z,near,1.8+c.halfWidth/2)){near=on;this.learnerBehind=c.id}
      }
    }
    // (Or waiting its turn at a junction kept clear; or, careful, at any junction just ahead of it.)
    const kept=this.inQuiet(lp0);
    this.learnerQueued=held||kept||!!this.options.careful&&junctionNext();
    // (Pulled up at the kerb where the road is kept clear, no junction ahead of it, it waits for nobody: a bus come up behind it stood there,
    // and the cyclist it was to see go by behind the bus. Basildon 1, Christopher Martin Road: 55 s.)
    this.learnerParks=kept&&!held&&!!planned&&!junctionNext();
    if(!this.options.learnerWay)this.clearJam(learner,lf,atRed,dt,Math.min(...reds.map(st=>(st.lane.x-lp0.x)*lf.x+(st.lane.z-lp0.z)*lf.z)));
    for(const [i,d] of this.drivers.entries()){
      const car=d.car;
      if(!car.visible){if(this.rand()<.02&&(car.kind==='car'||!this.takenFor(car)))this.drivers[i]=this.spawn(d,i);continue}
      if(d.rail&&this.onRail(d,dt,learner))continue;
      const pos=car.pose.position,fwd={x:Math.sin(car.pose.heading),z:-Math.cos(car.pose.heading)};
      // (In a circle, however it came to be there: waved on into one, or leading the learner, it was never looked at again, and one
      // only going by kept "go" from being asked. Pembroke Dock 2, the Ferry Road roundabout.)
      const within=!!this.options.ways&&this.inQuiet(pos);
      if(within||d.goes!==undefined){
        d.goesAge=(d.goesAge??0)+dt;
        if(within)this.goesOn(d,learner);
        else if(d.goesAge>1)d.goes=undefined;
      }
      // A junction kept clear just ahead (one this car is not already in): it waits short of it until it is released,
      // unless it is going the learner's way ahead of it (it leads the learner through, so is no part of the picture).
      let quietAt=Infinity;
      // (Nor where the learner waits for it to come out of a narrow place: it goes, and the learner after it.)
      if(planned&&this.narrow.learnerWaitsFor(car.id))d.letOut=LET_OUT;
      else if(d.letOut)d.letOut=Math.max(0,d.letOut-dt);
      let ownWhy='';
      if(this.options.moments&&!d.backing&&!d.letOut&&this.inQuiet(pos)&&d.leg.road&&!(planned&&this.onItsWay(car.pose,planned))&&!this.goesOn(d,learner)){
        const line=this.toOwnLine(d.leg,d.s,car);if(line){quietAt=line.at+.4;ownWhy=line.why}
      }
      // (Stopping for one, a little over its edge already: it stops, as it was about to. Seen late, it rolled in by a hand's width at 7 mph, was held by
      // nothing any more, and drove on into the picture at 24. Bury (Manchester) 1, Bell Lane. Not one
      // the learner has come up behind, nor one at the mouth of the junction already, where one turning right waits for it to come: Barnstaple 1.)
      const rolled=d.over;d.over=undefined;
      if(rolled!==undefined&&within&&d.goes==='meets'&&rolled<OVER_EDGE&&!!d.leg.road&&d.leg.lengths.at(-1)!-d.s>AT_MOUTH&&this.options.keepClear&&!d.backing&&!d.letOut&&!this.leadsLearner(car.pose,learner)&&!(planned&&this.onItsWay(car.pose,planned))){d.over=rolled+car.speed*dt;quietAt=Math.min(quietAt,0)}
      if(this.options.keepClear&&!d.backing&&!d.letOut&&!this.inQuiet(pos)){
        const toQuiet=this.leadsLearner(car.pose,learner)||planned&&this.onItsWay(car.pose,planned)?Infinity:this.toQuiet(d,QUIET_LOOKAHEAD);
        if(toQuiet<QUIET_LOOKAHEAD&&!this.goesOn(d,learner)){
          quietAt=toQuiet;d.over=0;const line=this.toOwnLine(d.leg,d.s,car);
          if(line&&line.at>toQuiet){quietAt=line.at+.4;ownWhy=line.why}
        }
      }
      // (Coming out of a side road on to the learner's way to a parked van, just ahead of the learner: it gives way until the learner is by.)
      // (Stood at its own line first it was "going" from there, and came out 40 m ahead of the learner: not until it has waited, or is over the line.)
      d.letsBy=false;
      if(planned?.meets!==undefined&&d.leg.road&&d.upcoming?.road&&!d.backing&&d.waitedOut!==d.leg&&this.aheadToMeet(d.upcoming.road,d.upcoming.dir)&&!this.aheadToMeet(d.leg.road,d.leg.dir)){
        const m=this.mouths.get(`${d.leg.road.id}|${d.leg.dir>0?1:0}`),line=m?d.leg.lengths.at(-1)!-d.s-Math.abs((d.leg.endAlong??0)-m.lineAlong):0;
        if(m&&(d.atLine==='going'?line-car.halfLength>car.speed*car.speed/(2*BRAKE):line>car.halfLength-.5)&&this.onWayAhead(m.point,OUT_AHEAD)){
          d.letsBy=true;d.atLine=d.atLine==='going'?undefined:d.atLine;
          if(line<quietAt){quietAt=line+.4;ownWhy='giving way'}
          if(d.waited>=OUT_AFTER){d.waitedOut=d.leg;d.letsBy=false}
        }
      }
      const place=d.turn=this.narrowTurn(d,pos,fwd,()=>{
        // (Kept short of a junction, or by lights not at green.)
        let at=quietAt;
        for(const st of this.lights){
          if(st.state==='green'||Math.cos(st.heading-car.pose.heading)<.8)continue;
          const dx=st.lane.x-pos.x,dz=st.lane.z-pos.z,along=dx*fwd.x+dz*fwd.z;
          if(along>0&&along<70&&Math.abs(dx*fwd.z-dz*fwd.x)<4)at=Math.min(at,along);
        }
        return at;
      });
      if(planned&&car.kind==='cycle')this.leadLong(d,learner,planned,dt);
      // (Beside the learner's car already, there is no more room to make: it stands, on its side, for that one to go by. Backing again, it
      // came out from beside a parked car to .32 m from the learner's: Hastings Ore 1, Preston 1.)
      if(d.backing?.for==='learner'&&!d.backing.askew&&this.besideLearner(d,learner)){
        if(!planned&&!this.options.careful&&this.learnerRunsInto(d,learner))d.backing.askew=true;
        else{d.backing=undefined;d.yieldTo={for:'learner',waited:0,madeDo:true};car.speed=0}
      }
      if(d.backing){this.backUp(d,learner,dt);continue}
      // What is ahead in this car's path (a box 3.8 m wide, 40 m long): traffic going the same way, and the learner.
      let gap=Infinity;
      let why='';
      // What is nearest ahead: how fast it is going this way, and whether it is a car followed (a closer gap).
      let leadSpeed=0,following=false;
      const ahead=(x:number,z:number,len:number,what='traffic',speed=0)=>{
        const dx=x-pos.x,dz=z-pos.z,along=dx*fwd.x+dz*fwd.z,side=Math.abs(dx*fwd.z-dz*fwd.x);
        if(along>0&&along<40&&side<car.halfWidth+1.15&&along-len-car.halfLength<gap){gap=along-len-car.halfLength;why=what;leadSpeed=Math.max(0,speed);following=what.startsWith('behind')}
      };
      // (`edge`: the side of it nearer the middle of the road, across the road.)
      const oncoming:Array<{along:number;stood?:boolean;edge?:number;blocks?:boolean}>=[];
      const ringLeg=!!d.leg.ring;
      // Meeting a car out past parked cars on a narrow street: the one in its lane tucks in to its kerb and waits
      // (tuck); the one out passing squeezes by, closer to the parked cars (tight).
      let tuck=false,tight=false,blocked=false;
      // On or at a junction (going round a roundabout, or waiting at its edge): passing parked cars is not what is going on.
      const atJunction=(x:Driver)=>{
        if(!x.leg.road)return true;
        const n=x.leg.endNode>=0?this.nodes[x.leg.endNode]!:null;
        return !!n?.junction&&Math.hypot(x.car.pose.position.x-n.x,x.car.pose.position.z-n.z)<n.radius+10;
      };
      for(const o of this.drivers){
        if(o===d||!o.car.visible)continue;
        const op=o.car.pose.position;
        if(d.through!==o&&(Math.abs(op.x-pos.x)>FAR_OFF||Math.abs(op.z-pos.z)>FAR_OFF))continue;
        const ofx=Math.sin(o.car.pose.heading),ofz=-Math.cos(o.car.pose.heading);
        // Two cars tangled together (met in a junction, each waiting for the other): the first of them drives on
        // out of it, as if it had been waved through; the other waits until it has gone.
        const apart=Math.hypot(op.x-pos.x,op.z-pos.z);
        if(d.through===o&&apart>car.halfLength+o.car.halfLength+2)d.through=undefined;
        if(!d.through&&d.waited>3&&o.waited>3&&o.car.speed<.3&&o.through!==d&&this.drivers.indexOf(o)>i&&apart<car.halfLength+o.car.halfLength+.5)d.through=o;
        // (Nor for one that stands while this one slips by it.)
        if(d.through===o||d.out&&o.car.speed<.3&&apart<car.halfLength+o.car.halfLength+RING_ROOM||o.stay?.for===d)continue;
        const facing=fwd.x*ofx+fwd.z*ofz;
        // Going round any roundabout: only what is on its own way round matters, whichever way it points. (A straight box
        // ahead, on the curve, points at each car waiting at a way in, one after another: this one stopped for it, it
        // waited for this one, and nobody could go.)
        if(!d.leg.road&&(ringLeg||d.leg.inLane)&&(facing<=.3||!ringLeg)){
          if(apart>30)continue;
          if(!o.leg.road){
            const k=this.alongWay(d,op,30,car.halfWidth+o.car.halfWidth+.6);
            if(k<Infinity&&k-o.car.halfLength-car.halfLength<gap){gap=k-o.car.halfLength-car.halfLength;why=`behind ${o.car.id}`;leadSpeed=o.car.speed;following=true}
          }
          else for(const e of [0,o.car.halfLength-.4,.4-o.car.halfLength]){
            const k=this.alongWay(d,{x:op.x+ofx*e,z:op.z+ofz*e},20,car.halfWidth+o.car.halfWidth+.15)-car.halfLength-1;
            // (Off the roundabout ahead of it, or coming on: followed as far as it is going this car's way.)
            if(k<gap){gap=k;why=`${facing>.3?'behind':'crossing'} ${o.car.id}`;leadSpeed=Math.max(0,o.car.speed*facing);following=true}
          }
          continue;
        }
        // Round a bigger roundabout, in lanes: followed only if it is on this car's way (a straight box ahead takes in
        // the next lane on the curve).
        if(facing>.3&&ringLeg){
          // (Wide enough to see one part way across into this lane, moving out to its exit: the next lane's middle is
          // over 3 m off.)
          // (One standing in the next lane to let this one by is not on its way across: each waited for the other for good. Burton
          // upon Trent.)
          const lets=o.car.speed<.3&&o.why===`letting ${car.id} by`;
          const k=this.alongWay(d,op,40,car.halfWidth+o.car.halfWidth+(lets?.1:.8));
          if(k<Infinity&&k-o.car.halfLength-car.halfLength<gap){gap=k-o.car.halfLength-car.halfLength;why=`behind ${o.car.id}`;leadSpeed=Math.max(0,o.car.speed*facing);following=true}
        }
        else if(facing>.3){
          // Following: unless both have been waiting a long time (a knot at a junction), then only the nose-to-tail gap counts.
          if(d.waited<8||o.car.speed>.3){
            ahead(op.x,op.z,o.car.halfLength,`behind ${o.car.id}`,o.car.speed*facing);
            // And its back (round a bend the middle of a long bus is off to one side: its back is what is followed).
            ahead(op.x-ofx*(o.car.halfLength-.5),op.z-ofz*(o.car.halfLength-.5),.5,`behind ${o.car.id}`,o.car.speed*facing);
          }
          else{const dx=op.x-pos.x,dz=op.z-pos.z;if(dx*fwd.x+dz*fwd.z<o.car.halfLength+car.halfLength+1.5)ahead(op.x,op.z,o.car.halfLength,`behind ${o.car.id}`)}
        }
        // Across the road ahead (turning in or out of a side road): stop for it if it is moving, or if it is waiting
        // and has the turn first (two cars waiting for each other take turns, by their order), or is right in front.
        else if(this.turnsClearOf(d,o))continue;
        else if(facing>=-.5){
          const dx=op.x-pos.x,dz=op.z-pos.z,close=Math.hypot(dx,dz)<car.halfLength+o.car.halfLength+1;
          const first=this.drivers.indexOf(o)<i;
          if(o.car.speed>.3||(!d.waved&&(close||d.waited<2||(first&&d.waited<8))))ahead(op.x,op.z,o.car.halfLength*.6+1,`crossing ${o.car.id}`);
        }
        else if(facing<-.5){
          const dx=op.x-pos.x,dz=op.z-pos.z,along=dx*fwd.x+dz*fwd.z,side=Math.abs(dx*fwd.z-dz*fwd.x);
          // (Its turn through a narrow place, or in it: those coming wait short of it, where there is room for both.)
          if(place.going&&!this.narrow.together(place,o.car.id))continue;
          // (Not one standing tucked in, waiting for another to come through: it is not coming.)
          if(along>0&&along<40&&side<4&&!(o.car.speed<.3&&/^(waiting for|letting|backing)/.test(o.why??'')))oncoming.push({along,stood:o.car.speed<.3&&o.waited>NOT_COMING,edge:d.lat+dx*fwd.z-dz*fwd.x-o.car.halfWidth});
          const narrow=!atJunction(d)&&!atJunction(o);
          const oOut=narrow&&o.lat<o.leg.lane-.4,meOut=narrow&&d.lat<d.leg.lane-.4,near=along>0&&along<40&&side<car.halfWidth+o.car.halfWidth+.8;
          // Out past parked cars with it coming: carry on by it (it tucks in), stopping only while there is no room.
          // (Nor for one that stands letting it by, or waiting for it, a way off yet: it goes round what it is out for first.)
          // (Nor for one standing until those behind this one have gone, clear of its way: past it.)
          if(d.goesBy===o&&(along<0||o.car.speed>.3||!this.clearOf(d,o,20)))d.goesBy=undefined;
          else if(d.goesBy!==o&&along>0&&along<20&&side<1.5&&!meOut&&!oOut&&o.turn?.who&&o.car.speed<.3&&this.holdsUp(d,o)&&this.clearOf(d,o,20))d.goesBy=o;
          const forMe=o.car.speed<.3&&(d.goesBy===o||o.yieldTo?.for===car.id||o.why===`waiting for ${car.id}`);
          if(meOut&&!oOut&&near){tight=true;if(!(forMe&&along>car.halfLength+o.car.halfLength+6)&&side<car.halfWidth+o.car.halfWidth+.05){const on=oncoming.at(-1);if(on?.along===along)on.blocks=true;else blocked=true;ahead(op.x,op.z,o.car.halfLength+1.5,`facing ${o.car.id}`)}}
          // In this lane with it coming out past parked cars: tuck in and wait well back for it.
          // (One standing out there a while, or in a queue, is not coming: up to it, as round the learner it may be held up behind.)
          else if(oOut&&!meOut&&near){tuck=true;ahead(op.x,op.z,o.car.halfLength+(o.car.speed<.3&&(o.waited>NOT_COMING||!!o.why?.startsWith('behind '))?0:9),`waiting for ${o.car.id}`)}
          // Nose to nose in the same strip of road (a narrow street): stop well short.
          // (Waved on out of a knot, or the other tucked in letting it by: not for one standing still, which it goes past.)
          // (Nor, coming up to a bend or a turn, one standing in the other lane past it: straight ahead, but not on its way.)
          else if(side<1.5&&!(forMe||(d.waved||this.pastTurn(d,o))&&o.car.speed<.3||this.apart(d,o)))ahead(op.x,op.z,o.car.halfLength+3,`facing ${o.car.id}`);
          // Coming out past parked cars on its side towards this one (this one still in its lane): wait well back,
          // so it can pass them and pull back in before the two meet.
          else if(narrow&&o.lat<o.leg.lane-.4&&d.lat>d.leg.lane-.4&&side<car.halfWidth+o.car.halfWidth+.6)ahead(op.x,op.z,o.car.halfLength+9,`waiting for ${o.car.id}`);
        }
      }
      // (Not stopped for in a narrow place, where it would stand in everyone's way: on out of it.)
      if(quietAt<Infinity&&!(place.going&&quietAt<place.out+2*car.halfLength)){
        const room=quietAt-car.halfLength-1;
        if(room<gap){gap=Math.max(0,room);why=ownWhy||'junction kept clear';leadSpeed=0;following=false}
      }
      // A scenario's own road users: followed when going this way; otherwise waited for while across the way.
      for(const o of this.others){
        const op=o.pose.position,facing=Math.cos(o.pose.heading-car.pose.heading);
        if(Math.hypot(op.x-pos.x,op.z-pos.z)>45)continue;
        // (Not one standing beside its way, not in it: someone waiting at the kerb to cross, who goes when the learner
        // comes; waited for, it would be waiting for this car, and the learner behind it for both.)
        // (Someone on foot dawdling there, eased to meet the learner, is as good as waiting.)
        if(o.speed<(o.halfLength<.5?.5:.1)&&Math.abs((op.x-pos.x)*fwd.z-(op.z-pos.z)*fwd.x)>car.halfWidth+.6)continue;
        // (Nor someone on foot standing straight ahead, off its way round the bend: South Yardley 1, Pierce Avenue, 240 s.)
        if(o.halfLength<.5&&o.speed<.5&&this.goesClearOf(d,op,car.halfWidth+.6))continue;
        // (Nor, after a while, one standing at a junction's mouth, waiting for the learner to come: it is gone by, as a
        // parked car is, kept from touching it below.)
        if(o.speed<.1&&d.waited>OTHER_STANDING&&facing<=.3)continue;
        if(facing>.3){
          ahead(op.x,op.z,o.halfLength,`behind ${o.id}`,o.speed*facing);
          // (And along this car's way as it will go, wide enough to take in one keeping to its own line a little off this
          // car's, on a bend or out from the kerb: the straight box ahead loses it, and the two close up where the
          // lines meet again.)
          const k=this.alongWay(d,op,40,car.halfWidth+(o.halfLength>1?.9:.3)+.5);
          if(k<Infinity&&k-o.halfLength-car.halfLength<gap){gap=k-o.halfLength-car.halfLength;why=`behind ${o.id}`;leadSpeed=Math.max(0,o.speed*facing);following=true}
        }
        else ahead(op.x,op.z,o.halfLength+1,`crossing ${o.id}`);
      }
      // A scenario's own road user on the move, its way across this car's ahead (at a junction or not, as mapped): where
      // the two would meet within a few seconds, this car stops short of its way. (They keep to their paths and give way
      // to no one but the learner; this car gives way to them, as to the learner.)
      // (And for the learner coming to a crossroads with no line on either road.)
      const across=!planned&&!this.options.careful&&this.learnerAcross(d,learner,fwd);
      for(const o of across?[...this.others,{id:'learner',pose:learner.pose,speed:learner.speed,halfLength:2.15}]:this.others){
        if(o.speed<.3)continue;
        const op=o.pose.position,gx=Math.sin(o.pose.heading),gz=-Math.cos(o.pose.heading);
        const cross=fwd.x*gz-fwd.z*gx;
        if(Math.abs(cross)<.35||Math.hypot(op.x-pos.x,op.z-pos.z)>70)continue;
        // Where the two straight ways meet: t along this car's, u along the other's.
        const rx=op.x-pos.x,rz=op.z-pos.z,t=(rx*gz-rz*gx)/cross,u=(rx*fwd.z-rz*fwd.x)/cross;
        // (Not one behind this car going much its way, its line a little off this one's after a turn: that one follows
        // this car. Stopped for, this car stood in front of it and was run into: Brentwood 2, Mascalls Lane.)
        if(rx*fwd.x+rz*fwd.z<0&&Math.cos(o.pose.heading-car.pose.heading)>.5)continue;
        const clear=o.halfLength+car.halfWidth+1;
        if(t<car.halfLength||t>50||u<-clear||u>60)continue;
        const mine=(t-car.halfLength)/Math.max(car.speed,1),theirs=(u-clear)/o.speed,gone=(u+clear)/o.speed;
        // (Through well before it comes, or it gone by before this car gets there: no matter.)
        if(theirs>mine+2.5||gone<mine-.5)continue;
        // (Its nose a metre and more short of the other's side, however the ways cross.)
        const at=t-car.halfLength-Math.min(6,((o.halfLength>1?.9:.3)+1.2)/Math.abs(cross));
        if(at<gap){gap=Math.max(0,at);why=`crossing ${o.id}`;leadSpeed=0;following=false}
      }
      // (And by the ways they go, not straight on from where each points now: one crossing its road at a slant to pull up on
      // the other side came at it nearly head on: Brentwood 2.)
      if(this.options.careful)for(const o of this.others){
        if(o.halfLength<.5)continue;
        // (On its way already: no further.)
        const at=Math.max(0,this.meetsWay(d,o)-2);
        if(at+GAP<gap){gap=at+GAP;why=`crossing ${o.id}`;leadSpeed=0;following=false}
      }
      // Careful: never closing in on the learner at an angle (merging alongside it at a junction): stopped short where
      // this car, a little further on, would come within a hand's width of it.
      // (Nor for a learner set down against it, or run into it: on out of that. Stood there, it held up all behind it.)
      const against=Math.hypot(learner.pose.position.x-pos.x,learner.pose.position.z-pos.z)<car.halfLength+3&&boxesOverlap({id:car.id,cx:pos.x,cz:pos.z,heading:car.pose.heading,halfW:car.halfWidth,halfD:car.halfLength},
        {id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15});
      const wavedOn=(d.wavedByLearner??0)>0||against;
      d.leaves=false;
      if((d.wavedByLearner??0)>0)d.wavedByLearner=d.wavedByLearner!-dt;
      if(this.options.careful&&Math.hypot(learner.pose.position.x-pos.x,learner.pose.position.z-pos.z)<12){
        // (More room from a learner standing still: one turning past its corner keeps well clear of it.)
        // (Meeting it on its planned way, where there is room for both (narrowPlaces.ts): by it as cars pass in a street.)
        const pad=wavedOn?.15:planned&&Math.cos(learner.pose.heading-car.pose.heading)<-.7?.2:learner.speed<.3?.7:.45;
        // (Along its own way, round a bend or a roundabout as it will go, not straight on from where it points now.)
        const me=(k:number)=>{
          // (And over as its lane goes there: where a one-way half runs into a two-way road, both ways pinch in and its lane moves over. As far over
          // as here, it was in the learner's car, and stood there letting it by, the learner waiting for it, 40 s: Bristol Kingswood 5, Station Road Link.)
          const s=Math.min(d.leg.lengths.at(-1)!,d.s+k),q=this.wayAt(d,s),lat=d.lat+(d.leg.road?Math.max(0,laneAt(d.leg,s)-laneAt(d.leg,d.s)):0);
          return {id:car.id,cx:q.x+q.dir.z*lat,cz:q.z-q.dir.x*lat,heading:headingFromDirection(q.dir),halfW:car.halfWidth+pad,halfD:car.halfLength+pad};
        };
        const them={id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15};
        // (Stood just past the learner standing beside it, going the same way: a little further on is clear of it, so on it goes. Each
        // stood for the other, 44 s: South Yardley 1.)
        // (Round a turn too, where its body, as it will swing, keeps clear all the way: a bus going on to a roundabout from the lane beside the
        // learner's, whose way went where it stood. Each stood for the other, 41 s: Durham 3, the Browney Lane roundabout.)
        const clearOn=()=>[.5,1,1.5,2,3].every(k=>{const q=this.bodyAt(d,Math.min(d.leg.lengths.at(-1)!,d.s+k),d.lat);
          return !boxesOverlap({id:car.id,cx:q.x,cz:q.z,heading:headingFromDirection(q.dir),halfW:car.halfWidth+ROUND_PADS[0],halfD:car.halfLength+ROUND_PADS[0]},them)});
        d.leaves=car.speed<CRAWL&&learner.speed<.3&&Math.cos(them.heading-car.pose.heading)>.9&&
          (them.cx-pos.x)*Math.sin(car.pose.heading)-(them.cz-pos.z)*Math.cos(car.pose.heading)<-(car.halfLength+them.halfD)*PASSED&&(d.leg.road?![1.5,3].some(k=>boxesOverlap(me(k),them)):!boxesOverlap(me(3),them)&&clearOn()&&'round');
        if(!d.leaves)for(const k of [.5,1.5,3])if(boxesOverlap(me(k),them)){if(k-.5<gap){gap=Math.max(0,k-.5);why='learner';leadSpeed=0;following=false}break}
        // (Coming over into the learner's lane, where two run into one: seen from as far off as it takes to stop, and where the learner will be by then. Looked
        // for 3 m on only, it was beside the learner's car before it stood, .24 m off: Bradford Thornbury 3, Leeds Road; Chichester 2, the slip road.)
        // (Not for one straight behind the learner, which follows it, nor with the learner coming up behind: on a roundabout it stopped for that. Monmouth 1.)
        const rx=them.cx-pos.x,rz=them.cz-pos.z;
        if(!d.leaves&&!against&&Math.cos(them.heading-car.pose.heading)>.7&&rx*fwd.x+rz*fwd.z>-1&&Math.abs(rx*fwd.z-rz*fwd.x)>IN_NEXT_LANE)for(let k=4;k<=car.speed*car.speed/(2*BRAKE)+3&&k-.5<gap;k++){
          const on=learner.speed*k/Math.max(car.speed,1);
          if(boxesOverlap(me(k),{...them,cx:them.cx+Math.sin(them.heading)*on,cz:them.cz-Math.cos(them.heading)*on})){gap=k-.5;why='learner';leadSpeed=learner.speed;following=false;break}
        }
      }
      // The learner: followed when moving; when stopped in this lane, passed like a parked car (below) once there is room.
      const lx=learner.pose.position.x-pos.x,lz=learner.pose.position.z-pos.z;
      const learnerLeft=lx*fwd.z-lz*fwd.x,learnerAlong=lx*fwd.x+lz*fwd.z;
      // Where the learner is across the road (+: this car's side), measured where it is (on a bend, across this car's
      // heading it looks nearer the middle of this car's way than it is).
      // (Where the road is square to it: straight ahead of this car, on a bend, is not the same place.)
      let lAt=this.at(d.leg,d.s);
      if(Math.abs(learnerAlong)<40)for(let k=0,at=d.s+learnerAlong;k<3;k++){
        at=Math.max(0,Math.min(d.leg.lengths.at(-1)!,at));lAt=this.at(d.leg,at);
        at+=(learner.pose.position.x-lAt.x)*lAt.dir.x+(learner.pose.position.z-lAt.z)*lAt.dir.z;
      }
      const learnerAcross=(learner.pose.position.x-lAt.x)*lAt.dir.z-(learner.pose.position.z-lAt.z)*lAt.dir.x;
      // (How much of the road's width it takes from its middle: more when it stands turned a little.)
      const askew=Math.abs(Math.sin(learner.pose.heading-headingFromDirection(lAt.dir))),learnerHalf=.9*Math.sqrt(1-askew*askew)+2.15*askew;
      const aligned=Math.cos(learner.pose.heading-car.pose.heading)>.85;
      // (Or, getting nowhere a while, facing it on its side of the road: passed the same way.)
      const facingIdle=this.learnerIdle>5&&Math.cos(learner.pose.heading-car.pose.heading)<-.85;
      // Round the learner on the right: from its right side to the far kerb, or to a car parked there beside it (`edge`,
      // across the road from the middle, not from where this car happens to be). Gone round where there is room for
      // this car, with a little to spare.
      let right:{room:number;edge:number}|undefined;
      const roundRight=()=>right??=(()=>{
        let edge=d.leg.road?-roadHalfWidth(d.leg.road):0;
        for(const q of this.parkedBy(d)){
          const al=(q.x-pos.x)*fwd.x+(q.z-pos.z)*fwd.z;
          if(Math.abs(al-learnerAlong)>(q.halfLength??2.2)+3)continue;
          const at=this.at(d.leg,Math.max(0,Math.min(d.leg.lengths.at(-1)!,d.s+al)));
          const qLat=(q.x-at.x)*at.dir.z-(q.z-at.z)*at.dir.x;
          if(qLat<-.5)edge=Math.max(edge,qLat+(q.halfWidth??.9));
        }
        return {room:learnerAcross-learnerHalf-edge,edge};
      })();
      // (Driving itself on its planned way, it stands in the road only for what is ahead of it: queued behind, not gone
      // round, but where it has pulled up at the kerb.)
      // (Queued itself behind another, only for those going its way: one facing it is not behind it.)
      const atKerb=!!d.leg.road&&learnerAcross>=roadHalfWidth(d.leg.road)-AT_KERB;
      const queuedBehind=this.learnerQueued&&!facingIdle&&!(this.learnerParks&&atKerb)||!!planned&&!!d.leg.road&&!atKerb;
      // (Nor waiting at a roundabout, or on the way up to it beside the island between the two ways: round it was through the island and its
      // bollard, on the wrong side. Nottingham Chilwell, Brailsford Way.)
      const byIsland=!facingIdle&&!!d.leg.road&&!d.leg.road.oneway&&this.bollards.some(b=>b.road===d.leg.road&&Math.hypot(b.at.x-learner.pose.position.x,b.at.z-learner.pose.position.z)<ISLAND_LONG);
      const canGoRound=(spare:number)=>!queuedBehind&&!byIsland&&d.leg.road!==null&&learnerAcross>.05&&roundRight().room>=2*car.halfWidth+spare;
      // Room kept between this car's side and the learner's going by it (metres). Careful: no less than the 0.7 m the
      // careful check (above) keeps round a learner standing, which stopped one going by with less beside the learner,
      // its nose at the learner's back; backing or pulling in from there, it ran into it (the owner's reports: traffic
      // touching the back of the learner standing). Otherwise next to nothing, as before: stopped beside it, it creeps
      // by (below), and on a narrow street lined with parked cars it is passed at all.
      const roundClear=this.options.careful?.8:.05;
      let passCap=Infinity,learnerGap=Infinity;
      // (Out at the far edge: its own width and that room, and a little more. Facing it, getting nowhere, it is crept by
      // as before, with next to nothing to spare.)
      const roundSpare=aligned?roundClear+.05:.1;
      const learnerStopped=(Math.abs(learner.speed)<.5||this.learnerIdle>5)&&(aligned||facingIdle)&&canGoRound(roundSpare);
      // Coming the other way (moving, or waiting out in the road): parked cars on this side are passed after it.
      // Counted 15 m nearer than it is: a learner can be slow through a narrow gap, so traffic waits in good time.
      // (Not a learner getting nowhere, waiting for traffic to come by.)
      if(!(planned&&place.going)&&this.learnerIdle<5&&Math.cos(learner.pose.heading-car.pose.heading)<-.5&&learnerAlong>0&&learnerAlong<60&&Math.abs(learnerLeft)<4)oncoming.push({along:learnerAlong-15});
      // (Still coming round on to its road, by that road: by its own nose the learner was off to one side, not coming, and it went out past a parked
      // car straight into the learner's way. Glasgow Anniesland, Munro Road, a motorbike.)
      else if(!planned&&d.leg.road&&this.learnerIdle<5&&this.bending(d)&&Math.cos(learner.pose.heading-headingFromDirection(lAt.dir))<-.5&&Math.abs(learnerAcross)<roadHalfWidth(d.leg.road)+1){
        const on=(learner.pose.position.x-pos.x)*lAt.dir.x+(learner.pose.position.z-pos.z)*lAt.dir.z;
        if(on>0&&on<60)oncoming.push({along:on-15});
      }
      // A scenario's own road user on wheels coming this way, or about to (its way ahead round a corner into this
      // road): parked cars on this side are passed after it too. It keeps to its path and gives way to no one but the
      // learner, so this car must not be out in its lane when it comes: Brentwood 2, Mascalls Gardens.
      for(const o of this.others){
        if(o.speed<.3||o.halfLength<.5)continue;
        let nearest=Infinity;
        for(const q of [o.pose,...(o.ahead?.()??[])]){
          if(Math.cos(q.heading-car.pose.heading)>-.5)continue;
          const dx=q.position.x-pos.x,dz=q.position.z-pos.z,along=dx*fwd.x+dz*fwd.z;
          if(along>0&&along<60&&Math.abs(dx*fwd.z-dz*fwd.x)<4)nearest=Math.min(nearest,along);
        }
        if(nearest<Infinity)oncoming.push({along:nearest});
      }
      // Nose to nose with the learner stopped in a gap one car wide (parked cars on both sides): after a moment,
      // tuck in to this side's kerb so the learner can come through, and stay there until they have gone by.
      const facingLearner=Math.cos(learner.pose.heading-car.pose.heading)<-.5&&learnerAlong>-3&&learnerAlong<25;
      if(!facingLearner)d.squeezing=false;
      else if((Math.abs(learner.speed)<.5||this.learnerIdle>5)&&learnerAlong<20&&d.waited>2&&d.leg.road!==null&&d.leg.lane>0)d.squeezing=true;
      const squeeze=!!d.squeezing;
      // Coming towards this car out past parked cars on its own side (near or over the middle of the road): there is
      // not room for both, so wait well back, tucked in to this side's kerb, until it is back in its lane or by.
      // (Not on its planned way: where there is no room for both, one of the two waits short of it.)
      const learnerOut=!planned&&this.learnerIdle<5&&Math.cos(learner.pose.heading-car.pose.heading)<-.5&&learnerAlong>0&&learnerAlong<40&&learnerLeft+d.lat>-1.1&&d.leg.road!==null&&d.leg.lane>0;
      if(learnerOut)ahead(learner.pose.position.x,learner.pose.position.z,12,'learner passing');
      // The learner standing beside its way (in a junction, side on, or squeezed by): after a moment it edges past at a
      // walking pace, as drivers do, while its body a little further on is clear of the learner's (each waiting for the
      // other is no way out).
      const lp=learner.pose.position;
      // (Standing, or backing away to make room: the owner's report, reversing to let a car through.)
      const roomToCreep=learner.speed<.3&&!boxesOverlap(
        {id:'next',cx:pos.x+fwd.x*1.6,cz:pos.z+fwd.z*1.6,heading:car.pose.heading,halfW:car.halfWidth+.25,halfD:car.halfLength+.25},
        {id:'learner',cx:lp.x,cz:lp.z,heading:learner.pose.heading,halfW:.9,halfD:2.15});
      if(roomToCreep&&d.waited>4)d.creep=3;
      d.creep=roomToCreep&&d.creep?Math.max(0,d.creep-dt):0;
      // Turning through a junction (a curve): the learner is in its way only if the curve it drives comes close to it
      // (a straight line ahead of it would point at the learner beside the turn: the owner's report of cars standing
      // in junctions).
      const turning=!d.leg.road;
      const learnerOnWay=turning?this.alongWay(d,lp,15,car.halfWidth+.9+.5):Infinity;
      // The learner standing (or edging to and fro, getting nowhere) beside its way on the right, facing it, with room
      // to get by on this side (as `roomBy` reckons it when letting the learner by): crept past at a walking pace, not
      // stopped short of (each waiting for the other).
      // (Once on its way by, it keeps on through a hand's width less: the learner edging to and fro on a bend is a little
      // nearer its side and a little further off by turns, and it stopped and started by it for ever. Never into touch:
      // `keepOff` below.)
      const room=this.options.careful?CREEP_ROOM:.03,spareBy=d.byLeft?(this.options.careful?CREEP_ROOM-.04:-.12):this.learnerIdle>12?0:room;
      const byOnLeft=d.leg.road!==null&&(Math.abs(learner.speed)<.5||this.learnerIdle>5)&&Math.cos(learner.pose.heading-car.pose.heading)<-.8&&
        learnerAlong>0&&learnerAlong<30&&learnerLeft<0&&d.lat-learnerAcross>=car.halfWidth+learnerHalf+spareBy;
      d.byLeft=byOnLeft&&learnerAlong<car.halfLength+12;
      if(d.creep){/* edging by: the learner is not in its way */}
      else if(wavedOn){/* waved on by the learner standing for it: only kept from touching it (above) */}
      else if(byOnLeft){/* passed below, at a walking pace */}
      // (Meeting it on its planned way: where there is no room for both, one of the two waits short of it (narrowPlaces.ts).
      // Pulling back in past a parked car, it points at the learner waiting there for a moment: only kept off it, above.)
      else if(planned&&!turning&&Math.cos(learner.pose.heading-car.pose.heading)<-.7){/* passed */}
      else if(turning){if(learnerOnWay<Infinity&&learnerOnWay-car.halfLength-2.15<gap){gap=learnerOnWay-car.halfLength-2.15+GAP*.6;why='learner';leadSpeed=0;following=false}}
      else if(squeeze){if(Math.abs(d.lat-learnerAcross)<car.halfWidth+.9+(this.learnerIdle>12?0:.05))ahead(learner.pose.position.x,learner.pose.position.z,2.2,'learner')}
      // (Standing with room to go round it: not stopped for from afar, but come up to it and gone round, as a parked car
      // is, from PASS_AHEAD.)
      // Not until it is out far enough to clear it, measured across the road (on a bend, or with the learner a little
      // out from the kerb, the straight box ahead can lose the learner while this car is still behind it). Coming up to
      // it from afar, no faster than it can still stop short of it, should there be no way round when it gets there
      // (traffic coming): at speed it was braking hard from PASS_AHEAD and stopping a metre from the learner's back.
      else{
        const out=learnerLeft>PASS_SIDE&&(!aligned||learnerAcross-d.lat-car.halfWidth-learnerHalf>=roundClear-.05);
        if(learnerStopped&&out){/* going by it */}
        else if(learnerStopped&&learnerAlong>PASS_AHEAD-2){if(aligned)passCap=Math.sqrt(2*2.5*Math.max(0,learnerAlong-2.2-car.halfLength-GAP))}
        else{
          ahead(learner.pose.position.x,learner.pose.position.z,2.2,'learner');
          // (Along its way, as it will go: round a bend the learner standing just past it is not straight ahead. Within
          // `clear` of the learner's middle: where its own middle first comes that close, its front is no nearer the
          // learner's back than this.)
          const clear=car.halfWidth+.9+roundClear-.05;
          if(Math.abs(learner.speed)<.5&&learnerAlong>0&&learnerAlong<30&&Math.cos(learner.pose.heading-car.pose.heading)>.7){
            const k=this.alongWay(d,lp,30,clear),g=k+clear-car.halfLength-2.15;
            learnerGap=g;
            // (Out in the road with no way round it (following one going round, or past parked cars): it pulls back in
            // to its lane behind the learner, so it stops for it now, not once back in, too late.)
            const lane=laneAt(d.leg,d.s);
            if(!learnerStopped&&lane-d.lat>.3&&Math.abs(learnerAcross-lane)<car.halfWidth+.9+.05)learnerGap=Math.min(learnerGap,learnerAlong-2.2-car.halfLength);
            // (Stopped short of it even following a car nearer, going round it: that one gets by, this one may not.)
            if(learnerGap<gap){gap=learnerGap;why='learner';leadSpeed=0;following=false}
          }
        }
      }
      // Traffic lights ahead in this lane: stop about 1.5 m short of the line at red (and red and amber), and at
      // amber unless too close to stop comfortably (3 m/s²). Seen from far enough off to stop for them, braking
      // steadily (lightStop: metres to where it stops).
      let lightStop=Infinity,goFloor=0;
      for(const st of this.lights){
        if(st.state==='green'&&(d.amberStop===st.id||d.amberGo===st.id))d.amberStop=d.amberGo=undefined;
        if(Math.abs(st.lane.x-pos.x)>80||Math.abs(st.lane.z-pos.z)>80||Math.cos(st.heading-car.pose.heading)<.8)continue;
        const dx=st.lane.x-pos.x,dz=st.lane.z-pos.z,along=dx*fwd.x+dz*fwd.z;
        const front=along-car.halfLength;
        // (Wider where the car keeps to one side of its carriageway, coming out of a split.)
        if(front<-.5||along>70||Math.abs(dx*fwd.z-dz*fwd.x)>(st.reach??2.5)+Math.abs(d.lat-d.leg.lane))continue;
        if(!this.options.careful&&d.leg.road&&forAnotherRoad(st,this.lights,d.leg.road,d.leg.dir))continue;
        if(st.state==='green'){d.sawGreen={id:st.id,at:this.time};continue}
        // (Once it has chosen to stop at amber it keeps to that: slowing, it would otherwise soon be "too close to stop"
        // at its lower speed, go on, speed up, choose to stop again, and so creep up to the line until the light was red.)
        // (Once it has chosen to go on at amber, too close to stop, it goes on over the line, at no less than its speed,
        // even as the light turns red: slowing for its turn beyond, one was a hand's width short of the line at red.)
        // (Not on a decision test's streets (careful): each route's challenges are checked against its traffic as it was.)
        if(this.options.careful){if(st.state==='amber'&&front<car.speed*car.speed/6+1)continue}
        else{
          if(d.amberGo===st.id){goFloor=Math.max(goFloor,car.speed);continue}
          // (Coming round a bend to lights already at amber, for who knows how long: it brakes harder to stop.)
          if(st.state==='amber'&&d.amberStop!==st.id){if(front<car.speed*car.speed/(d.sawGreen?.id===st.id&&this.time-d.sawGreen.at<SAW_CHANGE?6:8)+1){d.amberGo=st.id;goFloor=Math.max(goFloor,car.speed);continue}d.amberStop=st.id}
        }
        // (Its distance along the car's way, not through the strip ahead: on a bend the line is off to one side.)
        if(front-1.5+GAP<gap){gap=front-1.5+GAP;why='lights';leadSpeed=0;following=false}
        lightStop=Math.min(lightStop,front-1.5);
      }
      // A zebra with someone on it: stopped at its line until they are off it, not on over it once they are past this car's side.
      for(const z of this.zebras){
        const dx=z.lane.x-pos.x,dz=z.lane.z-pos.z,front=dx*fwd.x+dz*fwd.z-car.halfLength;
        if(front<-.5||front>50||Math.cos(z.heading-car.pose.heading)<.8||Math.abs(dx*fwd.z-dz*fwd.x)>2.5+Math.abs(d.lat-d.leg.lane))continue;
        // (Someone still at the kerb is stopped for as the Highway Code asks, unless it is too late to do so gently: they wait.)
        if(z.waits&&car.speed**2/(2*LETS_CROSS)>front)continue;
        if(front-.5+GAP<gap){gap=Math.max(0,front-.5+GAP);why='zebra';leadSpeed=0;following=false}
      }
      // Someone who has stood at the kerb a while, with no crossing there: let over, where it can stop for them gently.
      for(const o of this.others){
        const w=o.wants;
        if(!w||w.step.zebra||w.step.lights||w.step.fast||w.for<LETS_AFTER||Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)>50)continue;
        const s=wayMeets([pos,...this.wayAhead(d,50)],w.step.line,50),front=s===null?-1:s-car.halfLength-SHORT_OF_WAY;
        if(front<0||car.speed**2/(2*LETS_CROSS)>front)continue;
        if(front+GAP<gap){gap=front+GAP;why=`letting ${o.id}`;leadSpeed=0;following=false}
      }
      d.red=lightStop<Infinity;
      // (One to be in the picture at a question: a little faster or slower, to be there when it comes.)
      let hurry=1;
      if(d.castIn!==undefined&&d.castLeft!==undefined){
        d.castIn=(this.options.moments?.().find(m=>m.key===d.cast)?.in)??d.castIn-dt;d.castLeft-=car.speed*dt;
        if(d.castIn<=.3||d.castLeft<=0)d.castIn=d.castLeft=undefined;
        else hurry=Math.max(CAST_PACE.least,Math.min(CAST_PACE.most,d.castLeft/(d.castIn*d.leg.cruise)));
      }
      let target=Math.min(d.leg.cruise*hurry,passCap);
      // (At a walking pace only where it is close by the learner; one in the next lane, or across the junction, is gone by at
      // its own speed. Creeping past from 20 m to the side, one was still in the junction when the question came: Portsmouth.)
      if(byOnLeft&&learnerAlong<car.halfLength+12&&d.lat-learnerAcross<car.halfWidth+learnerHalf+CREEP_BESIDE){target=Math.min(target,1.5);why='learner (creeping past)'}
      // Round a bigger roundabout, about to move out a lane: not across a vehicle already in it, beside or just behind
      // (it goes by first; the move out begins once it has).
      const shift=d.leg.ring?d.leg.shifts?.find(x=>x>d.s+.3&&x<d.s+10):undefined;
      let stands=false,lets=false;
      if(shift!==undefined){
        // (Only those going round, not one waiting at a way in, its nose over the edge; not one following this car from behind it, waiting for it. One beside it, holding
        // back for it, still counts.)
        const others=[...this.drivers.filter(o=>o!==d&&o.car.visible&&!o.leg.road&&o.stay?.for!==d&&!(o.why===`behind ${car.id}`&&(o.car.pose.position.x-pos.x)*fwd.x+(o.car.pose.position.z-pos.z)*fwd.z<-(car.halfLength+o.car.halfLength))).map(o=>({id:o.car.id,p:o.car.pose.position,h:o.car.pose.heading,v:o.car.speed})),
          {id:'learner',p:learner.pose.position,h:learner.pose.heading,v:Math.abs(learner.speed)}].filter(o=>onRing(d.leg.ring!,o.p,.5));
        for(const o of others){
          const dx=o.p.x-pos.x,dz=o.p.z-pos.z,along=dx*fwd.x+dz*fwd.z,left=dx*fwd.z-dz*fwd.x;
          if(Math.cos(o.h-car.pose.heading)<.7||left<1.5||left>5.5)continue;
          // (Held before the move out begins: the way round is drawn, slowing alone would still move across into it.)
          // (As far back as it closes up while this car moves across, about 15 m of road at its own speed.)
          const reach=6+o.v+Math.max(0,o.v-car.speed)*Math.min(10,15/Math.max(1,car.speed));
          // (And ahead in it, within the 15 m the move takes, unless it is pulling away: not into a queue at the exit.)
          const ahead=o.v>car.speed+1?car.halfLength+2.5:16;
          if(along>-reach&&along<ahead){
            // (The learner standing there is waiting for this one, as this one for the learner: neither went, up to 49 s. Stafford 1, Monmouth 1,
            // Loughborough 2. After a little (the learner standing, or backing to make room), this one goes: first, where that is well clear of the learner, or else once more round in its own lane.)
            if(o.id==='learner'&&learner.speed<.3){
              stands=true;d.besideStood=(d.besideStood??0)+dt;
              if(d.besideStood>BESIDE_STOOD&&(this.passesLearner(d,shift-d.s+MOVE_OUT,d.besideStood>BESIDE_LONG?FIRST_CLOSE:FIRST_CLEAR,learner)||this.roundAgain(d,learner)))continue;
            }
            target=Math.min(target,Math.max(0,(shift-d.s-.5)*.8));why=`letting ${o.id} by`;
            lets||=o.id!=='learner';
          }
        }
        // (An endless line of them in the next lane, and everybody behind it stood too, 91 s: round once more in its own lane, as a driver does there.
        // Stirling 1, Craigs Roundabout.)
        if(lets&&car.speed<.3){
          d.lineBy=(d.lineBy??0)+dt;
          if(d.lineBy>LINE_BY&&this.roundAgain(d,learner)){d.lineBy=undefined;target=d.leg.cruise;why=''}
        }
      }
      // (Not for a gap too short to go in: from when it is off again.)
      if(shift===undefined||car.speed>=.3)d.lineBy=undefined;
      if(!stands)d.besideStood=undefined;
      if(lightStop<Infinity)target=Math.min(target,Math.sqrt(2*2.5*Math.max(0,lightStop)));
      // Anything ahead but a vehicle followed (the learner, a line, a car to wait for): stop GAP short of it, as before.
      // A vehicle followed: the Intelligent Driver Model keeps the gap (below).
      if(gap<Infinity&&!following)target=Math.min(target,Math.max(0,(gap-GAP)*.55));
      if(learnerGap<Infinity)target=Math.min(target,Math.max(0,(learnerGap-GAP)*.55));
      // About to touch the learner's car (turning in beside it, squeezing past it): stop, whatever else applies.
      {
        const lx=learner.pose.position.x-pos.x,lz=learner.pose.position.z-pos.z;
        const along=lx*fwd.x+lz*fwd.z,side=Math.abs(lx*fwd.z-lz*fwd.x);
        // (Except creeping on past it, the other way, while it is stopped (or getting nowhere) and there is room: frozen alongside with
        // centimetres to spare, the learner would clip it moving off.)
        // (Stood in the way a long while, it is edged past with next to nothing to spare.)
        // (Already alongside at a crawl, the learner's middle behind its own: on out past it, which only takes it clear. Stopping there,
        // the two stood side by side with neither able to move: Leeds, route 3. Not on a decision test's streets, whose
        // routes are checked against their traffic as it was.)
        const learnerBox={id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15};
        const creepPast=(Math.abs(learner.speed)<.3||this.learnerIdle>5)&&Math.cos(learner.pose.heading-car.pose.heading)<-.8&&(!boxesOverlap(
          {id:'next',cx:pos.x+fwd.x*.6,cz:pos.z+fwd.z*.6,heading:car.pose.heading,halfW:car.halfWidth+(this.learnerIdle>12?0:.1),halfD:car.halfLength+.1},learnerBox)
          ||!this.options.careful&&along<0&&side>car.halfWidth&&car.speed<1);
        if(turning?learnerOnWay<car.halfLength+2.5:along>-1&&along<car.halfLength+3.2&&side<car.halfWidth+1.25){
          // (Nor one meeting it on its planned way, by where it will go: its nose points at the learner's car on a bend that it goes round.)
          // (Not a bus, whose body swings wide of its way: its nose was in the learner's car.)
          const clearOnWay=()=>!!planned&&!!d.leg.road&&!isLong(car.kind)&&Math.cos(learner.pose.heading-car.pose.heading)<-.7&&[.6,1.5,3,4.5,6].every(k=>{
            const s=Math.min(d.leg.lengths.at(-1)!,d.s+k),q=this.wayAt(d,s),lat=d.lat+Math.max(0,laneAt(d.leg,s)-laneAt(d.leg,d.s));
            return !boxesOverlap({id:car.id,cx:q.x+q.dir.z*lat,cz:q.z-q.dir.x*lat,heading:headingFromDirection(q.dir),halfW:car.halfWidth+.2,halfD:car.halfLength},learnerBox);
          });
          if(creepPast||d.creep||against||clearOnWay()){target=Math.min(target,1.5);why='learner (creeping past)'}
          else{target=0;car.speed=Math.min(car.speed,.5);why='learner'}
        }
      }
      // The end of a road: slow for the turn; at a mini-roundabout or a T-junction, give way to anyone nearer to it.
      const remaining=d.leg.lengths.at(-1)!-d.s;
      // A give way or STOP line at the end of this road: slowing in good time for it (the line itself is kept below,
      // from 20 m out), not braking hard at the last moment and stopping out in the main road.
      if(d.leg.road&&!d.leg.exit&&remaining<LINE_LOOKAHEAD&&d.atLine!=='going'){
        const m=this.mouths.get(`${d.leg.road.id}|${d.leg.dir>0?1:0}`);
        if(m){const toLine=remaining-Math.abs((d.leg.endAlong??0)-m.lineAlong)-car.halfLength;target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,toLine-.3))+1)}
      }
      // (In a free drive, into the one half of a road that parts in two at a point, with the learner coming out of the other: too near each other there
      // for both, one came head on at 26 mph. It waits short of there until the learner is out. Exeter, Yeoford Way.)
      if(!planned&&!this.options.careful&&d.leg.road&&!d.leg.road.oneway&&!d.waved&&remaining<DECIDES&&d.upcoming?.road?.oneway&&this.partsNarrow(d,d.upcoming)&&this.learnerComing(d,learner)){
        const stop=remaining-car.halfLength-PART_WAITS;
        if(stop>-1){target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,stop-.3)));if(stop<4)why='learner passing'}
      }
      // (And in good time to turn right, with the learner's car coming: from 20 m out at 11 m/s it was over where it waits. Hastings 1, Elphinstone Road.)
      // (Off a road drawn in two pieces that meet where it turns, too: only from 20 m out, it stood in the learner's lane, and the learner ran into it.
      // Isleworth 1, Mogden Lane.)
      if(d.leg.road&&!d.waved&&remaining<DECIDES&&this.turnsRight(d)&&(planned?this.meetsLearner(d,learner,planned):!this.options.careful&&this.learnerComing(d,learner))){
        // (And at a turn's speed by where it begins, whether it is to wait or not: at 12.6 m/s it could not stop any more once the learner was near enough to wait for.)
        target=Math.min(target,Math.sqrt(CORNER**2+2*LINE_DECEL*Math.max(0,this.toTurn(d,remaining))));
      }
      if(planned&&d.leg.road&&d.atLine!=='going'&&!d.waved&&remaining<LINE_LOOKAHEAD&&this.turnsRight(d)&&(this.oncomingComing(d,learner)||this.meetsLearner(d,learner,planned,comesIn(learner.speed)))){
        const toStop=this.shortOf(d,planned,remaining)??(this.meetsLearner(d,learner,planned,TURN_SEES)?this.toTurn(d,remaining):0);
        if(toStop>0)target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,Math.min(remaining-1.5,toStop)-.3)));
      }
      // (Nor does a long one swing out for a left turn into the way of the learner's car as that comes: short of it until it is by, its turn begun
      // it goes on. It began it, and stopped half round as the learner came into the junction, its tail over the middle line: touched at 6 m/s.
      // Glasgow Baillieston 2, pattern 52.)
      const swings=!!d.leg.road&&!d.waved&&remaining<LINE_LOOKAHEAD&&this.swingsOut(d);
      if(swings&&planned&&learner.speed>1){
        // (Where, by all of the learner's way; whether, by what of it the learner is on within SWING_SEES. With the room the learner's car goes by one
        // standing with, or as much of it as the road has here: with less that stood too, for 33 s: pattern 77.)
        const most=remaining+car.halfLength,clear=SWING_CLEAR.find(c=>this.shortOf(d,planned,most,TURN_SEES,c)!==null),toStop=clear===undefined?null:this.shortOf(d,planned,most,TURN_SEES,clear);
        if(toStop!==null&&toStop<Infinity&&this.shortOf(d,planned,most,learner.speed*SWING_SEES,clear)!==Infinity){target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,toStop-.3)));if(toStop<4)why='learner passing'}
      }
      // (Where its road crosses the learner's way with no lines or lights for either, and the learner's car is about to come through: short of it. Neither
      // looked for the other there, and they met at 9 and 11 m/s: Salisbury 1, Kelsey Road over Wessex Road.)
      if(planned&&d.leg.road&&learner.speed>1&&!this.bending(d)){
        const toStop=this.crossing(d,planned,learner.speed,remaining);
        if(toStop!==null){target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,toStop-.3)));if(toStop<4)why='crossing learner'}
      }
      // A scenario's own road users coming up to a junction ahead, or in it, on the move (as at a mouth with lines:
      // mainRoadComing). (Not one following this car in, behind it.)
      const onward=d.leg.road&&remaining<SIGNAL_AHEAD&&d.upcoming?.road&&this.runsOn(d.leg,d.upcoming)?d.upcoming:null;
      if(onward)target=Math.min(target,Traffic.bendSpeed(turnBetween(endDir(d.leg),startDir(onward))),Math.sqrt(this.onTo(onward,car.kind,learner)**2+2*LINE_DECEL*remaining));
      // (And to turn right off that next piece, with the learner's car coming: from its start on, 18 m, it was in the learner's lane before it had stopped.
      // Isleworth 2, London Road.)
      if(onward?.exit&&onward.rightTurn&&planned&&!d.waved){
        const toTurn=remaining+onward.lengths.at(-1)!-TURN_ROOM/2;
        if(toTurn<DECIDES&&this.meetsLearner(d,learner,planned,MEETS,onward))target=Math.min(target,Math.sqrt(CORNER**2+2*LINE_DECEL*Math.max(0,toTurn)));
      }
      const othersComing=(point:Vec2,reach:number)=>this.others.some(o=>{
        if(o.speed<.3)return false;
        const op=o.pose.position,dx=point.x-op.x,dz=point.z-op.z,r=Math.hypot(dx,dz);
        const ofx=Math.sin(o.pose.heading),ofz=-Math.cos(o.pose.heading);
        if(Math.cos(o.pose.heading-car.pose.heading)>.7&&(op.x-pos.x)*fwd.x+(op.z-pos.z)*fwd.z<0)return false;
        if(r<reach+o.halfLength)return true;
        return (ofx*dx+ofz*dz)/(r||1)>.5&&r<80&&(r-reach-o.halfLength)/o.speed<SAFE_GAP;
      });
      if(d.leg.road&&remaining<20){
        const node=d.leg.endNode>=0?this.nodes[d.leg.endNode]!:null;
        const point=node?.junction?{x:node.x,z:node.z}:d.leg.points.at(-1)!;
        const reach=node?.junction?node.radius+4:10;
        const turnOn=d.upcoming?turnBetween(endDir(d.leg),startDir(d.upcoming)):0;
        if(!onward)target=Math.min(target,Math.max(CORNER,remaining*.45));
        const mine=Math.hypot(pos.x-point.x,pos.z-point.z);
        // A roundabout bigger than a mini (a mapped ring: roundabouts.ts): give way only to traffic already going round
        // it that comes from the right and would reach this car's way in within a few seconds, or is across it now
        // (Highway Code rule 185); not to cars waiting at the other ways in, nor to those going away round the far side.
        const lanes=node?.junction&&node.radius>=12?this.ringAt(d.leg.endNode):undefined,ring=lanes?node:null;
        const enter=lanes?project(lanes,d.leg.points.at(-1)!).along:0;
        // (Its way off: a car leaving before it gets to this car's way in (signalling left, turning off) is no matter.)
        // (Round by the ring's own line, not by the angle about its middle: many are long, not round.)
        const fromRight=(p:Vec2,speed:number,halfLength:number,off?:Vec2)=>{
          if(Math.hypot(p.x-ring!.x,p.z-ring!.z)>ring!.radius+1.5)return false;
          const at=project(lanes!,p),{count,width}=stretchAt(lanes!,at.along);
          if(at.left>count*width/2)return false;
          const arc=round(lanes!,at.along,enter),across=halfLength+car.halfLength+1;
          if(off&&arc>across+8&&round(lanes!,at.along,project(lanes!,off).along)<arc-across)return false;
          return arc<across||arc>lanes!.length-across||arc-across<Math.max(6,speed*3);
        };
        const holder=this.drivers.find(ring?o=>o!==d&&o.car.visible&&!o.leg.road&&fromRight(o.car.pose.position,o.car.speed,o.car.halfLength,o.leg.points.at(-1)):o=>{
          if(o===d||!o.car.visible||d.through===o)return false;
          // (Not one standing there for this one, or for one that waits for it: in the mouth of the side road, letting by the
          // one queued behind this car, each stood for good.)
          if(o.car.speed<.3&&d.waited>2&&this.waitsOn(o,car.id)||this.standsForMe(d,o))return false;
          // (Not one waiting at its give way or STOP line out of a side road: it is waiting for this one. Nor one standing
          // for the learner: until the learner moves it goes nowhere, and this car may be what the learner waits for.)
          // (Nor one stood at a dead end: it goes nowhere until out of the learner's sight.)
          if(o.car.speed<.3&&(o.why==='giving way'||o.why==='stop line'||o.why==='learner'||o.why==='dead end'||o.why?.endsWith('for learner')))return false;
          // (Nor one standing facing this car, waiting for it: coming off a one-way carriageway where it bends into a
          // two-way road, the straight line ahead of it points at this car waiting in the other lane.)
          if(o.car.speed<.3&&o.why===`facing ${car.id}`)return false;
          // (Nor one leaving this place open, nor one it leaves it open behind: past here, standing on a road this one does not take.)
          if(o.car.speed<.3&&(o.why==='leaving it open'||d.upcoming?.road&&o.leg.road&&o.leg.road!==d.upcoming.road&&this.ends[d.leg.endNode]?.some(e=>e.road===o.leg.road&&e.dir===o.leg.dir)&&this.drivers.some(q=>q.why==='leaving it open'&&q.upcoming?.road===o.leg.road)))return false;
          // (Nor one coming the other way that waits to turn right: it is waiting for this one to go by.)
          if(o.car.speed<.3&&o.why==='turning right'&&(o.leg.road===d.leg.road?o.leg.dir!==d.leg.dir:this.facing(d.leg).some(e=>e.road===o.leg.road&&e.dir===o.leg.dir)))return false;
          // (Nor one coming up to its give way line here while this car is on the main road.)
          const line=o.leg.road&&!o.leg.exit&&o.atLine!=='going'?this.mouths.get(`${o.leg.road.id}|${o.leg.dir>0?1:0}`):undefined;
          if(line&&line.main.includes(d.leg.road!)&&Math.hypot(line.point.x-point.x,line.point.z-point.z)<3)return false;
          const r=Math.hypot(o.car.pose.position.x-point.x,o.car.pose.position.z-point.z);
          // Nearer the junction and moving, or nearer and waiting with the turn first.
          // (A bus standing at a stop just past the junction keeps it busy: there is no room to turn in beside it.)
          if(o.dwell>0&&r<reach+o.car.halfLength)return true;
          // (Nor one pulling away from it with its back still in the mouth, where this car would turn in: a bus
          // creeping up to that stop.)
          const ofx=Math.sin(o.car.pose.heading),ofz=-Math.cos(o.car.pose.heading);
          const bx=o.car.pose.position.x-ofx*(o.car.halfLength-.3)-point.x,bz=o.car.pose.position.z-ofz*(o.car.halfLength-.3)-point.z;
          if(Math.hypot(bx,bz)<car.halfWidth+o.car.halfWidth+1.5&&bx*ofx+bz*ofz>-1&&r>Math.hypot(bx,bz))return true;
          // At a roundabout, give way to traffic from the right: one coming up to it on the right, moving, about as near.
          if(node?.junction&&o.leg.road&&o.leg.endNode===d.leg.endNode&&o.car.speed>.3&&r<reach+6&&r<mine+4){
            const ox=o.car.pose.position.x-pos.x,oz=o.car.pose.position.z-pos.z;
            if(ox*-fwd.z+oz*fwd.x>1)return true;
          }
          // And to those on it whose way round comes by this car's way on; not to one leaving before that, nor one waiting
          // at another way in, or gone.
          if(node?.junction)return !o.leg.road&&r<node.radius+6&&this.comesBy(d,o);
          return r<reach&&r<mine-.5&&(o.car.speed>.3||d.waited<2||this.drivers.indexOf(o)<i||d.waited<8);
        });
        d.busyBy=holder?.car.id;
        const busy=!!holder||(ring?fromRight(learner.pose.position,Math.abs(learner.speed),2.15)||this.others.some(o=>(o.speed>.3||!!o.ahead?.().length)&&fromRight(o.pose.position,o.speed,o.halfLength)):othersComing(point,reach)||(()=>{
          // The learner holds the junction while moving through it or standing in it, not when parked near it; nor
          // once it has stood a while, letting this car go (each waiting for the other: this one goes first).
          const r=Math.hypot(learner.pose.position.x-point.x,learner.pose.position.z-point.z);
          if(r<reach&&r<5&&d.waited>5&&Math.abs(learner.speed)<.3&&!d.waved){d.waved=6;return false}
          // (Nor waiting short of a narrow place for those coming, as this one.)
          return r<reach&&(Math.abs(learner.speed)>.5||(r<5&&!d.waved&&!d.letOut));
        })());
        // Out of a side road with give way or STOP lines: wait at the line for a safe gap in the main road's traffic
        // (and stop there first at STOP); turning right off the main road, wait for a gap in the oncoming traffic.
        const mouth=!d.leg.exit?this.mouths.get(`${d.leg.road.id}|${d.leg.dir>0?1:0}`):undefined;
        // (Going, but not over the line yet, and someone comes who was not in sight as it decided: it stops there after all.)
        if(mouth&&d.atLine==='going'&&!d.waved){
          const toLine=remaining-Math.abs((d.leg.endAlong??0)-mouth.lineAlong)-car.halfLength;
          if(toLine>car.speed*car.speed/(2*BRAKE)&&this.mainRoadComing(d,mouth.main,mouth.point,learner))d.atLine=mouth.kind==='stop'&&car.speed<.15?'stopped':undefined;
        }
        // (So for one turning right off its road: held up before the turn by another, it went on all the same, across the learner's bows.
        // Tolworth 3, a cycle, the learner 9 m off at 11 m/s.)
        const right=!mouth&&this.turnsRight(d);
        // (Where it waits: its nose not yet round into the way the learner's car will go: its turn begins short of the end of its lane.
        // Durham 2, the A690. In that way already (null), it goes on.)
        // (On a street so narrow that it is as good as in that way all along: where its turn begins, or, past that, where it is: it crept
        // on into the learner's lane as it waited. Basingstoke 1, Sullivan Road; Campbeltown 1, Kinloch Road. But only with the learner on the
        // way there: waiting for others, stopped dead half round its turn, it stood in the lane of the one it waited for, and neither moved.
        // Cardigan 1, Aberystwyth Road.)
        // (In a free drive the learner's way is not known: where its turn begins, with the learner coming on. It waited at the end of its lane,
        // half round, its nose across the learner's: Penzance, Penalverne Place.)
        const short=right&&remaining<25&&planned?this.shortOf(d,planned,remaining):Infinity,before=right&&!planned&&!this.options.careful&&(this.learnerComing(d,learner)||this.learnerThereFirst(d,learner))?Math.max(0,this.toTurn(d,remaining)):Infinity,
          toStop=Math.min(remaining-1.5,before,short??(planned&&this.meetsLearner(d,learner,planned,TURN_SEES)?Math.max(0,this.toTurn(d,remaining)):Infinity));
        if(right&&d.atLine==='going'&&!d.waved&&!d.slip&&short!==null&&toStop>car.speed*car.speed/(2*BRAKE)&&(this.oncomingComing(d,learner,COMING_ON)||planned&&this.meetsLearner(d,learner,planned,comesIn(learner.speed))))d.atLine=undefined;
        // (In a free drive, though its turn has begun: stood there still, or barely on its way, it went across the learner's bows all the same.)
        if(right&&d.atLine==='going'&&!planned&&!this.options.careful&&!d.waved&&!d.slip&&this.onOwnSide(d)&&this.oncomingComing(d,learner,COMING_ON))d.atLine=undefined;
        if(mouth&&d.atLine!=='going'){
          // (Careful: with its nose short of the main road's edge, wherever the line is drawn, never out into its lane.)
          const nose={x:pos.x+fwd.x*car.halfLength,z:pos.z+fwd.z*car.halfLength};
          const toEdge=this.options.careful?Math.min(...mouth.main.map(r=>sampleRoad(r,nose.x,nose.z).distance-roadHalfWidth(r)))-EDGE_CLEAR:Infinity;
          const toLine=Math.min(remaining-Math.abs((d.leg.endAlong??0)-mouth.lineAlong)-car.halfLength,toEdge>-1?toEdge:Infinity);
          if(mouth.kind==='stop'&&car.speed<.15&&toLine<2.5)d.atLine='stopped';
          // (Nor, in a free drive, as the learner's car goes by its nose, turning in: it set off half a metre from it. Leeds, Brander Approach.)
          const clear=!d.letsBy&&!this.noRoomIn(d)&&!this.mainRoadComing(d,mouth.main,mouth.point,learner)&&!(!planned&&!this.options.careful&&this.learnerBeside(d,learner));
          // (Decided at the line, where the main road can be seen: not from further back, where a fast car may come.)
          if(clear&&(mouth.kind==='stop'?d.atLine==='stopped':toLine<2.5))d.atLine='going';
          // (Slowing in good time, gently, then creeping up to the line. The way clear but for the learner, turning in across its bows: it says so, and
          // makes room. Taken for one waiting at its line, it stood for good, the learner too: Airdrie, West Kirk Street.)
          else if(toLine<20){target=Math.min(target,Math.max(0,(toLine-.3)*.6));if(toLine<4&&!(clear&&why==='learner'))why=clear?'stop line':'giving way'}
        }
        else if(right&&d.atLine!=='going'&&remaining<25){
          const clear=!this.oncomingComing(d,learner)&&!(planned&&this.meetsLearner(d,learner,planned,comesIn(learner.speed)));
          // (In a free drive, where its turn begins, 13 m short for a bus: it was half round by the time it looked, and stood there, across the learner's lane.)
          if(clear&&(remaining<8||toStop<2.5||!planned&&!this.options.careful&&this.toTurn(d,remaining)<2.5))d.atLine='going';
          else if(!clear){target=Math.min(target,Math.max(0,toStop*.6));if(remaining<5||toStop<3.5)why='turning right'}
        }
        else if(busy&&!mouth&&node?.junction&&!d.waved){
          // Waiting to go on to a roundabout: the nose at its edge, never in the way round (the map's roads often end
          // at its middle, so the road's end is not where to stop: a car stopped there blocks those going round).
          // (A metre and a half back from it: a bus going round swings its back end out over the edge.)
          // (A mapped ring: where its way in crosses the ring's outer edge, a car's length back (ways in can meet it at a
          // shallow angle, so the distance from its middle does not say), so those leaving it clear the noses of those
          // waiting.)
          // (The way in now ends at the ring's edge (legOf): the line is there.)
          // (A small ring's too: by its radius, as at a mini, the nose stood out in the way round.)
          const edged=!!this.ringAt(d.leg.endNode);
          if(edged&&d.ringEdge===undefined)d.ringEdge=d.leg.lengths.at(-1)!+1;
          const toEdge=edged?d.ringEdge!-d.s-car.halfLength-1:mine-node.radius-1.5-car.halfLength;
          // (Already past where it would wait, on its way on: it carries on.)
          if(toEdge<8&&!(edged&&toEdge<-.5)){target=Math.min(target,Math.max(0,(toEdge-.5)*.6));if(toEdge<2)why='junction busy'}
        }
        else if(busy&&swings&&!mouth&&!onward){
          // (Before its turn begins; in it, only for one that is in its way there.)
          const before=this.toTurn(d,remaining);
          if(before>0){target=Math.min(target,Math.sqrt(2*LINE_DECEL*Math.max(0,before-.3)));if(before<4)why='junction busy'}
          else if(remaining<7&&(holder||othersComing(point,reach))){target=0;why='junction busy'}
        }
        else if(busy&&remaining<7&&!mouth&&!onward&&!d.waved){target=0;why='junction busy'}
        // Turning in where one coming out stands in the way: it waits in its own lane, barely into the turn. (It set off, and stood half in,
        // across the learner's lane: Herne Bay 1, Gorse Lane.)
        if(!mouth&&!node?.junction&&Math.abs(turnOn)>SIGNAL_TURN&&!d.waved&&!d.slip&&d.waited<MOUTH_WAIT){
          const turn=this.bendOf(d),short=turn?remaining-turn.before*.6-.3:0,by=turn&&short>car.speed*car.speed/(2*BRAKE)?this.comingOut(d,turn,d.upcoming!)??this.shutsIn(d):null;
          if(by){target=Math.min(target,short*.6);if(short<4)why=`waiting for ${by.car.id}`}
        }
      }
      // Another road across this one part-way along: not out on to it with no room beyond. (They followed each other into the gap between
      // the two halves of a main road, and stood across the learner's: Leicester 1, New Star Road.)
      if(d.leg.road&&!d.waved&&!d.slip){
        const short=this.noRoomPast(d);
        if(short!==null&&short>car.speed*car.speed/(2*BRAKE)-.3){target=Math.min(target,Math.max(0,short*.6));if(short<3)why='no room past the crossing'}
      }
      // Nor on to a point where roads meet with no line, with no room beyond. (A queue at lights stood across it, and one
      // coming the other way out of a narrow piece could not get by, nor the learner behind it. Chadderton 2, by Broadway.)
      if(d.leg.road&&!d.waved&&!d.slip&&remaining<30){
        const short=this.leavesOpen(d,remaining);
        if(short!==null&&short>car.speed*car.speed/(2*BRAKE)-.3){target=Math.min(target,Math.max(0,short*.6));if(short<3)why='leaving it open'}
      }
      // On to a short single-track stretch: not while someone comes the other way along it, with nowhere to pass.
      if(d.leg.road&&!d.leg.exit&&remaining<30&&remaining>.5&&d.upcoming?.road){
        // (Waved on, to loosen a knot, it goes in for all that: but not to meet the learner.)
        const comes=this.throughSingle(d,d.upcoming.road),by=comes==='learner'||!d.waved?comes:undefined,b=by&&this.bendOf(d);
        // (Seen too late to stop short of it, on a short road: wherever it still can.)
        if(by){
          const stop=remaining-Math.max(b?b.before:0,car.halfLength+2);
          target=Math.min(target,Math.max(0,(stop-.3)*.6));if(stop<2)why=`waiting for ${by}`;
        }
      }
      // Round a corner on to a street the learner is coming along, out past what is parked there, with no room for both: a long one waits short of
      // the corner. It came round and met the learner's car, and neither could back (Chesterfield, Infirmary Road, a bus).
      if(!this.options.careful&&isLong(car.kind)&&d.leg.road&&d.upcoming?.road&&remaining<30){
        const stop=this.toTurn(d,remaining)+1-car.halfLength;
        const swings=Math.abs(turnBetween(endDir(d.leg),startDir(d.upcoming)))>SIGNAL_TURN;
        if(stop>car.speed*car.speed/(2*BRAKE)-.5&&(this.outBeyond(d.upcoming,car.halfWidth,learner,swings)||swings&&this.intoTurn(d,learner))){target=Math.min(target,Math.max(0,stop*.6));if(stop<3)why='learner passing'}
      }
      // A dead end (a cul-de-sac, or the edge of the area): stop short of it, pulled in and parked, and go only once the
      // learner cannot see (below).
      if(d.leg.road&&remaining<40){
        if(d.deadEnd===undefined){
          const end=d.leg.points.at(-1)!;
          // (Other roads meeting where it ends (the map cut off just past a junction): it stops short of them, not
          // across the junction; nor, on a short road, back across the one it came in by.)
          d.deadEnd=this.waysFor(d.leg,car.kind).length>0?false:this.location.roads.some(r=>r!==d.leg.road&&sampleRoad(r,end.x,end.z).distance<12)?Math.max(0,Math.min(12,d.leg.lengths.at(-1)!-2*car.halfLength-6)):0;
          if(d.deadEnd&&!this.options.ways)d.deadEnd=this.offOthers(d,d.deadEnd);
          // (And short of the hedge across the road at the edge of the area, some metres before the road's own end: it stood in it, in the
          // learner's sight. Newtown, Stone Street.)
          if(d.deadEnd!==false)for(const b of this.location.blocks){
            const far=/^edge-barrier-\d/.test(b.id)?Math.hypot(b.position.x-end.x,b.position.z-end.z):Infinity;
            if(far<HEDGE_NEAR)d.deadEnd=Math.max(d.deadEnd??0,far+Math.min(b.size.width,b.size.depth)/2);
          }
        }
        if(d.deadEnd!==false){
          const short=d.deadEnd;
          target=Math.min(target,Math.sqrt(2*2.5*Math.max(0,remaining-short-car.halfLength-1)));
          // (Queued behind one parked there: it parks too.)
          const ahead=why.startsWith('behind ')?this.drivers.find(x=>x.car.id===why.slice(7)):undefined;
          if(remaining<short+car.halfLength+2||(ahead?.car.parked&&car.speed<.2))why='dead end';
        }
        // (Its only way on a few metres out to the edge of the area, with one stood there and no room behind that one: it stands
        // here, short of the junction, not across it. Bridgend, Quarella Road.)
        else if(d.upcoming?.road&&!this.bending(d)&&!this.roomOut(d,d.upcoming)){
          const short=Math.max(this.bendOf(d)?.before??0,NODE_CLEAR);
          target=Math.min(target,Math.sqrt(2*2.5*Math.max(0,remaining-short-car.halfLength-1)));
          if(remaining<short+car.halfLength+2)why='dead end';
        }
      }
      // Meeting the learner where there is room for only one (a narrow street, or parked cars between the two on the
      // learner's side, which it must pull out round): wait for it, tucked in, short of the narrow part, so it can come
      // through (the owner's report: cars that saw the learner coming came on regardless). Parked cars on this car's
      // own side: it waits behind them (passing parked cars, below). Only while the learner is coming: one standing
      // still a while (waiting for this car, or pulled up) is not, and it comes on.
      let giveWay=false;
      if(!planned&&!place.going&&d.leg.road&&!d.leg.road.oneway&&car.kind!=='cycle'&&!d.yieldTo&&this.learnerIdle<5&&Math.cos(learner.pose.heading-car.pose.heading)<-.6
        &&learnerAlong>car.halfLength&&learnerAlong<70&&sampleRoad(d.leg.road,learner.pose.position.x,learner.pose.position.z).distance<roadHalfWidth(d.leg.road)+.8){
        const full=roadHalfWidth(d.leg.road)*2;
        let narrowAt=Infinity;
        if(full-1.9<5.2)for(const q of this.parkedBy(d)){
          const dx=q.x-pos.x,dz=q.z-pos.z,along=dx*fwd.x+dz*fwd.z,left=dx*fwd.z-dz*fwd.x;
          if(along>0&&along<learnerAlong&&left<-.5&&left>-(full/2+1.5))narrowAt=Math.min(narrowAt,along-(q.halfLength??2.2));
        }
        if(narrowAt<Infinity||full<NARROW){
          giveWay=true;
          // Short of it, with room for the learner to come back in past it (or, a narrow street, well short of the learner).
          const stop=narrowAt<Infinity?narrowAt-car.halfLength-10:learnerAlong-car.halfLength-2.15-10;
          target=Math.min(target,Math.max(0,stop*.55));
          if(target<.5)why='giving way to learner';
        }
      }
      // Short of a narrow place, waiting its turn: tucked in, for the other to come out past it.
      if(place.room<Infinity){
        target=Math.min(target,Math.sqrt(2*2.2*Math.max(0,place.room-.3)));
        if(target<.5&&(!why||why.startsWith('facing ')||why.startsWith('waiting for ')))why=`waiting for ${place.who}`;
      }
      // Buses: pull up at each bus stop on their side, wait, then go on.
      // (Not in front of the learner's car on a decision test's streets: that car drives itself and does not go round it, and
      // to stand behind a bus at its stop with the other lane clear is no way to drive. Cambridge 1, the owner's drive.)
      if(car.kind==='bus'){
        const followed=!!this.options.careful&&this.leadsLearner(car.pose,learner);
        if(followed)d.dwell=0;
        // (People get on and off: not one tucked in for the learner to go close by.)
        if(d.dwell>0){d.dwell-=dt;target=0;if(why==='letting learner by')why='at its stop'}
        else for(const [k,stop] of (this.options.busStops??[]).entries()){
          if(d.served.has(k))continue;
          const dx=stop.x-pos.x,dz=stop.z-pos.z,along=dx*fwd.x+dz*fwd.z,left=dx*fwd.z-dz*fwd.x;
          if(along<-2||along>40||left<.5||left>7)continue;
          if(followed){d.served.add(k);continue}
          // The bus's front stops level with the stop.
          const toFront=along-car.halfLength;
          target=Math.min(target,Math.max(0,toFront*.45));
          if(toFront<1.2&&car.speed<.4){d.dwell=8;d.stop=k;d.served.add(k)}
          break;
        }
      }
      // Bends: no faster than a comfortable sideways acceleration allows.
      const p0=this.wayAt(d,d.s),p1=this.wayAt(d,Math.min(d.leg.lengths.at(-1)!,d.s+12));
      const turn=Math.abs(Math.atan2(p0.dir.x*p1.dir.z-p0.dir.z*p1.dir.x,p0.dir.x*p1.dir.x+p0.dir.z*p1.dir.z));
      target=Math.min(target,Traffic.bendSpeed(turn));
      // Parked cars on this side ahead: ease towards the crown of the road to pass them, back to the lane after;
      // with traffic coming the other way, wait behind them until it has passed.
      this.takeLane(d,learner);
      let want=laneAt(d.leg,d.s);
      if((squeeze||learnerOut)&&d.leg.road)want=Math.min(d.leg.lane+TUCK,d.leg.road.lanes.width*d.leg.road.lanes.count/2-car.halfWidth-.1);
      const obstacles=learnerStopped&&learnerAlong>-7&&learnerAlong<30?[...this.parkedBy(d),learner.pose.position]:this.parkedBy(d);
      // The nearest one ahead (or still alongside).
      let pass:{q:Vec2&Partial<KerbFootprint>;along:number;left:number;isLearner:boolean;qHalfLength:number}|null=null;
      // (The learner standing beyond the nearest parked car: out far enough for both.)
      let learnerToPass:{along:number;left:number}|null=null;
      // (Out alongside a parked car on its side: it cannot pull back in here.)
      let alongside=false;
      // (On the streets of a question. In free drive one tucked in still squeezes along by those parked, as before: the learner
      // may stand in the middle of a street with cars parked along both sides, and nobody would get by.)
      const streets=!!this.options.learnerWay;
      // (A cyclist everywhere: it rides by the kerb, in line with those parked there, and in free drive went straight through them. A bus too,
      // but by the learner standing: one went through eight in a row, 13 m from the learner. Gillingham.)
      // (Nor one that backed to tuck in behind one parked there, once the learner is by: out round it first, then on. It cut its corner off. Leicester.)
      const inLine=streets||car.kind==='cycle'||isLong(car.kind)&&!(learnerStopped&&learnerAlong>-7&&learnerAlong<30)||!!d.wentBack&&learnerAlong<0;
      if(d.leg.lane>0)for(const q of obstacles){
        const dx=q.x-pos.x,dz=q.z-pos.z,along=dx*fwd.x+dz*fwd.z;
        if(along>=PASS_AHEAD||along<-8)continue;
        // (On its own side of the road, wherever across it this one is: tucked in to the kerb, or a cyclist, it is in line
        // with those parked there, not beside them, and drove into them.)
        // How far it is to this car's left, measured across the road where it stands (on a bend, measured across
        // this car's own heading, a car parked at the kerb ahead looks to be nearly straight ahead).
        const at=this.wayAt(d,Math.max(0,Math.min(d.leg.lengths.at(-1)!,d.s+along)));
        const left=(q.x-at.x)*at.dir.z-(q.z-at.z)*at.dir.x-d.lat;
        const isLearner=q===learner.pose.position;
        const qHalfLength=isLearner?2.15:(q as Partial<KerbFootprint>).halfLength??2.2;
        // (Alongside one on its side, measured from its lane: out round the learner it is further to the left.)
        if(!isLearner&&Math.abs(along)<qHalfLength+car.halfLength+.5&&left>.4&&d.lat+left-d.leg.lane<3.2)alongside=true;
        // Behind it once the two cars no longer overlap along the road (and a little more).
        if(along<-(qHalfLength+car.halfLength+.5)||along>=PASS_AHEAD||(isLearner?!canGoRound(roundSpare):(inLine?d.lat:0)+left<=.4)||left>=3.2)continue;
        if(!pass||along<pass.along)pass={q,along,left,isLearner,qHalfLength};
        if(isLearner)learnerToPass={along,left};
      }
      if(!pass)d.heldBack=false;
      if(learnerAlong<-BACKED_FOR||!pass&&learnerAlong<0)d.wentBack=false;
      if(pass){
        const {q,along,left,isLearner,qHalfLength}=pass;
        // Not yet out, and someone coming: wait behind it until they have passed. Once out alongside it, carry on
        // past it (oncoming traffic waits): never back into the lane through it.
        // Out but not yet alongside it, and no room to squeeze by a car coming: back into the lane behind it, and wait
        // there until nothing is coming (not edging out again into the same squeeze: held back).
        // (One standing a while well beyond it, as behind the learner's car, is not coming: round it first.)
        const behind=along>qHalfLength+car.halfLength+.8;
        // (Out, and stopped by one coming: back in, too.)
        const stoodOut=streets&&car.speed<.1&&!!d.why?.startsWith('blocked by');
        // (Nor one standing behind the learner, where the way round the learner is clear of it too: Folkestone, Westbourne Gardens, for good.)
        const roundAt=Math.max(roundRight().edge+car.halfWidth+.05,Math.min(d.leg.lane-2.6,learnerAcross-learnerHalf-car.halfWidth-Math.max(.4,roundClear)));
        const passes=(o:typeof oncoming[number])=>isLearner&&facingIdle&&!!o.stood&&o.along>learnerAlong&&o.edge!==undefined&&o.edge>roundAt+car.halfWidth+.1;
        d.heldBack=behind&&!alongside&&!place.going&&((oncoming.some(o=>!passes(o)&&o.along<along+(o.stood&&(streets||facingIdle&&learnerAlong>0&&learnerAlong<o.along)?10:25))&&(d.lat>d.leg.lane-.2||!!d.heldBack))||blocked||oncoming.some(o=>o.blocks&&!passes(o))||stoodOut);
        // (Nor with the learner's car beside it, or just past it, and no room between the two: it went by through the van. Guildford 1, Old Farm Road.)
        if(planned&&!isLearner&&along>qHalfLength+car.halfLength&&Math.cos(learner.pose.heading-car.pose.heading)<-.5&&learnerAlong>0&&Math.abs(learnerAlong-along)<qHalfLength+2.15+car.halfLength
          &&d.lat+left-((q as Partial<KerbFootprint>).halfWidth??.9)-learnerAcross-learnerHalf<2*car.halfWidth+BETWEEN)d.heldBack=true;
        if(d.heldBack){target=Math.min(target,Math.max(0,(along-qHalfLength-car.halfLength-2.5)*.5));car.speed=Math.min(car.speed,target+.5);if(target<.5&&!why)why='held back'}
        else if(!isLearner){
          // Out far enough to clear its side (its own width, not a typical car's) with a little room.
          const qHalfWidth=(q as Partial<KerbFootprint>).halfWidth??.9;
          want=Math.min(d.leg.lane,d.lat+left-qHalfWidth-car.halfWidth-(tight?.1:.35));
          // (From close behind it, out first, then on.)
          const nose=along-qHalfLength-car.halfLength;
          if(inLine&&nose>-.3&&nose<SLOW_FROM&&left-qHalfWidth-car.halfWidth<.05)target=Math.min(target,Math.max(.6,(nose-.4)*.8));
        }
        // Out round the learner: well clear of it, as far as the road (and anything parked on the far side) allows.
        if(!d.heldBack&&learnerToPass)
          want=Math.min(want,roundAt);
      }
      // Tucked in for a car coming out past parked cars (not while alongside a parked car on this side).
      const besideParked=!!pass&&!pass.isLearner&&pass.along<pass.qHalfLength+car.halfLength+1;
      if(tuck&&!besideParked&&d.leg.road)want=Math.max(want,Math.min(d.leg.lane+.55,d.leg.road.lanes.width*d.leg.road.lanes.count/2-car.halfWidth-.05));
      // A cyclist ahead in this lane: pass it with 1.5 m to spare (rule 163) when the road ahead is clear of oncoming
      // traffic, no junction is close and there is room to pull in ahead of it; otherwise stay behind it, following, as any
      // slower vehicle. (One waiting behind a bus at its stop was passed, and the car stood beside it over the middle of the road: Brentwood 1.)
      const pullsIn=(o:Driver,front:number)=>{
        const inLane=(q:Pose,half:number)=>{
          const dx=q.position.x-pos.x,dz=q.position.z-pos.z,along=dx*fwd.x+dz*fwd.z;
          return along>front&&along-half<front+2*car.halfLength+PULL_IN&&d.lat+dx*fwd.z-dz*fwd.x>d.leg.lane-1.3&&Math.cos(q.heading-car.pose.heading)>.7;
        };
        return !inLane(learner.pose,2.15)&&!this.others.some(q=>q.halfLength>.5&&inLane(q.pose,q.halfLength))
          &&!this.drivers.some(q=>q!==d&&q!==o&&q.car.visible&&q.car.kind!=='cycle'&&inLane(q.car.pose,q.car.halfLength));
      };
      // (Nor short of lights, those in the middle of a road too, whatever they show: round one waiting at a red, cars stood in a row on the wrong
      // side of the road, and came back in by the learner's car. Stafford 2, Doxey Road.)
      // (Nor short of a crossing, a zebra or any other: Highway Code rule 191.)
      const crossingBy=(far:number)=>[...this.lights,...this.crossingLines].some(st=>{
        const dx=st.lane.x-pos.x,dz=st.lane.z-pos.z,on=dx*fwd.x+dz*fwd.z;
        return on>0&&on<far&&Math.abs(dx*fwd.z-dz*fwd.x)<6&&Math.sin(st.heading)*fwd.x-Math.cos(st.heading)*fwd.z>.8;
      });
      // How far on its nose is as it pulls in ahead of one at `speed` riding `along` ahead of it, getting up to its own speed as it goes, and has room to stop then.
      const passed=(along:number,speed:number)=>{
        let on=0,theirs=along+CYCLE.halfLength+car.halfLength+PULLS_IN,v=car.speed;
        for(let t=0;on<theirs&&t<PASS_LONGEST;t+=.25){v=Math.min(Math.max(v,d.leg.cruise),v+ACCEL*.25);on+=v*.25;theirs+=speed*.25}
        return on+car.halfLength+v*v/(2*BRAKE)+GAP;
      };
      // Whether it could not stop any more after that behind someone standing in its lane further on, or at lights not on green. (Off round one riding up to a
      // queue at red lights, 53 m short of them, it stood beside them for a minute, in the learner's way: Southend 1, London Road.)
      const stopsFor=(o:Driver,far:number)=>{
        const stood=(q:Pose,half:number,speed:number)=>{
          const dx=q.position.x-pos.x,dz=q.position.z-pos.z,on=dx*fwd.x+dz*fwd.z;
          return Math.abs(speed)<ON_THE_MOVE&&on>0&&on-half<far&&Math.abs(d.lat+dx*fwd.z-dz*fwd.x-d.leg.lane)<1.5&&Math.cos(q.heading-car.pose.heading)>.7;
        };
        return this.lights.some(st=>{
          const dx=st.lane.x-pos.x,dz=st.lane.z-pos.z,on=dx*fwd.x+dz*fwd.z;
          return st.state!=='green'&&on>0&&on<far&&Math.abs(dx*fwd.z-dz*fwd.x)<6&&Math.sin(st.heading)*fwd.x-Math.cos(st.heading)*fwd.z>.8;
        })||stood(learner.pose,2.15,learner.speed)||this.others.some(q=>q.halfLength>.5&&stood(q.pose,q.halfLength,q.speed))||this.drivers.some(q=>q!==d&&q!==o&&q.car.visible&&stood(q.car.pose,q.car.halfLength,q.car.speed));
      };
      // (Nor at roadworks: there it follows.)
      if(car.kind!=='cycle'&&d.leg.road&&!giveWay&&!nearWorks(this.works,pos))for(const o of this.drivers){
        if(o.car.kind!=='cycle'||!o.car.visible||o===d)continue;
        const dx=o.car.pose.position.x-pos.x,dz=o.car.pose.position.z-pos.z,along=dx*fwd.x+dz*fwd.z,left=dx*fwd.z-dz*fwd.x;
        if(along<-(car.halfLength+2)||along>30||Math.cos(o.car.pose.heading-car.pose.heading)<.8||Math.abs(left)>3)continue;
        // (Already alongside: carry on past it. On a road too narrow for that room, it waits behind.)
        const past=d.lat+left-(CYCLE.halfWidth+car.halfWidth+CYCLE_ROOM);
        if(along<car.halfLength+1||(past>-(roadHalfWidth(d.leg.road)-car.halfWidth)&&!oncoming.some(x=>x.along<along+70)&&(this.options.careful||!this.learnerMeets(d,learner,along+70))&&remaining>along+25&&!crossingBy(along+25)&&pullsIn(o,along+CYCLE.halfLength)&&!stopsFor(o,passed(along,o.car.speed))))
          want=Math.min(want,past);
      }
      const tuckIn=d.leg.road?Math.min(d.leg.lane+TUCK,d.leg.road.lanes.width*d.leg.road.lanes.count/2-car.halfWidth-.1):d.leg.lane;
      // (At a dead end it pulls in to the kerb, as if parked, out of the way of anything behind.)
      if((giveWay||place.room<12||why==='dead end')&&!besideParked)want=Math.max(want,tuckIn);
      // Tucked in after backing up: wait there for the one it made room for to come by.
      if(d.yieldTo){
        const y=d.yieldTo,them=this.other(y.for,learner);
        y.waited+=dt;
        const along=them?(them.pose.position.x-pos.x)*fwd.x+(them.pose.position.z-pos.z)*fwd.z:-Infinity;
        // (The learner getting nowhere a while, standing or edging to and fro, is waiting for it: it goes, edging by,
        // and does not back up for the learner again for a while. Only where there is room to get by it: beside it, or
        // round it on the right; stood a long while, with next to nothing to spare.)
        const spare=this.learnerIdle>12?0:.03;
        const roomBy=d.lat-learnerAcross>=car.halfWidth+learnerHalf+spare||canGoRound(spare);
        // (Or, with no room by it, still not coming though the way is clear: this car drives up to it, not standing for
        // ever a good way off.)
        const notComing=this.learnerIdle>12&&y.waited>12&&along>car.halfLength+2.15+8;
        const learnerWaiting=y.for==='learner'&&this.learnerIdle>5&&y.waited>5&&(roomBy||notComing);
        if(learnerWaiting)d.faceOff=-15;
        // (Another held up behind the learner, standing between them, is not coming.)
        const heldUp=y.for!=='learner'&&this.learnerIdle>5&&learnerAlong>0&&learnerAlong<along&&this.inWay(d,learner.pose.position,40);
        // (That one waits its turn at a narrow place for those coming this way: this one goes. And one ahead in the same
        // queue, backed for as it backed itself, and done with that: it is followed again.)
        // (Its turn after the learner's: only with the learner coming along behind this one, which goes through first. Preston 1.)
        const theirs=this.drivers.find(o=>o.car.id===y.for),along0=Math.cos((them??car).pose.heading-car.pose.heading);
        // (Backed for one turning across it: until that one has come round, and is by. It came straight up again, and they took turns.)
        if(y.across){if(!theirs||theirs.backing||y.waited>ACROSS_WAITS||!!theirs.leg.road&&(theirs.leg!==y.across||Math.hypot(theirs.car.pose.position.x-pos.x,theirs.car.pose.position.z-pos.z)>ACROSS_GONE))d.yieldTo=undefined;else{target=0;why=`letting ${y.for} by`}}
        // (Backed off a corner for the learner: until that one is by, or does not come.)
        else if(y.askew){if(along<0||along>ASKEW_GONE||y.waited>ACROSS_WAITS||y.waited>CORNER_WAITS&&this.learnerIdle>CORNER_WAITS)d.yieldTo=undefined;else{target=0;why=`letting ${y.for} by`}}
        // (Backed off the learner's way: until that no longer comes across its own, or the learner does not come. Still in it, with no room left
        // behind it before: back again.)
        else if(y.tries!==undefined&&planned&&y.for==='learner'){
          if(y.waited>BACKS_AGAIN&&this.inTheirWay(d,planned)){d.yieldTo=undefined;if(y.tries<BACK_TRIES&&this.placeOff(d,planned))d.backing={for:y.for,moved:0,tries:y.tries};else d.faceOff=-10}
          else if(this.learnerIdle>WAY_FREE_WAITS&&y.waited>WAY_FREE_WAITS||!this.comesIntoWay(d,planned))d.yieldTo=undefined;
          else{target=0;why='letting learner by';want=d.lat}
        }
        // (Behind such a one: until that goes on.)
        else if(y.tries!==undefined){if(!theirs?.car.visible||!theirs.backing&&!theirs.yieldTo||y.waited>40)d.yieldTo=undefined;else{target=0;why=`letting ${y.for} by`}}
        else if(theirs&&(along0<-.5&&theirs.car.speed<.3&&(theirs.turn?.room??Infinity)<4&&theirs.turn!.who!=='queue'&&(theirs.turn!.who!=='learner'||learnerAlong<0&&Math.cos(learner.pose.heading-car.pose.heading)>.5)||y.for!=='learner'&&along0>.7&&!theirs.backing&&!theirs.yieldTo))d.yieldTo=undefined;
        else if(!them||!this.inWay(d,them.pose.position,40,this.widthBy(d,them))||y.waited>(y.madeDo?MADE_DO:40)||learnerWaiting||heldUp)d.yieldTo=undefined;
        // Still in its way (it stands close, not getting by): back up further, for more room.
        // (Not the learner standing a while with room to get by it: that one is waiting for this car, which goes.)
        else if(!y.madeDo&&y.waited>4&&(Math.abs(them.speed)<.3||y.for==='learner'&&this.learnerIdle>5)&&along<car.halfLength+them.halfLength+12&&(y.extra??0)<24&&!(y.for==='learner'&&this.learnerIdle>5&&roomBy)){
          d.yieldTo=undefined;d.backing={for:y.for,moved:0,extra:(y.extra??0)+8};
        }
        // (One that cannot come by until this one goes, its queue waiting for another that waits for this: this one goes.)
        else if(theirs&&y.waited>MAKE_ROOM&&theirs.car.speed<.3&&this.heldUpBy(theirs)!==d&&(this.waitsOn(theirs,car.id)||this.comesRoundTo(theirs,car.id))){d.yieldTo=undefined;d.faceOff=-10}
        else{target=0;why=`letting ${y.for} by`;want=Math.max(want,tuckIn)}
      }
      // Going by the learner (round it, or tucked in to make room): kept clear of it sideways until by, not back to the
      // middle of its lane alongside it, into it.
      // (Alongside it only: behind it, it can still pull back in behind it.)
      // (Standing or moving off: either way, not back into the lane beside it.)
      // (Nor, just behind it, its front within a metre of the learner's back: pulled in across behind it from there, its
      // front corner would catch the learner's.)
      // (And one coming the other way, alongside: not pulled out across into it, round something on its
      // side, as it comes by.)
      const comingBy=Math.cos(learner.pose.heading-car.pose.heading)<-.5;
      // (Met on its planned way: over towards this side's kerb in good time, as far as leaves ROOM_BY between the two.)
      // (Just past where the road splits its lane comes back over, and it swung round at the learner's car: there it stays out until by: Knaresborough 1, York Road.)
      const splitting=d.leg.splitStart!==undefined&&d.s<(d.leg.easeStart??SPLIT_EASE);
      // (And where a one-way half runs into a two-way road, as its lane moves over, and a little before: Bristol Kingswood 5, Station Road Link.)
      const joining=!!planned&&comingBy&&!isLong(car.kind)&&d.leg.road!==null&&d.leg.splitEnd!==undefined&&!d.leg.onOneWay&&d.leg.lengths.at(-1)!-d.s<(d.leg.easeEnd??SPLIT_EASE)+JOIN_FROM;
      if(planned&&comingBy&&d.leg.road&&(d.leg.lane>0||d.leg.road.oneway)&&learnerAlong>-(car.halfLength+2.15+.5)&&learnerAlong<ROOM_FROM&&learnerAcross<d.lat)
        want=Math.max(want,Math.min(splitting?laneAt(d.leg,d.s)+TUCK:joining?Math.max(tuckIn,laneAt(d.leg,d.s+1)+TUCK):tuckIn,learnerAcross+car.halfWidth+Math.min(learnerHalf,LEARNER_ASKEW)+ROOM_BY));
      // (And by the ways the two are going, where those run closer than their lanes, or at an angle: two one-way roads drawn to meet a two-way one at a
      // point, both ways pinch in towards it, and by the middle of the road there had been room. Tilbury 1, Marshfoot Road; Stafford 2,
      // Doxey Road: stopped 0.1 m apart.)
      let staysOut=false;
      if(planned&&comingBy&&!isLong(car.kind)&&d.leg.road&&(d.leg.lane>0||d.leg.road.oneway)&&learnerAlong>-(car.halfLength+2.15+.5)&&learnerAlong<PASSING_FROM){
        // (And beside it, not back towards it on to a road whose lane begins there.)
        staysOut=learnerAlong<car.halfLength+2.15+.5&&learnerAcross<d.lat&&d.lat>laneAt(d.leg,d.s)&&this.onRoad(d,d.lat);
        // (Slowed for it in good time: a third of a metre off, it goes by at a walking pace.)
        if(joining&&(staysOut?d.lat-learnerAcross<car.halfWidth+learnerHalf+JOIN_ROOM:this.overFor(d,planned)>0))target=Math.min(target,Math.sqrt(JOIN_BY**2+2*SLOWS_JOINING*Math.max(0,learnerAlong-car.halfLength-2.15-1)));
        if(staysOut)want=Math.max(want,d.lat,joining?laneAt(d.leg,d.s+1)+JOIN_OVER:-Infinity);
        else{const over=this.overFor(d,planned);if(over)want=Math.max(want,laneAt(d.leg,d.s)+over)}
      }
      if(d.leg.road&&learnerAlong>-(car.halfLength+2.15+.5)&&learnerAlong<car.halfLength+2.15+(comingBy?2:1)&&(comingBy||Math.cos(learner.pose.heading-car.pose.heading)>.5)){
        const clear=car.halfWidth+.9+.45;
        // (Nor back over towards it while it is beside: turning in, it is nearer at its corners than across the middle: Bredbury 2.)
        if(learnerAcross<d.lat&&d.lat-learnerAcross>clear-.6)want=Math.max(want,Math.min(tuckIn,Math.max(learnerAcross+clear,this.options.careful&&comingBy?d.lat:-Infinity)));
        else if(learnerAcross>d.lat&&learnerAcross-d.lat>clear-.6)want=Math.min(want,learnerAcross-clear);
      }
      // Round the cones of roadworks, once its turn has come.
      const works=this.works.length&&d.leg.road?roundWorks(this.works,{road:d.leg.road,dir:d.leg.dir,along:d.leg.endAlong!-d.leg.dir*(d.leg.lengths.at(-1)!-d.s),lat:d.lat,speed:car.speed,halfWidth:car.halfWidth,halfLength:car.halfLength},place.going):null;
      if(works){want=Math.min(want,works.lat);target=Math.min(target,works.speed)}
      // Nor in to the kerb where one is parked beside it; nor out, for one further on, into one parked on the other side.
      // (In a free drive, going round one at its own kerb it is kept out of those at the other, down the middle of the gap where that is narrow;
      // over to its own kerb for one coming the other way, as it was: kept off those there too, two stood nose to nose for minutes. Cardiff.)
      const beside=this.parkedRoom(d);
      if(streets)want=Math.min(Math.max(want,beside.right),beside.left);
      else if(want<d.leg.lane)want=Math.max(want,beside.right>beside.left?(beside.right+beside.left)/2:beside.right);
      // Its wheels stay on the road, whatever it is going round. (Where a road splits, as far over as its lane there is.)
      if(d.leg.road){
        const room=Math.max(roadHalfWidth(d.leg.road)-car.halfWidth-.05,0),lane=laneAt(d.leg,d.s);
        if(joining&&want>Math.max(room,lane))for(const top=Math.max(room,lane);want>top&&!this.onRoad(d,want);)want=Math.max(top,want-.02);
        if(!((splitting||staysOut||joining)&&want>lane&&this.onRoad(d,want)))want=Math.max(Math.min(-room,lane),Math.min(Math.max(room,lane),want));
      }
      if(isLong(car.kind))want=this.busOver(d,want);
      const lat0=d.lat;
      // (On a turn, for a car parked just round it: over only as far as its wheels stay on the road.)
      const lane=d.leg.road?laneAt(d.leg,d.s):d.leg.lane;
      if(Math.abs(want-lane)>.05&&this.bending(d))want=lane+(want-lane)*([1,.75,.5,.25].find(k=>this.onRoad(d,lane+(want-lane)*k))??0);
      // (Stood for one of a question's own coming the other way, it pulls out round what is parked once that is by: it went on over to the middle
      // as it stood there, and that one drove into its side. Chippenham 1, Woodlands Road.)
      if(want<d.lat&&car.speed<STANDS_OVER&&this.others.some(o=>o.speed>.5&&this.ownComes(d,o.pose,o.halfLength)))want=d.lat;
      // (As fast as its lane itself moves over, where a two-way road becomes a one-way street: behind it, its wheels were
      // over the kerb.)
      const over=d.leg.road&&dt>0&&d.leg.splitStart!==undefined&&d.s<(d.leg.easeStart??0)+2?Math.max(SIDEWAYS,Math.abs(laneAt(d.leg,d.s+car.speed*dt)-lane)/dt+LANE_CATCH):SIDEWAYS;
      // (Slipping by another, it keeps its line: back over to its lane, it was in the same place as that one. Bradford, Toller Lane.)
      if(d.slip)want=d.lat;
      // (Kept in, or over again, by one coming by, with one parked ahead of it: slowly enough from there to stop behind that one, looked at from
      // 4 m only it drove into its back at 3 m/s: Cardiff Llanishen 3, Parc Tŷ Glas. Or, out already and too near to stop, by it first: Cookstown 1,
      // Sandholes Road, 7 m/s.)
      if(streets&&pass&&!pass.isLearner){
        const nose=pass.along-pass.qHalfLength-car.halfLength,clear=d.lat+pass.left-((pass.q as Partial<KerbFootprint>).halfWidth??.9)-car.halfWidth-.1;
        if(nose>-.3&&want>clear&&d.lat<clear+.25&&car.speed**2>2*BRAKE*Math.max(0,nose-.4))want=clear;
        else if(nose>=SLOW_FROM&&want>clear)target=Math.min(target,Math.sqrt(((SLOW_FROM-.4)*.8)**2+2*SLOWS*(nose-SLOW_FROM)));
      }
      d.lat+=Math.max(-over*dt,Math.min(over*dt,want-d.lat));
      const counted=d.heldBy;
      // Its whole body a little further on against every other vehicle's (a bus's corner sweeping round a turn, a car
      // waiting at a give way line beside the way in): hold where moving on would run into one it is not touching yet.
      // (On its way right past one, until it is: out of time half way, it stood there touching it.)
      if(d.slip)d.slip=Math.max(this.drivers.some(o=>o.stay?.for===d)?dt:0,d.slip-dt);
      if(d.stay){
        const o=d.stay.for,q=o.car.pose.position;d.stay.left-=dt;
        if(d.stay.left<=0||!o.car.visible||Math.hypot(q.x-pos.x,q.z-pos.z)>car.halfLength+o.car.halfLength+1)d.stay=undefined;
        else{target=0;car.speed=0;why=`letting ${o.car.id} by`}
      }
      if(car.speed>.05||target>.05){
        const step=.5+car.speed*.4,boxOf=(c:TrafficCar,ahead=0)=>({id:c.id,cx:c.pose.position.x+Math.sin(c.pose.heading)*ahead,cz:c.pose.position.z-Math.cos(c.pose.heading)*ahead,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength+.1});
        const next=boxOf(car,step),now=boxOf(car);
        // (As it goes, not straight on: round a bend its side, or a bus's corner, comes somewhere else.)
        const soon=(k:number)=>{if(d.s+k>d.leg.lengths.at(-1)!)return {...boxOf(car,k),halfD:car.halfLength};const q=this.bodyAt(d,d.s+k,d.lat);return {id:car.id,cx:q.x,cz:q.z,heading:headingFromDirection(q.dir),halfW:car.halfWidth,halfD:car.halfLength}};
        let held:Driver|undefined;
        const close=[soon(.15),soon(.3+car.speed*.15)],here={...now,halfD:car.halfLength};
        // (One is backing to make room for it: until there is some. On at the first half metre, it stood against the other's front, and that
        // one could back no further: The Roddens, Larne.)
        const maker=this.drivers.find(o=>o.car.visible&&o.backing?.for===car.id&&!!o.backing.least&&o.backing.moved<ROOM_MADE&&Math.hypot(o.car.pose.position.x-pos.x,o.car.pose.position.z-pos.z)<car.halfLength+o.car.halfLength+ROOM_MADE);
        if(maker){target=0;car.speed=0;why=`waiting for ${maker.car.id}`}
        for(const o of this.drivers){
          // (Not one coming the other way: squeezing past each other on a narrow street is handled above, by centimetres.
          // One coming at an angle is, as where a dual carriageway's two ways meet the road they split from.)
          if(o===d||!o.car.visible||Math.hypot(o.car.pose.position.x-pos.x,o.car.pose.position.z-pos.z)>car.halfLength+o.car.halfLength+step+2)continue;
          // (Waved on out of a knot, it edges by those standing still, as drivers squeeze past each other.)
          const squeezes=d.through===o||!!(d.waved||d.out)&&o.car.speed<.3;
          if(d.slip&&o.car.speed<.3)continue;
          if(!squeezes&&Math.cos(o.car.pose.heading-car.pose.heading)<-.9)continue;
          // (Nor one it has all but passed, coming the other way: their back corners side by side, each stood for the other,
          // though on is away from it.)
          if(Math.cos(o.car.pose.heading-car.pose.heading)<-.7&&(o.car.pose.position.x-pos.x)*fwd.x+(o.car.pose.position.z-pos.z)*fwd.z<-(car.halfLength+o.car.halfLength)*PASSED)continue;
          // (Nor one standing beside it, going the same way, its middle behind this one's: not in front of it, and on is away from it. The
          // exact check below keeps the two apart. Dorchester: a motorbike beside a car that could only back.)
          if(this.pastBeside(d,o,car.pose))continue;
          const ob=boxOf(o.car);
          // Never into one, whoever waved it on: held there, the other of two tangled drives out of it instead, and if
          // that one cannot either, it backs (or, out on the junction, slips by).
          if(squeezes){
            const them={...ob,halfD:o.car.halfLength};
            if(!close.some(b=>boxesOverlap(b,them))||boxesOverlap(here,them)){if(d.through===o)d.held=0;continue}
            target=0;car.speed=0;
            // (Nor sideways into it; away from it, or over to its kerb, it still moves.)
            if(boxesOverlap(soon(0),them))d.lat=lat0;
            why=`blocked by ${o.car.id}`;held=o;
            if(d.through===o&&(d.held=(d.held??0)+dt)>2.5){
              d.held=0;d.through=undefined;
              if(o.gaveUp===car.id){o.gaveUp=undefined;if(d.leg.road&&d.s>4)d.backing={for:o.car.id,moved:0};else this.slipBy(d,o)}else{d.gaveUp=o.car.id;o.through=d}
            }
            break;
          }
          if(boxesOverlap(next,ob)&&!boxesOverlap(now,ob)){target=0;car.speed=Math.min(car.speed,1);why=`blocked by ${o.car.id}`;held=o;break}
        }
        // Held by one standing in its way at a junction (a bus swinging out past a car at its line): the one on its road backs
        // to make room. Or on a bend, that one waiting for this one in turn.
        this.tangled(d,held,dt);
        if(car.speed>2){d.tries=d.outs=0;d.leans=undefined}
        // (And a scenario's own road users, standing (a car waiting at a junction's mouth) or on the move: a bus's
        // body sweeping round a mini-roundabout is held short of one going by it.)
        for(const o of this.others){
          if(Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)>20)continue;
          const ob={id:o.id,cx:o.pose.position.x,cz:o.pose.position.z,heading:o.pose.heading,halfW:o.halfLength>1?.9:.3,halfD:o.halfLength+.1};
          if(boxesOverlap(next,ob)&&!boxesOverlap(now,ob)){target=0;car.speed=Math.min(car.speed,1);why=`blocked by ${o.id}`;break}
        }
      }
      // (Going on through amber: nothing else in its way and the learner not near, it keeps its speed to the line.)
      if(goFloor>0&&why===''&&Math.hypot(learner.pose.position.x-pos.x,learner.pose.position.z-pos.z)>25)target=Math.max(target,goFloor);
      if(following&&gap<Infinity&&target>=.05){
        // The Intelligent Driver Model: towards the speed wanted, keeping a gap that grows with speed and closing speed.
        const v=car.speed;
        const a=pull(car),sStar=IDM.s0+Math.max(0,v*IDM.T+v*(v-leadSpeed)/(2*Math.sqrt(a*IDM.b)));
        const acc=a*(1-Math.pow(Math.min(3,v/target),4)-(sStar/Math.max(.1,gap))**2);
        car.speed=Math.max(0,v+Math.max(-BRAKE,Math.min(a,acc))*dt);
      }
      else car.speed=car.speed<target?Math.min(target,car.speed+pull(car)*dt):Math.max(target,car.speed-BRAKE*dt);
      // Never into touch, whatever else it means to do: a step (on along its way, or across it) that would bring its body
      // within KEEP_OFF of the learner's, or of a scenario's own road user, nearer than it is now, is not taken. It stands
      // where it is; one closing in on it is no fault of this car's. (Every rule above keeps it off them in its own case;
      // this is the last word where those cases meet.) Edging by the learner standing in its way, it may come nearer
      // than that, as drivers squeeze by, but never into touch.
      // (Standing too, on a question's streets: in a road user's way, it eases back.)
      // (Held off it a while with the learner standing too: by it at a crawl, as one edging past does, a hand nearer but never touching.
      // Held at arm's length both stood there for good: beside it, or its back swinging out round a bend.)
      const off=!this.options.careful&&d.waited>3&&this.learnerIdle>3;
      if(off&&Math.hypot(learner.pose.position.x-pos.x,learner.pose.position.z-pos.z)<car.halfLength+4)car.speed=Math.min(car.speed,1);
      if((car.speed>0||d.lat!==lat0||this.options.careful&&this.others.some(o=>o.speed>2))&&this.keepOff(d,lat0,learner,dt,why.includes('creeping past')||off))why=`kept off${why?` (${why})`:''}`;
      // (Waiting at a red light is not being stuck.)
      d.waited=car.speed<.2&&d.dwell<=0&&why!=='lights'&&why!=='zebra'?d.waited+dt:0;
      d.why=why;
      // (As it was before this step, to take it back below.)
      const was={...d,lat:lat0},wasPose=car.pose,edging=why.includes('creeping past')||off;
      // (The curve of a turn is shorter than the roads it stands for: that much faster along them, only as far as it goes.)
      {
        const b=this.bending(d),far=car.speed*dt;
        if(!b)d.s+=far;
        else{const all=b.before+b.middle+b.after,k=all/b.lengths.at(-1)!,left=Math.max(0,all-this.into(d,b));d.s+=far*k<=left?far*k:left+(far-left/k)}
      }
      // On to the next leg (through the junction), or away if there is none.
      while(d.s>=d.leg.lengths.at(-1)!){
        const over=d.s-d.leg.lengths.at(-1)!;
        if(d.leg.road===null){
          if(!d.next){if(this.seen(car.pose.position,learner)){d.s=d.leg.lengths.at(-1)!;car.speed=0;break}car.visible=false;break}
          // (Off a bigger roundabout's way round, drawn in its lane: in the way out's lane from the start.)
          // (And off a mini-roundabout: as far to one side of the lane out as it was of its way through.)
          if(d.leg.ring||d.leg.inLane)d.lat+=laneAt(d.next,0);
          if(this.bending(d))d.lat+=laneAt(d.next,0)-d.leg.lane;
          // (Off the junction: a roundabout's signal is kept until the car has left it.)
          if(isLong(car.kind)){d.past=[d.leg,...d.past??[]].slice(0,6);if(d.bend?.turn&&d.bend!==d.outOf){d.before=d.outOf;d.outOf=d.bend}}
          d.came=[d.leg,...d.came??[]].slice(0,CAME_BY);
          d.leg=d.next;d.next=null;d.s=over;d.deadEnd=undefined;d.atLine=undefined;d.ringEdge=undefined;d.signal=undefined;
          if(d.leg.then){d.upcoming=d.leg.then;d.signal=this.signalFor(d.leg,d.upcoming)}
          continue;
        }
        // (Chosen in good time; again now if it has since been closed: a junction kept clear for a moment in hand.)
        // (Not one already on the curve into it: that goes on round. Another road chosen there, it was set down at the start of that,
        // up to 7 m from where it had been, 23 m from the learner: Stafford 2, County Road.)
        const closed=!(d.leg.road&&d.upcoming&&this.bending(d))&&!(d.goes==='never'||d.goes==='before')&&!!d.upcoming?.road&&(!!this.options.keepClear||!!this.options.others)&&this.closedTo(d.upcoming.road,d.upcoming.dir);
        const next=d.upcoming!==undefined&&!closed?d.upcoming:this.choose(d.leg,car.kind,learner,car.pose);
        d.upcoming=undefined;
        // No way on (the edge of the area): it waits there while the learner can see it, and goes once it cannot.
        if(!next){if(this.seen(car.pose.position,learner)){d.s=d.leg.lengths.at(-1)!;car.speed=0;break}car.visible=false;break}
        const laneIn=laneAt(d.leg,d.leg.lengths.at(-1)!),turning=this.bending(d);
        if(isLong(car.kind))d.past=[d.leg,...d.past??[]].slice(0,6);
        d.came=[d.leg,...d.came??[]].slice(0,CAME_BY);
        d.next=next;d.leg=d.via?.to===next?d.via.leg:this.connector(d.leg,next);d.via=undefined;d.s=over;d.deadEnd=undefined;d.atLine=undefined;d.ringEdge=undefined;
        // (Round a roundabout: signalling right while going past the exits before its own, as on the way to it.)
        if(!d.leg.ring)d.signal=undefined;
        if(d.leg.ring||d.leg.inLane)d.lat-=laneIn;
        // (On a turn, as far beside the lane as it was: the curve goes from lane to lane.)
        if(turning)d.lat+=d.leg.lane-laneIn;
      }
      if(!car.visible)continue;
      this.place(d);
      // The step as taken, on through a junction too, where its heading turns at once on to the next leg's: taken back
      // if that brought it into touch after all (the check above looks along this leg only).
      let into=this.intoAnother(d,wasPose);
      // (Side by side with one coming by on a narrow street: on without moving over, or over without going on, where one
      // of the two alone keeps clear of it. A bus, straightening up, also on and a little away: its back swung out at a cyclist
      // beside it, and the two stood for good. Atherton 2, Mealhouse Lane.)
      if(into&&d.leg===was.leg){
        const s=d.s,lat=d.lat;
        for(const [a,b] of [[s,lat0],...(isLong(car.kind)?[[s,lat0+BUS_AWAY],[s,lat0-BUS_AWAY]] as const:[]),[was.s,lat]] as const){
          if(a===s&&b===lat)continue;
          d.s=a;d.lat=b;this.place(d);
          if(!this.intoAnother(d,wasPose)){
            // (Not going on, it is held by that one all the same: never counted, the two stood there for good.)
            if(a!==s){car.speed=0;d.why=why=`blocked by ${into}`;const by=into;this.tangled(d,this.drivers.find(o=>o.car.id===by),dt)}
            into=null;break;
          }
        }
        if(into){d.s=s;d.lat=lat}
      }
      if(into)why=`blocked by ${into}`;
      const touch=!into&&this.intoTouch(car,wasPose,car.pose,learner,edging,d.leaves);
      if(into||touch){Object.assign(d,was);car.pose=wasPose;car.speed=0;d.why=into?why:`kept off${why?` (${why})`:''}`;
        // (Counted here too: put back as it was, it never got to make room. Two turning right across each other from opposite roads, Macclesfield 1,
        // and three in a ring, Larne 1, Pound Street, stood till the last resort.)
        if(into){d.heldBy=counted;this.tangled(d,this.drivers.find(o=>o.car.id===into),dt,ACROSS_BACK)}
      }
      // Signalling: for the turn coming up, in good time (the way on chosen now), round a roundabout and off it.
      {
        const remaining=d.leg.lengths.at(-1)!-d.s;
        // (None found then, every one closed: again before the end, while there is room for a turn. Chosen at the end, it went round on
        // the spot, 2 m in a step. Out of the learner's sight, with none still, it turns off here.)
        if(d.leg.road&&d.upcoming===null&&remaining<TURN_ROOM&&!d.backing&&this.waysFor(d.leg,car.kind).length){
          d.upcoming=this.choose(d.leg,car.kind,learner,car.pose);
          d.signal=this.signalFor(d.leg,d.upcoming);
          if(!d.upcoming&&!this.seen(car.pose.position,learner)){car.visible=false;continue}
        }
        // (And with the learner's car coming the other way, in time to wait for it where it turns right: 27 m out at 12.6 m/s it could no longer stop short.)
        const soon=!!planned&&remaining<DECIDES&&!d.waved&&this.facing(d.leg).length>0&&!this.nodes[d.leg.endNode]?.junction&&this.meetsLearner(d,learner,planned);
        if(d.leg.road&&d.upcoming===undefined&&(soon||remaining<(lanesOn(d.leg.road,d.leg.dir)>1?LANE_AHEAD:SIGNAL_AHEAD))){
          d.upcoming=this.choose(d.leg,car.kind,learner,car.pose);
          d.signal=this.signalFor(d.leg,d.upcoming);
        }
        // (The learner has since stopped just round that corner: another way, where there is one.)
        else if(d.leg.road&&d.upcoming?.road&&remaining<SIGNAL_AHEAD&&this.learnerIdle>1&&!this.bending(d)&&this.justRound(d.leg,startOf(d.upcoming),learner.pose.position)){
          const other=this.choose(d.leg,car.kind,learner,car.pose);
          if(other?.road&&!this.justRound(d.leg,startOf(other),learner.pose.position)){d.upcoming=other;d.signal=this.signalFor(d.leg,other)}
        }
        // (Another has since gone out to the edge of the area that way, to stand there: another way, where there is one.)
        else if(d.leg.road&&d.upcoming?.road&&remaining<SIGNAL_AHEAD&&!this.bending(d)&&this.time>=(d.outAt??0)&&(d.outAt=this.time+1)&&this.queuedOut(d.upcoming as {road:Road;dir:1|-1},car.kind,learner)){
          const other=this.choose(d.leg,car.kind,learner,car.pose);
          if(other?.road&&other.road!==d.upcoming.road){d.upcoming=other;d.signal=this.signalFor(d.leg,other)}
        }
        // (Leading the learner to a junction since kept clear, about to turn there: straight on through it after all, where it
        // can (choose). Asked once.)
        else if(d.leg.road&&d.upcoming?.road&&d.led!==d.leg&&this.options.keepClear&&!this.bending(d)&&this.inQuiet(d.leg.points.at(-1)!)&&this.leadsLearner(car.pose,learner)){
          d.led=d.leg;
          if(Math.abs(turnBetween(endDir(d.leg),startDir(d.upcoming)))>SIGNAL_TURN){d.upcoming=this.choose(d.leg,car.kind,learner,car.pose);d.signal=this.signalFor(d.leg,d.upcoming)}
        }
        // (Until it is nearly round.)
        const b=this.bending(d);
        car.indicating=b&&this.into(d,b)<b.before+b.middle+b.after*.6?b.signal
          :d.leg.road?(remaining<SIGNAL_AHEAD?d.signal??'off':'off')
          :d.leg.ring?(remaining<RING_OFF?'left':d.signal??'off'):this.turnSignal(null,d.leg);
      }
      // Nothing vanishes where the learner can see (the owner's report: cars blocking the road, then gone after a
      // moment). Out of its sight, a car standing a long time comes back elsewhere, as if it had turned off.
      const inView=this.seen(car.pose.position,learner);
      const fromLearner=Math.hypot(car.pose.position.x-learner.pose.position.x,car.pose.position.z-learner.pose.position.z);
      if(fromLearner<CAME_NEAR)this.cameNear.set(car.id,this.time);
      if((d.waited>20||d.leaving)&&!inView){car.visible=false;continue}
      // In (or on its way into) a junction kept clear, out of the learner's sight: it turns off. (So does one going the learner's way
      // ahead of it on the road up to one: come upon there, slowing or at the lights, it was between the learner and the question.)
      if(!inView&&this.options.keepClear&&((this.inQuiet(car.pose.position,10)||this.inQuiet(d.leg.points.at(-1)!)||(!!d.next&&this.inQuiet(d.next.points.at(-1)!)))&&!this.goesOn(d,learner)||this.ledTo(d,learner)
        // (A tall one on the learner's own way ahead of it, wherever the question is: gone before the learner comes up behind it.)
        ||isTall(car.as)&&!!d.leg.road&&this.leadsAlong(d.leg.road,d.leg.dir)
        ||!!d.leg.road&&this.aheadToMeet(d.leg.road,d.leg.dir)&&this.onWayAhead(car.pose.position,Infinity))){car.visible=false;continue}
      // Stopped at a dead end (the end of a cul-de-sac, or the edge of the area), pulled in and parked: gone once out of
      // the learner's sight.
      car.parked=d.why==='dead end'&&car.speed<.2;
      if(car.parked&&!inView){car.visible=false;car.parked=false;continue}
      // Nose to nose with another car where neither can get by (a narrow street), both standing: the one further from
      // the learner backs up to a space and lets the other through (out of the learner's sight, it turns off instead).
      if(d.why?.startsWith('facing ')&&d.waited>6&&!d.yieldTo){
        const o=this.drivers.find(x=>x.car.id===d.why!.slice(7));
        // (Not one already tucked in, letting this one by: this one goes.)
        if(o&&o.car.visible&&o.car.speed<.3&&!o.backing&&o.yieldTo?.for!==d.car.id){
          let backer=fromLearner>=Math.hypot(o.car.pose.position.x-learner.pose.position.x,o.car.pose.position.z-learner.pose.position.z)?d:o;
          // (Only one that has the other in its way backs: one turning off away from it, side on, would stop backing at
          // once, asked again every step, and never drive on.)
          if(!this.inWay(backer,(backer===d?o:d).car.pose.position,40))backer=backer===d?o:d;
          const other=backer===d?o:d;
          if(!this.seen(backer.car.pose.position,learner)){backer.car.visible=false;other.waited=0}
          else backer.backing={for:other.car.id,moved:0};
          if(!d.car.visible||d.backing)continue;
        }
      }
      // Nose to nose with the learner, both standing, in each other's way (the learner out in the road past parked
      // cars, this car by its own): it backs up to a space and waits there for the learner to come through. Held up by
      // the learner close by at any angle (round a tight turn, side on), it backs up too if the learner is ahead of it.
      // Out of the learner's sight it may turn off instead. While the learner backs off to make room, it waits: once
      // there is room it drives through.
      {
        const lx=learner.pose.position.x-car.pose.position.x,lz=learner.pose.position.z-car.pose.position.z;
        const along=lx*fwd.x+lz*fwd.z,side=Math.abs(lx*fwd.z-lz*fwd.x);
        // (Turning through a junction: only if the learner is on the curve it drives, not just straight ahead of it.)
        const noseToNose=Math.cos(learner.pose.heading-car.pose.heading)<-.5&&along>0&&along<25&&side<car.halfWidth+1.3&&
          (d.leg.road!==null||this.alongWay(d,learner.pose.position,25,car.halfWidth+.9+.5)<Infinity);
        // (Kept off it a step from touching: both stood there for good, the learner with traffic behind it.)
        // (And for a moment after it: edging on a hand's width every three seconds, it began to count again each time. Barnet, Raydean Road.)
        const held=(this.options.careful?/^learner/:/^(learner|kept off)/).test(d.why??'');
        if(held)d.heldAt=this.time;
        const heldUp=(held||!planned&&!this.options.careful&&this.time-(d.heldAt??-9)<HELD_ON&&this.learnerRunsInto(d,learner))&&Math.hypot(lx,lz)<car.halfLength+2.15+2;
        // (The learner edging to and fro, getting nowhere, counts as standing.)
        const learnerStands=Math.abs(learner.speed)<.5||this.learnerIdle>3;
        d.faceOff=planned&&this.narrow.learnerStop()?0:(noseToNose||heldUp)&&car.speed<1&&learnerStands?(d.faceOff??0)+dt:noseToNose||heldUp?d.faceOff??0:0;
        // (Not one already backing up, further than before for more room: begun again from nothing, it was done at once, and
        // waited, and began again, every four seconds for ever.)
        if(d.faceOff>3&&!d.yieldTo&&!d.backing&&along>0&&(noseToNose||heldUp)){d.faceOff=0;d.backing={for:'learner',moved:0};continue}
        if(d.faceOff>10&&!inView){d.faceOff=0;car.visible=false;continue}
      }
      // Too far from the learner: come back somewhere nearer, out of sight.
      if(Math.hypot(car.pose.position.x-learner.pose.position.x,car.pose.position.z-learner.pose.position.z)>((d.castUntil??0)>this.time?CAST_RANGE+30:this.options.range??320))car.visible=false;
    }
  }

  /**
   * Holds this step back where it would bring the car's body nearer the learner's, or a scenario road user's, than
   * KEEP_OFF (and nearer than before it): the car stands and keeps to the line across the road it had (`lat0`). True
   * if it was held. (Not past the end of its leg: that step is checked as taken, below its move.)
   */
  private keepOff(d:Driver,lat0:number,learner:{pose:Pose},dt:Seconds,edging:boolean):boolean{
    const car=d.car,s1=d.s+car.speed*dt;
    if(s1>d.leg.lengths.at(-1)!)return false;
    const body=(s:number,lat:number,pad:number)=>{
      const q=this.bodyAt(d,s,lat);
      return {id:car.id,cx:q.x,cz:q.z,heading:headingFromDirection(q.dir),halfW:car.halfWidth+pad,halfD:car.halfLength+pad};
    };
    const near=this.bodiesNear(car,learner,edging,car.speed*dt,d.leaves),box=(o:typeof near[number])=>({id:o.id,cx:o.pose.position.x,cz:o.pose.position.z,heading:o.pose.heading,halfW:o.halfWidth,halfD:o.halfLength});
    // (Already in a road user's way: let on out of it, as below.)
    const inWay=new Set(near.filter(o=>o.way&&o.pads.some(pad=>boxesOverlap(body(d.s,lat0,pad),box(o)))).map(o=>o.id));
    // (Out of it only where a few metres on it is out of it. Standing or at a crawl with its nose in the way of one on the
    // move, it eases back, or over, clear of it: edging on at the mouth of a roundabout, or half way across, its nose was
    // clipped: Peterhead 1, Rotherham 1, Bletchley 1.)
    if(car.speed<CRAWL&&inWay.size){
      const theirs=near.filter(o=>o.way&&o.v>2&&inWay.has(o.id)),hit=(s:number,lat:number,pad=0)=>theirs.some(o=>boxesOverlap(body(s,lat,pad),box(o)));
      if(theirs.length&&hit(Math.min(d.s+4,d.leg.lengths.at(-1)!),lat0)){
        const back=Math.max(0,d.s-BACK_SPEED*dt),lat=d.lat;
        d.lat=lat!==lat0&&!hit(d.s,lat)?lat:lat0;
        if(hit(d.s,d.lat,KEEP_OFF.other[0])&&this.roomBehind(d))d.s=back;
        car.speed=0;return true;
      }
    }
    // (Touching the learner already, as where the learner drove into it: only away from it, or along its side. Every width of KEEP_OFF is past
    // by then, and it drove on through the learner's standing car: Rothesay, Gallowgate. Held, it backs off as from any other it meets.)
    const them={id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15},deep=overlapDepth(body(d.s,lat0,0),them);
    const ahead=(them.cx-car.pose.position.x)*Math.sin(car.pose.heading)-(them.cz-car.pose.position.z)*Math.cos(car.pose.heading)>0;
    const deeper=(lat:number,s:number)=>deep>0&&(overlapDepth(body(s,lat,0),them)>deep+DEEPER||s>d.s&&ahead&&deep>SCRAPE);
    const nearer=(lat:number,s=s1)=>deeper(lat,s)||near.some(o=>!(o.way&&inWay.has(o.id))&&o.pads.some(pad=>boxesOverlap(body(s,lat,pad),box(o))&&!boxesOverlap(body(d.s,lat0,pad),box(o))));
    // (A bus or lorry past the learner's standing car: over in front of it only once its tail has the room it keeps by one. Its nose was by, and its tail came
    // over to .04 m off. On along its way meanwhile, so it is held up by nothing: Chelmsford 2.)
    if(isLong(car.kind)&&d.lat!==lat0){
      const tail=overlapDepth(body(s1,d.lat,TAIL_OFF),them);
      if(tail>0&&tail>overlapDepth(body(s1,lat0,TAIL_OFF),them)+1e-6)d.lat=lat0;
    }
    if(!nearer(d.lat))return false;
    // (On along its way without moving over yet, where that keeps it clear: past it first, then back to its lane.)
    const over=d.lat!==lat0,lat=d.lat;
    d.lat=lat0;
    if(over&&!nearer(lat0))return false;
    // (Or over, away from it, without going on: then past it with more room.)
    if(over&&!nearer(lat,d.s))d.lat=lat;
    // (Held there a while by the learner standing askew beside it: over, away from the learner, where there is room, until it is by. Its
    // middle already past the learner's, it had nothing to back off from, and stood for good: Folkestone, Jointon Road.)
    else if(!this.options.careful&&(d.waited>3||d.leans)&&this.learnerIdle>3){
      const {x,z,dir}=this.bodyAt(d,d.s,lat0),l=learner.pose.position,away=lat0+((l.x-x)*dir.z-(l.z-z)*dir.x>0?-1:1)*SIDEWAYS*dt;
      const parked=this.parkedBy(d).some(q=>boxesOverlap(body(d.s,away,.1),{id:'parked',cx:q.x,cz:q.z,heading:q.heading??0,halfW:q.halfWidth??.9,halfD:q.halfLength??2.2}));
      // (And on its way through a junction, a hand's width: its back, swinging out as it turned off, came to within a few centimetres of the learner
      // close behind, and the two stood for minutes. Exeter, Yeoford Way.)
      if(!nearer(away,d.s)&&!parked&&(this.onRoad(d,away)||!d.leg.road&&Math.abs(away-laneOn(d.leg,d.s))<LEANS)){d.lat=away;d.leans=true}
    }
    car.speed=0;return true;
  }

  /** Whether someone comes the other way, just ahead of it or beside it. */
  private ownComes(d:Driver,pose:Pose,halfLength:number):boolean{
    const h=d.car.pose.heading,dx=pose.position.x-d.car.pose.position.x,dz=pose.position.z-d.car.pose.position.z,on=dx*Math.sin(h)-dz*Math.cos(h);
    return Math.cos(pose.heading-h)<-.7&&on>-(d.car.halfLength+halfLength)&&on<OWN_COMES&&Math.abs(dx*Math.cos(h)+dz*Math.sin(h))<4;
  }
  /** Whether the learner is coming to the end of this one's road from elsewhere, its way across the junction beside a long one's turn: that one's tail
   * would swing out into it as it goes by, and both stood (Scarborough, Seamer Road). */
  private intoTurn(d:Driver,learner:{pose:Pose;speed:number}):boolean{
    const end=d.leg.points.at(-1)!,p=learner.pose.position,h=learner.pose.heading,dx=end.x-p.x,dz=end.z-p.z,off=Math.hypot(dx,dz);
    return this.learnerIdle<8&&off<INTO_TURN&&Math.cos(h-d.car.pose.heading)<.5&&(off<8||dx*Math.sin(h)-dz*Math.cos(h)>off*.7);
  }
  /** Whether the learner comes the other way along the start of a road, too far over for one this wide in its lane there to get by; `wide`: anywhere on
   * it, for one that swings out over both lanes turning in, and its tail with it (Chesterfield, Sheffield Road; Hawick). (Not once it has
   * stood a while: it may be waiting for this one.) */
  private outBeyond(to:Leg,halfWidth:number,learner:{pose:Pose;speed:number},wide:boolean):boolean{
    const road=to.road!,p=learner.pose.position;
    if(this.learnerIdle>8||!this.nearBox(road,p,6))return false;
    const q=sampleRoad(road,p.x,p.z),from=to.points[0]!,along=(q.along-sampleRoad(road,from.x,from.z).along)*to.dir,left=-q.lateral*to.dir;
    if(q.distance>roadHalfWidth(road)||along<0||along>OUT_BEYOND||(q.direction.x*Math.sin(learner.pose.heading)-q.direction.z*Math.cos(learner.pose.heading))*to.dir>-.7)return false;
    return wide||Math.abs(left-to.lane)<halfWidth+.9+.15;
  }

  /** Whether nothing stands close behind it, to ease back a little. */
  private roomBehind(d:Driver):boolean{
    const p=d.car.pose.position,h=d.car.pose.heading,fx=Math.sin(h),fz=-Math.cos(h),learner=this.options.learner().pose.position;
    const behind=(q:{x:number;z:number},halfLength:number)=>{
      const dx=q.x-p.x,dz=q.z-p.z,back=-(dx*fx+dz*fz);
      return back>0&&back<d.car.halfLength+halfLength+.6&&Math.abs(dx*fz-dz*fx)<2.3;
    };
    return !behind(learner,2.15)&&!this.drivers.some(o=>o!==d&&o.car.visible&&behind(o.car.pose.position,o.car.halfLength))&&!this.others.some(o=>behind(o.pose.position,o.halfLength));
  }

  /** How far left of the middle of the road one keeps at a point of it: this far, or as far out as takes it by what is parked there or just ahead. */
  private outRound(p:Vec2&{dir:Vec2},lane:number,car:{halfWidth:number;halfLength:number},parked:TrafficOptions['parked']):number{
    let lat=lane;
    for(const q of parked){
      const dx=q.x-p.x,dz=q.z-p.z,on=dx*p.dir.x+dz*p.dir.z,left=dx*p.dir.z-dz*p.dir.x;
      if(on<-((q.halfLength??2.2)+car.halfLength+.5)||on>PASS_AHEAD||left<=.4||left>=lane+3.2)continue;
      lat=Math.min(lat,left-(q.halfWidth??.9)-car.halfWidth-.35);
    }
    return lat;
  }

  /**
   * How far along its way (metres, to its middle) this car would first be in the way of a scenario's road user on the move,
   * by the ways they both go: Infinity where they do not meet, or one of them is well through before the other comes.
   */
  private meetsWay(d:Driver,o:{pose:Pose;speed:number;halfLength:number;halfWidth?:number;ahead?:()=>ReadonlyArray<Pose>}):number{
    const car=d.car,pos=car.pose.position,REACH=50,STEP=2,end=d.leg.lengths.at(-1)!;
    if(o.speed<1||Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)>REACH+o.speed*5)return Infinity;
    const way=o.ahead?.()??[];
    const v=Math.max(car.speed,3),step=way.length>1?Math.hypot(way[1]!.position.x-way[0]!.position.x,way[1]!.position.z-way[0]!.position.z):1.5;
    // (`both`: the first place the two would be at together.)
    let from=Infinity,to=0,first=Infinity,last=0,both=Infinity;
    const parked=d.leg.road&&way.length?this.options.parked.filter(q=>Math.abs(q.x-pos.x)<REACH+PASS_AHEAD&&Math.abs(q.z-pos.z)<REACH+PASS_AHEAD):[];
    for(let k=0;k<=REACH&&d.s+k<=end;k+=STEP){
      // (Where it will be across the road, not where it is: out round what is parked further on. In its lane, it was clear of the question's own coming the other
      // way; it pulled out as the two met, and they stood nose to nose. Cumnock 4, Holmhead Road.)
      const q=this.wayAt(d,d.s+k),lat=parked.length?Math.min(d.lat,this.outRound(q,d.lat,car,parked)):d.lat,x=q.x+q.dir.z*lat,z=q.z-q.dir.x*lat;let mine:Box|null=null;
      for(const [i,w] of way.entries()){
        const dx=w.position.x-x,dz=w.position.z-z,reach=car.halfLength+o.halfLength+.5;
        if(dx*dx+dz*dz>reach*reach)continue;
        const heading=headingFromDirection(q.dir);
        // (Going its way: followed, as traffic is.)
        if(Math.cos(w.heading-heading)>.7)continue;
        if(!boxesOverlap(mine??={id:car.id,cx:x,cz:z,heading,halfW:car.halfWidth+.2,halfD:car.halfLength+.2},{id:'way',cx:w.position.x,cz:w.position.z,heading:w.heading,halfW:o.halfWidth??.9,halfD:o.halfLength}))continue;
        from=Math.min(from,k);to=k;first=Math.min(first,i);last=Math.max(last,i);
        if(k/v+1.5>=i*step/o.speed&&(i+1)*step/o.speed+.5>=k/v)both=Math.min(both,k);
      }
    }
    if(from===Infinity)return Infinity;
    // (In its way already, and out of it before it comes: on out of it. Stopped there, a bus on its way out of a mini-roundabout stood
    // with its tail in the way of one coming round, 21 m off, and was touched: Tottenham 1.)
    if(from===0&&(to+STEP)/v<first*step/o.speed)return Infinity;
    if(to/v+1.5<first*step/o.speed||(last+1)*step/o.speed+.5<from/v)return Infinity;
    // (In its way already, with time to be out of it before that one comes: on, to where they would meet. All of it taken as one, from here to
    // where the two go by each other 40 m on, a car turning out with 4 s to spare stopped where it was, and was driven into: Stafford 2.)
    return from?from:both;
  }

  /**
   * Whether moving this car's body from one pose to another brings it nearer the learner's, or a scenario road user's,
   * than KEEP_OFF, and nearer than it was.
   */
  private intoTouch(car:TrafficCar,from:Pose,to:Pose,learner:{pose:Pose},edging:boolean,leaves:Driver['leaves']=false):boolean{
    const body=(p:Pose,pad:number)=>({id:car.id,cx:p.position.x,cz:p.position.z,heading:p.heading,halfW:car.halfWidth+pad,halfD:car.halfLength+pad});
    const near=this.bodiesNear(car,learner,edging,1,leaves),box=(o:typeof near[number])=>({id:o.id,cx:o.pose.position.x,cz:o.pose.position.z,heading:o.pose.heading,halfW:o.halfWidth,halfD:o.halfLength});
    // (Already in a road user's way: let on out of it, not held there to be run into.)
    const inWay=new Set(near.filter(o=>o.way&&o.pads.some(pad=>boxesOverlap(body(from,pad),box(o)))).map(o=>o.id));
    for(const o of near){
      if(o.way&&inWay.has(o.id))continue;
      if(o.pads.some(pad=>boxesOverlap(body(to,pad),box(o))&&!boxesOverlap(body(from,pad),box(o))))return true;
    }
    return false;
  }

  /** How far across its way it can be here, by the cars parked beside it (metres left of its way): at most `left`, for those
   * on its own side; at least `right`, for those on the other. `behind`: and as far back as this, for one backing. */
  private parkedRoom(d:Driver,behind=0):{left:number;right:number}{
    const room={left:Infinity,right:-Infinity};
    if(!d.leg.road||d.leg.lane<=0)return room;
    const p=d.car.pose.position,fx=Math.sin(d.car.pose.heading),fz=-Math.cos(d.car.pose.heading),hw=d.car.halfWidth+.1;
    for(const q of this.parkedBy(d)){
      const dx=q.x-p.x,dz=q.z-p.z,along=dx*fx+dz*fz,reach=d.car.halfLength+(q.halfLength??2.2);
      if(along>reach+3||along<-reach-.2-behind)continue;
      const at=this.wayAt(d,Math.max(0,Math.min(d.leg.lengths.at(-1)!,d.s+along))),left=(q.x-at.x)*at.dir.z-(q.z-at.z)*at.dir.x,half=q.halfWidth??.9;
      if(left>.4&&left<d.lat+3.2&&along<reach+.2)room.left=Math.min(room.left,left-half-hw);
      else if(left<-.4&&left>d.lat-3.2)room.right=Math.max(room.right,Math.min(d.leg.lane,left+half+hw));
    }
    return room;
  }

  /** Whether its body, where it is or so far on along its way (metres, in its lane), is where the learner's car, all of it, comes on its way. */
  private inTheirWay(d:Driver,planned:{path:readonly Vec2[];s:number},on=0,room=WAY_FREE):boolean{return this.boxInTheirWay(this.bodyOn(d,on),planned,room)}
  /** Its body where it is, or so far on along its way (metres; less than 0: back), so far over from its lane. */
  private bodyOn(d:Driver,on:number,over=0):Box{
    const {halfWidth:halfW,halfLength:halfD,pose}=d.car,half=halfD*.6;
    if(!on&&!over)return {id:d.car.id,cx:pose.position.x,cz:pose.position.z,heading:pose.heading,halfW,halfD};
    const a=this.onWay(d,d.s+on+half,over),z=this.onWay(d,d.s+on-half,over);
    return {id:d.car.id,cx:(a.x+z.x)/2,cz:(a.z+z.z)/2,heading:Math.atan2(a.x-z.x,z.z-a.z),halfW,halfD};
  }
  /** The nearest place behind it (or over at its kerb where it stands) that is off the learner's way, with nobody else there; null: none near. */
  private placeOff(d:Driver,planned:{path:readonly Vec2[];s:number}):{back:number;lat:number}|null{
    const {car:c,leg}=d,over=d.lat-laneOn(leg,d.s),road=leg.road,kerb=road?Math.min(leg.lane+TUCK,road.lanes.width*road.lanes.count/2-c.halfWidth-.1)-laneOn(leg,d.s):over;
    if(!this.inTheirWay(d,planned))return {back:0,lat:d.lat};
    // (Those behind it, each with the road free between it and the one ahead.)
    const queue=new Set<Driver>(),gaps:number[]=[];
    for(let on:Driver|undefined=d;on&&queue.size<=PLACE_QUEUE;){
      const {id,pose,halfLength}:TrafficCar=on.car,next:Driver|undefined=this.drivers.find(o=>o!==d&&!queue.has(o)&&o.car.visible&&o.car.speed<.5&&(o.why===`behind ${id}`||o.why===`blocked by ${id}`||(o.backing??o.yieldTo)?.for===id||Math.cos(o.car.pose.heading-pose.heading)>.5&&(o.car.pose.position.x-pose.position.x)*Math.sin(pose.heading)<(o.car.pose.position.z-pose.position.z)*Math.cos(pose.heading)&&this.nearBehind(pose,halfLength,o.car))&&Math.hypot(o.car.pose.position.x-pose.position.x,o.car.pose.position.z-pose.position.z)<halfLength+o.car.halfLength+PLACE_WITHIN);
      if(next){gaps.push(Math.max(0,Math.hypot(next.car.pose.position.x-pose.position.x,next.car.pose.position.z-pose.position.z)-halfLength-next.car.halfLength-QUEUED/2));queue.add(next)}
      on=next;
    }
    const others=[...this.drivers.filter(o=>o!==d&&o.car.visible&&!queue.has(o)).map((o):Box=>({id:o.car.id,cx:o.car.pose.position.x,cz:o.car.pose.position.z,heading:o.car.pose.heading,halfW:o.car.halfWidth,halfD:o.car.halfLength+.5})),
      ...this.parkedBy(d).map((q):Box=>({id:'parked',cx:q.x,cz:q.z,heading:q.heading??0,halfW:q.halfWidth??.9,halfD:q.halfLength??2.2}))];
    for(let back=1;back<=PLACE_WITHIN;back+=.5){
      // (Each of the queue has to go back once the road free before it is used up.)
      let left=back,moves=0;for(const g of gaps){left-=g;if(left<=0)break;moves++}
      if(moves>PLACE_QUEUE)return null;
      for(const side of [kerb,over]){
        const box=this.bodyOn(d,-back,side);
        if((back>d.s||Math.cos(box.heading-c.pose.heading)<Math.cos(ROUND_BEND))&&(back>CORNER_BACK||isLong(c.kind)||c.kind==='cycle'||queue.size))return null;
        if(!others.some(o=>boxesOverlap(box,o))&&!this.boxInTheirWay(box,planned,PLACE_FREE))return {back,lat:side+laneOn(leg,d.s)};
      }
    }
    return null;
  }
  private nearBehind(p:Pose,halfLength:number,o:TrafficCar):boolean{return Math.hypot(o.pose.position.x-p.position.x,o.pose.position.z-p.position.z)<halfLength+o.halfLength+QUEUED}
  private boxInTheirWay(me:Box,planned:{path:readonly Vec2[];s:number},room:number,far=WAY_FREE_ON):boolean{
    const {path}=planned,sums=routeSums(path);
    for(let s=planned.s,i=pieceAt(sums,s);s<=planned.s+far&&i<path.length;s+=1){
      while(i<path.length&&sums[i]!<s)i++;
      const a=path[i-1],b=path[i];if(!a||!b)break;
      const l=sums[i]!-sums[i-1]!||1,k=(s-sums[i-1]!)/l,cx=a.x+(b.x-a.x)*k,cz=a.z+(b.z-a.z)*k;
      if(Math.hypot(cx-me.cx,cz-me.cz)<me.halfD+5&&boxesOverlap(me,{id:'learner',cx,cz,heading:Math.atan2(b.x-a.x,a.z-b.z),halfW:.9+room,halfD:HALF_LENGTH+room/2}))return true;
    }
    return false;
  }
  /** Whether going on, in the middle of its lane again, it comes into the learner's way. */
  private comesIntoWay(d:Driver,planned:{path:readonly Vec2[];s:number}):boolean{
    for(let on=0;on<=OWN_WAY_ON;on+=1)if(this.inTheirWay(d,planned,on,WAY_FREE_ON_ITS))return true;
    return false;
  }

  /** How far on it can go, up to `most`, with its body out of the way the learner's car will take (Infinity where it does not come into that way; null: in it already). */
  private shortOf(d:Driver,planned:{path:readonly Vec2[];s:number},most:number,sees=TURN_SEES,clear=TURN_CLEAR):number|null{
    const {halfWidth,halfLength}=d.car,p=d.car.pose.position,theirs:Box[]=[],sums=routeSums(planned.path);
    for(let i=pieceAt(sums,planned.s);i<planned.path.length&&sums[i]!<=planned.s+sees;i++){
      const a=planned.path[i-1]!,b=planned.path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(Math.hypot(b.x-p.x,b.z-p.z)<most+halfLength+6)theirs.push({id:'learner',cx:(a.x+b.x)/2,cz:(a.z+b.z)/2,heading:Math.atan2(b.x-a.x,a.z-b.z),halfW:.9+clear,halfD:l/2});
    }
    const inWay=(k:number)=>{const q=this.bodyAt(d,d.s+k,d.lat);return theirs.some(o=>boxesOverlap({id:d.car.id,cx:q.x,cz:q.z,heading:headingFromDirection(q.dir),halfW:halfWidth,halfD:halfLength},o))};
    if(!theirs.length)return Infinity;
    if(inWay(0))return null;
    for(let k=.5;k<most;k+=.5)if(inWay(k))return k-.5;
    return Infinity;
  }

  /** How far on it can go before its body is in the learner's way where the two roads cross unmarked, somewhere along this one, with the learner's car
   * due there within CROSS_SOON and not yet by. Null: nothing to wait for, or it is there already, or too near to stop. */
  private crossing(d:Driver,planned:{path:readonly Vec2[];s:number},speed:number,remaining:number):number|null{
    const road=d.leg.road!,p=d.car.pose.position,far=Math.min(remaining,CROSS_FROM),sums=routeSums(planned.path);
    for(let i=pieceAt(sums,planned.s-2.15-d.car.halfWidth);i<planned.path.length;i++){
      if(sums[i]!>planned.s+speed*CROSS_SOON)return null;
      const a=planned.path[i-1]!,b=planned.path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(Math.hypot(b.x-p.x,b.z-p.z)>far+l)continue;
      const at=sampleRoad(road,b.x,b.z);
      if(at.distance>l)continue;
      const k=(at.along-sampleRoad(road,p.x,p.z).along)*d.leg.dir;
      if(k<0||k>far)continue;
      const dir=this.wayAt(d,d.s+k).dir,cos=((b.x-a.x)*dir.x+(b.z-a.z)*dir.z)/(l||1);
      if(Math.abs(cos)>CROSS_ANGLE||!this.unmarked(road,b))continue;
      const toStop=this.shortOf(d,planned,far);
      return toStop!==null&&toStop<k&&toStop>=d.car.speed**2/(2*BRAKE)?toStop:null;
    }
    return null;
  }
  /** Whether a road is crossed at a place by another at its level, neither ending there, with no lines, lights or junction. */
  private unmarked(road:Road,p:Vec2):boolean{
    const key=`${road.id}|${Math.round(p.x/8)}|${Math.round(p.z/8)}`;let v=this.unmarkedAt.get(key);
    if(v===undefined){
      const inside=(r:Road)=>{const at=sampleRoad(r,p.x,p.z);return at.distance<4&&at.along>8&&roadLength(r)-at.along>8};
      v=inside(road)&&this.location.roads.some(r=>r!==road&&r.level===road.level&&inside(r))
        &&!this.lights.some(l=>Math.hypot(l.lane.x-p.x,l.lane.z-p.z)<30)&&!this.nodes.some(n=>n.junction&&Math.hypot(n.x-p.x,n.z-p.z)<n.radius+8)
        &&![...this.mouths.values()].some(m=>Math.hypot(m.point.x-p.x,m.point.z-p.z)<12);
      this.unmarkedAt.set(key,v);
    }
    return v;
  }
  private readonly unmarkedAt=new Map<string,boolean>();

  /** Another vehicle this one's last step brought it into (it was clear of it before; `brush`: by more than this): no two are
   * ever one inside the other, whatever lets them by each other. */
  private intoAnother(d:Driver,from:Pose,brush=0):string|null{
    const car=d.car,p=car.pose.position;
    const box=(q:Pose,c:TrafficCar):Box=>({id:c.id,cx:q.position.x,cz:q.position.z,heading:q.heading,halfW:c.halfWidth,halfD:c.halfLength});
    for(const o of this.drivers){
      if(o===d||!o.car.visible)continue;
      // (One let slip by another, out of a knot nobody could back out of, goes by that one: slipBy.)
      const q=o.car.pose.position,reach=car.halfLength+o.car.halfLength+.6,dx=q.x-p.x,dz=q.z-p.z;
      if(d.slip&&o.car.speed<.3&&o.stay?.for===d)continue;
      if(dx*dx+dz*dz>reach*reach)continue;
      const them=box(o.car.pose,o.car),now=box(car.pose,car),was=box(from,car);
      if(!boxesOverlap(now,them))continue;
      // (By a hair too, on past one standing beside it, going the same way, its middle behind this one's: on is away from it.)
      const by=!d.backing&&this.pastBeside(d,o,from)?BRUSH:brush;
      if(!by&&!boxesOverlap(was,them)&&!this.grazes(d,them))return o.car.id;
      // (Let graze it, no deeper, nor any two in touch already; backing out from beside it, by a hair more. Nothing stopped those: a
      // car went 8 s through a bus. Larne 1, Meetinghouse Street.)
      const depth=overlapDepth(now,them);
      if(depth>Math.max(GRAZE_DEPTH,by)&&depth>overlapDepth(was,them)+1e-6)return o.car.id;
    }
    return null;
  }

  /** Whether another stands beside it on its road, going the same way, its middle behind this one's: on is away from it. (Not with a turn
   * coming, which may be across that one: The Roddens, Larne.) */
  private pastBeside(d:Driver,o:Driver,at:Pose):boolean{
    if(o.car.speed>=.3||!d.leg.road||d.leg.lengths.at(-1)!-d.s<TURN_NEAR||Math.cos(o.car.pose.heading-at.heading)<=.9)return false;
    const q=o.car.pose.position,fx=Math.sin(at.heading),fz=-Math.cos(at.heading),ox=q.x-at.position.x,oz=q.z-at.position.z;
    return ox*fx+oz*fz<0&&Math.abs(ox*fz-oz*fx)>(d.car.halfWidth+o.car.halfWidth)*.9;
  }
  /** Whether a bus only grazes another as its back swings by, clear of it again a hand further on (millimetres, that it stood for
   * for good: Basildon, Paycocke Road). */
  private grazes(d:Driver,them:Box):boolean{
    if(!isLong(d.car.kind))return false;
    const {x,z,dir}=this.bodyAt(d,d.s+GRAZE,d.lat);
    return !boxesOverlap({id:d.car.id,cx:x,cz:z,heading:headingFromDirection(dir),halfW:d.car.halfWidth,halfD:d.car.halfLength},them);
  }

  /** The learner and a scenario's own road users within reach of this car, each with the room kept from it (KEEP_OFF). */
  private bodiesNear(car:TrafficCar,learner:{pose:Pose},edging:boolean,reach:number,leaves:Driver['leaves']=false){
    const pos=car.pose.position;
    const others=this.others;
    // (All but past the learner's car, going the other way or standing a while, on is away from it: as near as it was, but no nearer
    // than a hand's width. Its tail came 2 to 5 cm from it: Leicester Wigston 2, Bristol Kingswood 1.)
    const p=learner.pose.position,h=car.pose.heading,side=Math.cos(learner.pose.heading-h),passed=(side<-.7||side>.7&&this.learnerIdle>5)&&(p.x-pos.x)*Math.sin(h)-(p.z-pos.z)*Math.cos(h)<-(car.halfLength+2.15)*PASSED;
    return [{id:'learner',pose:learner.pose,halfWidth:.9,halfLength:2.15,pads:(leaves?leaves==='round'?ROUND_PADS:LEAVES_PADS:edging?this.options.careful?KEEP_OFF.edgingCareful:KEEP_OFF.edging:passed?PASSED_PADS:KEEP_OFF.learner) as readonly number[],way:false,v:0},
      ...others.map(o=>({id:o.id,pose:o.pose,halfWidth:o.halfWidth??(o.halfLength>1?.9:.3),halfLength:o.halfLength,pads:KEEP_OFF.other as readonly number[],way:false,v:o.speed})),
      // (Not where its way runs this car's way: one ahead on it is followed by it, as it follows traffic, and held back
      // it would be run into from behind. Unless it is closer than the road user can stop for it (braking at 4 m/s²,
      // 10 m to spare): pulling in that close in front of it, it was run into all the same: Enfield.)
      ...others.flatMap(o=>Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)>60?[]:closer(o.ahead?.()??[],car.speed<SWINGS_BY?0:o.speed*SWINGS_IN).filter(q=>Math.cos(q.heading-car.pose.heading)<.7||Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)<o.speed*o.speed/8+10).map(q=>({id:o.id,pose:q,halfWidth:o.halfWidth??(o.halfLength>1?.9:.3),halfLength:o.halfLength,pads:KEEP_OFF.way as readonly number[],way:true,v:o.speed})))]
      // (Nor, for a bus, one's way behind its middle: it drives into a way with its front, and its back only swings over it as it
      // leaves. Held for that, one stood across Harpers roundabout for half a minute: Chorley 1.)
      .filter(o=>!(o.way&&isLong(car.kind)&&(o.pose.position.x-pos.x)*Math.sin(car.pose.heading)-(o.pose.position.z-pos.z)*Math.cos(car.pose.heading)<0))
      .filter(o=>Math.hypot(o.pose.position.x-pos.x,o.pose.position.z-pos.z)<car.halfLength+o.halfLength+reach+2);
  }

  /** Where two roads cross with no line, no lights and no junction drawn: nobody has priority there. By road. */
  private get openCrossings():ReadonlyMap<Road,ReadonlyArray<Vec2&{other:Road}>>{
    if(this.crossings)return this.crossings;
    // (Too short for another to cross it: some maps have one of no length at all, Camborne and Hereford.)
    const found=new Map<Road,Array<Vec2&{other:Road}>>(),roads=this.location.roads.filter(r=>roadLength(r)>2*OPEN_ROAD);
    const inside=(r:Road,p:Vec2)=>{const {along}=sampleRoad(r,p.x,p.z);return along>OPEN_ROAD&&along<roadLength(r)-OPEN_ROAD};
    for(const [i,a] of roads.entries())for(const b of roads.slice(i+1)){
      if(a.level!==b.level||!this.boxesMeet(a,b))continue;
      for(let j=1;j<a.centreline.length;j++)for(let k=1;k<b.centreline.length;k++){
        const p=a.centreline[j-1]!,q=a.centreline[j]!;
        // (The piece's own middle no further from the other road's box than half the piece: else they are nowhere near.)
        if(k===1&&!this.nearBox(b,{x:(p.x+q.x)/2,z:(p.z+q.z)/2},Math.hypot(q.x-p.x,q.z-p.z)/2+1))break;
        const u=b.centreline[k-1]!,v=b.centreline[k]!;
        const ax=q.x-p.x,az=q.z-p.z,bx=v.x-u.x,bz=v.z-u.z,cross=ax*bz-az*bx;if(Math.abs(cross)<.35*Math.hypot(ax,az)*Math.hypot(bx,bz))continue;
        const t=((u.x-p.x)*bz-(u.z-p.z)*bx)/cross,w=((u.x-p.x)*az-(u.z-p.z)*ax)/cross;
        if(t<0||t>=1||w<0||w>=1)continue;
        const c={x:p.x+ax*t,z:p.z+az*t};
        if(!inside(a,c)||!inside(b,c)||this.lights.some(l=>Math.hypot(l.x-c.x,l.z-c.z)<LIT)||this.minis.some(m=>Math.hypot(m.position.x-c.x,m.position.z-c.z)<m.radius+LIT/2))continue;
        for(const [road,other] of [[a,b],[b,a]] as const)(found.get(road)??found.set(road,[]).get(road)!).push({...c,other});
      }
    }
    return this.crossings=found;
  }
  private crossings?:ReadonlyMap<Road,ReadonlyArray<Vec2&{other:Road}>>;
  /**
   * Whether the learner comes to a crossroads without priority on the other road, this car to the same one: it drove on at 19 mph into the
   * learner's way, looking for nobody. Leeds, Sutherland Road at Clifton Terrace.
   */
  private learnerAcross(d:Driver,learner:{pose:Pose},fwd:Vec2):boolean{
    const p=d.car.pose.position,l=learner.pose.position,lx=Math.sin(learner.pose.heading),lz=-Math.cos(learner.pose.heading);
    if(!d.leg.road||Math.hypot(p.x-l.x,p.z-l.z)>70)return false;
    return !!this.openCrossings.get(d.leg.road)?.some(c=>{
      const dx=c.x-p.x,dz=c.z-p.z,ex=c.x-l.x,ez=c.z-l.z;
      return dx*fwd.x+dz*fwd.z>0&&Math.abs(dx*fwd.z-dz*fwd.x)<5&&ex*lx+ez*lz>-3&&Math.abs(ex*lz-ez*lx)<5&&sampleRoad(c.other,l.x,l.z).distance<roadHalfWidth(c.other);
    });
  }

  /**
   * Whether the learner comes the other way within so many metres of its way, looked for along that, round the bends: straight ahead of the car,
   * one coming round a bend is off to the side, and it went by a cyclist at 28 mph in the learner's lane. Warwick, Birmingham Road.
   */
  private learnerMeets(d:Driver,learner:{pose:Pose},reach:number):boolean{
    const {position:p,heading}=learner.pose;
    if(this.learnerIdle>=5||Math.hypot(p.x-d.car.pose.position.x,p.z-d.car.pose.position.z)>reach)return false;
    const end=d.leg.lengths.at(-1)!,near=d.leg.road?roadHalfWidth(d.leg.road)+1:5;
    for(let s=d.s;s<=Math.min(end,d.s+reach);s+=2){
      const q=this.wayAt(d,s);
      if(Math.hypot(p.x-q.x,p.z-q.z)<near&&q.dir.x*Math.sin(heading)-q.dir.z*Math.cos(heading)<-.5)return true;
    }
    return false;
  }

  /**
   * How far along its way (up to `reach` m, on into the next road) this car would first come within `clear` m of a
   * point: Infinity if it never would. Its way, not a straight line ahead: round a turn, they differ.
   */
  private alongWay(d:Driver,p:Vec2,reach:number,clear:number):number{
    for(let k=0;k<=reach;k+=1){
      let s=d.s+k,leg=d.leg;
      if(s>leg.lengths.at(-1)!){
        if(!d.next)break;
        s-=leg.lengths.at(-1)!;leg=d.next;
        if(s>leg.lengths.at(-1)!)break;
      }
      const own=leg===d.leg,q=own?this.wayAt(d,s):this.at(leg,s),lat=own?d.lat:laneAt(leg,s);
      if(Math.hypot(p.x-(q.x+q.dir.z*lat),p.z-(q.z-q.dir.x*lat))<clear)return k;
    }
    return Infinity;
  }

  /** Whether a car's way, known as far as somebody, goes by at least this far from them (metres). */
  private goesClearOf(d:Driver,p:Vec2,clear:number):boolean{
    const at=d.car.pose.position,way=this.wayAhead(d,50);
    return (way.at(-1)?.d??0)>Math.hypot(p.x-at.x,p.z-at.z)+2&&!way.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<clear);
  }
  /** Whether this car is about to turn off, or go round a bend into its next road, clear of another it now points at. */
  private pastTurn(d:Driver,o:Driver):boolean{
    return !!d.leg.road&&!!d.upcoming&&d.leg.lengths.at(-1)!-d.s<=12&&this.clearOf(d,o,20);
  }
  /** Whether two are each on a one-way road of their own, as either side of a dual carriageway, and this one's way goes clear of
   * the other: straight ahead of it on a bend, it backed for one it would never meet. */
  private apart(d:Driver,o:Driver):boolean{
    return !!d.leg.road?.oneway&&!!o.leg.road?.oneway&&d.leg.road!==o.leg.road&&this.clearOf(d,o,40);
  }
  private clearOf(d:Driver,o:Driver,reach:number):boolean{
    const p=o.car.pose,fx=Math.sin(p.heading),fz=-Math.cos(p.heading),e=o.car.halfLength-.4,clear=d.car.halfWidth+o.car.halfWidth+.2;
    return !this.wayAhead(d,reach).some(q=>[-e,0,e].some(k=>Math.hypot(p.position.x+fx*k-q.x,p.position.z+fz*k-q.z)<clear));
  }

  /**
   * Whether one going round a roundabout comes by the place where this car goes on to it, soon enough to be given way to
   * (or is there now).
   */
  private comesBy(d:Driver,o:Driver):boolean{
    if(!d.upcoming)return false;
    if(d.via?.to!==d.upcoming)d.via={to:d.upcoming,leg:this.connector(d.leg,d.upcoming)};
    const mine=d.via.leg,clear=d.car.halfWidth+o.car.halfWidth+.5,L=o.leg.lengths.at(-1)!,own:Vec2[]=[];
    for(let s=0;s<=ON_IT&&s<=mine.lengths.at(-1)!;s+=1.5)own.push(this.at(mine,s));
    for(let s=o.s-o.car.halfLength;s<=L+o.car.halfLength;s+=1){
      const far=s-o.s-o.car.halfLength,there=far<=0;
      if(far/Math.max(o.car.speed,2.5)>COMES_BY||!there&&s>L)return false;
      const q=this.at(o.leg,Math.max(0,Math.min(L,s))),x=q.x+q.dir.z*o.lat+q.dir.x*Math.min(0,s),z=q.z-q.dir.x*o.lat+q.dir.z*Math.min(0,s);
      // (One standing, not in its way yet, is waited for only so long: it may be waiting for this car.)
      if(own.some(p=>Math.hypot(p.x-x,p.z-z)<clear)&&(there||o.car.speed>.3||d.waited<4))return true;
    }
    return false;
  }

  /** Whether a point is in this car's way: ahead of it (up to `reach` m) and across its width, with room to spare. */
  private inWay(d:Driver,p:Vec2,reach:number,margin=WIDTH_BY):boolean{
    const c=d.car,dx=p.x-c.pose.position.x,dz=p.z-c.pose.position.z,fx=Math.sin(c.pose.heading),fz=-Math.cos(c.pose.heading);
    const along=dx*fx+dz*fz;
    return along>-c.halfLength&&along<reach&&Math.abs(dx*fz-dz*fx)<c.halfWidth+margin;
  }

  /** How far to a side one that is made room for is still in the way: a long one's body swings wide of its middle as it turns, not once it is straight on its
   * way by. (A bus standing in its own lane in a queue was waited for 40 s, and backed for down the street, the cars behind too: Bredbury, Ashton Road.) */
  private widthBy(d:Driver,them:{pose:Pose;halfLength:number}):number{
    return WIDTH_BY+(Math.cos(them.pose.heading-d.car.pose.heading)<STRAIGHT_BY?0:Math.max(0,them.halfLength-HALF_LENGTH));
  }

  /** Where the learner, a car or a scenario's own road user (by id) is now, while it is about: its pose, speed and half length. */
  private other(id:string,learner:{pose:Pose;speed:number}):{pose:Pose;speed:number;halfLength:number}|null{
    if(id==='learner')return {pose:learner.pose,speed:learner.speed,halfLength:2.15};
    const o=this.drivers.find(x=>x.car.id===id);
    if(!o)return this.others.find(x=>x.id===id)??null;
    return o.car.visible?{pose:o.car.pose,speed:o.car.speed,halfLength:o.car.halfLength}:null;
  }

  /**
   * Whether a car tucked in here leaves room for one coming the other way: nothing parked beside it on its own side
   * (it could not tuck in), nor on the other side beside it or within `ahead` metres in front (the other would have to
   * pull out round that, into this car).
   */
  private roomToPass(d:Driver,ahead:number):boolean{
    const p=d.car.pose.position,fx=Math.sin(d.car.pose.heading),fz=-Math.cos(d.car.pose.heading),hl=d.car.halfLength;
    return !this.parkedBy(d).some(q=>{
      const dx=q.x-p.x,dz=q.z-p.z,along=dx*fx+dz*fz,left=dx*fz-dz*fx,ql=q.halfLength??2.2;
      if(Math.abs(left)>5)return false;
      return left>0?Math.abs(along)<hl+ql+1:along>-(hl+ql+2)&&along<hl+ql+ahead;
    });
  }

  /** Whether a car just come on to its road can back round the corner it came by, on to the road before. */
  private backsRound(d:Driver):boolean{
    const b=d.bend;
    if(!b?.from.road||b.from.lengths.at(-1)!<BACK_ROAD)return false;
    // (Or just come on to a junction: off it again, on to the road it came by. Anywhere across a plain one.)
    if(!d.leg.road)return d.next===(b.via??b.to)&&(!d.leg.ring&&!d.leg.inLane||d.s<BACK_ROOM);
    return b.via?b.via===d.leg:b.to===d.leg&&!!b.turn&&d.s<b.turn.after;
  }
  /** Back at the start of a piece of road, or of its way through a junction: on to the end of the one it came by. (Pieces of a few
   * metres are common at junctions: a bus half a metre on to its road had nowhere to back to. Brentwood 1, King's Road.) */
  private backsOver(d:Driver):boolean{return !!d.came?.length&&!d.bend?.via}
  /** The corner a car came round on to its road, if any: from the road before, by its way through the junction. */
  private cameRound(d:Driver):Bend|null{
    const [by,from]=d.came??[];
    return d.leg.road&&by&&!by.road&&!by.ring&&!by.inLane&&from?.road?this.bend(from,d.leg,d.car):null;
  }
  private backOver(d:Driver):void{
    const [before,...rest]=d.came!,on=d.leg,end=before!.lengths.at(-1)!,turning=!!this.bending(d);
    if(on.road){
      if(before!.ring||before!.inLane)d.lat-=laneAt(on,0);
      if(turning)d.lat-=laneAt(on,0)-before!.lane;
      d.next=on;d.upcoming=undefined;d.via=undefined;
    }else{
      if(on.ring||on.inLane)d.lat+=laneAt(before!,end);
      if(turning)d.lat-=on.lane-laneAt(before!,end);
      d.upcoming=d.next;d.next=null;d.via=d.upcoming?{to:d.upcoming,leg:on}:undefined;
    }
    d.leg=before!;d.s=end;d.came=rest;if(!turning)d.bend=undefined;d.deadEnd=undefined;d.atLine=undefined;d.ringEdge=undefined;
    d.signal=d.leg.road&&d.upcoming?this.signalFor(d.leg,d.upcoming):undefined;
    if(d.past)d.past=d.past.slice(1);
  }
  /** Whether its back is at the end of roadworks it stands outside of: any further back is into them. */
  private intoWorks(d:Driver):boolean{
    const {pose:{position:p,heading},halfLength}=d.car,road=d.leg.road,back={x:p.x-Math.sin(heading)*(halfLength+.5),z:p.z+Math.cos(heading)*(halfLength+.5)};
    return this.works.some(w=>{
      if(w.road!==road)return false;
      const inside=(q:Vec2)=>{const s=sOf(w,sampleRoad(road,q.x,q.z).along);return s>-WORKS_ROOM&&s<w.length+WORKS_ROOM};
      return inside(back)&&!inside(p);
    });
  }

  /** Whether the learner's car, coming the other way, is alongside, or within a metre of it: past its nose, not nose to nose. */
  private besideLearner(d:Driver,learner:{pose:Pose}):boolean{
    const p=d.car.pose.position,h=d.car.pose.heading,dx=learner.pose.position.x-p.x,dz=learner.pose.position.z-p.z;
    return Math.cos(learner.pose.heading-h)<-.8&&Math.abs(dx*Math.sin(h)-dz*Math.cos(h))<d.car.halfLength+2.15+1&&Math.abs(dx*Math.cos(h)+dz*Math.sin(h))>d.car.halfWidth+.9;
  }
  /** Whether the learner's car, going straight on from here, would run into this one: met askew at a corner they are well apart side to side, and
   * nose to nose all the same. Taken for past it, neither moved for 46 s, and one crept on into the other. Barnet, Raydean Road; Ashford, Albert Road. */
  private learnerRunsInto(d:Driver,learner:{pose:Pose}):boolean{
    const {position:p,heading}=learner.pose,c=d.car;
    // (Straight on to each other, there it creeps by.)
    return Math.cos(heading-c.pose.heading)>ASKEW&&boxesOverlap({id:'on',cx:p.x+Math.sin(heading)*RUNS_ON/2,cz:p.z-Math.cos(heading)*RUNS_ON/2,heading,halfW:.9,halfD:2.15+RUNS_ON/2},
      {id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth,halfD:c.halfLength});
  }
  /**
   * Backing up out of the way of one met face to face where neither could get by (a narrow street, parked cars):
   * slowly back along its way until there is a clear stretch of kerb beside it to tuck in to, with room in front for
   * the other to come by; then, tucked in, it waits for it (yieldTo). Never into what is behind it: traffic standing
   * close behind backs up too, and it stops short of the learner.
   */
  private backUp(d:Driver,learner:{pose:Pose;speed:number},dt:number){
    const b=d.backing!,car=d.car,pos=car.pose.position,fwd={x:Math.sin(car.pose.heading),z:-Math.cos(car.pose.heading)};
    // (Back at the start of its road: on round the corner it came by, across the junction, and on to the road before.)
    if(d.s<.001&&this.backsRound(d)){
      const {from,via,to}=d.bend!,next=via??to,across=d.leg.road?this.connector(from,next):null,l=across?.lengths.at(-1)??0;
      if(across&&l>.1){d.lat+=across.lane-laneAt(d.leg,0);d.leg=across;d.next=next;d.s=l;d.came=d.came?.slice(1);if(d.past)d.past=d.past.slice(1)}
      else{
        const end=from.lengths.at(-1)!;
        d.lat+=laneAt(from,end)-(d.leg.road?laneAt(d.leg,0):d.leg.lane);
        // (And what a bus has behind it: its back axle was put on the road it had just left, and it faced the other way at once. West Wickham.)
        const gone=d.leg.road?2:1;d.came=d.came?.slice(gone);if(d.past)d.past=d.past.slice(gone);d.s=end;d.leg=from;d.next=null;d.signal=this.signalFor(from,next);
      }
      d.upcoming=d.leg.road?next:undefined;d.atLine=undefined;d.ringEdge=undefined;
    }
    else if(d.s<.001&&this.backsOver(d)){
      const on={...d},pose=car.pose,at=pos;
      this.backOver(d);this.place(d);
      // (Not where the two do not meet, as off a corner it did not go round the way it is drawn: no further back than this.)
      if(Math.hypot(car.pose.position.x-at.x,car.pose.position.z-at.z)>BACK_APART){Object.assign(d,on);d.came=undefined}
      car.pose=pose;
    }
    // (Back to where the curve it came round ends: along that from here.)
    else if(!this.bending(d)){
      const turn=this.cameRound(d);
      if(turn&&d.s<turn.after&&d.s>turn.after-.1)d.bend={from:d.came![1]!,to:d.leg,turn};
    }
    const s0=d.s,lat0=d.lat,moved0=b.moved,wasPose=car.pose;
    const them=this.other(b.for,learner);
    const room=them?(them.pose.position.x-pos.x)*fwd.x+(them.pose.position.z-pos.z)*fwd.z-car.halfLength-them.halfLength:Infinity;
    // Done: the other is no longer in its way (gone by, turned away, moved aside); or there is room now. Face to face,
    // room for it beside a clear kerb; side on (in a junction), a few metres back out of its way.
    // (A long one out across the junction is in its way well before its middle is.)
    // (Met askew at a corner, the learner is out to the side of the way it points, and comes through its place all the same: until it is past.)
    const gone=!them||(b.askew?room+car.halfLength+them.halfLength<0:!this.inWay(d,them.pose.position,40,this.widthBy(d,them)));
    const facing=!!them&&Math.cos(them.pose.heading-car.pose.heading)<-.5;
    // (The learner's way known: until that is free of it. Round a bend it points elsewhere at once, "gone", still across the learner's way: it came
    // up again after a metre or two, and backed again, for minutes. Newton Abbot 1, Dunfermline Vine 1.)
    // (Only to a place near by: a bus 30 cm short of room went back 80 m, round the corner, the learner after it; there it tucks in where it stands.)
    let planned=b.for==='learner'&&!b.askew?this.options.learnerWay?.()??null:null;
    if(planned&&(b.place===undefined||b.place&&b.moved>b.place.back+PLACE_PAST)){b.place=this.placeOff(d,planned);if(b.place)b.place.back+=b.moved}
    if(!b.place){if(b.for==='learner')delete b.tries;planned=null}
    else b.tries??=0;
    const off=!!planned&&!this.inTheirWay(d,planned,0,b.moved?PLACE_FREE:WAY_FREE);
    const queued=!planned&&b.tries!==undefined;
    const clear=b.askew?b.moved>=ASKEW_BACK:facing?room>6+(b.extra??0)&&this.roomToPass(d,10+(b.extra??0)):room>4+(b.extra??0)&&b.moved>=3;
    // (Tucked in already, out of the way a question's own goes: it stands there for it. Backing on, it came out again round the next parked car, into that one
    // as it went by. Bedford 3, Moorhen Way.)
    const own=facing&&b.moved>TUCKED_FROM?this.others.find(o=>o.id===b.for):undefined,way=own?.ahead?.()??[];
    const aside=way.length>0&&!way.some(w=>boxesOverlap({id:car.id,cx:pos.x,cz:pos.z,heading:car.pose.heading,halfW:car.halfWidth+TUCKED_CLEAR,halfD:car.halfLength+TUCKED_CLEAR},{id:'way',cx:w.position.x,cz:w.position.z,heading:w.heading,halfW:own!.halfWidth??WAY_HALF,halfD:own!.halfLength}));
    // (Back along the way it came: its road, or its way through a junction.)
    let stuck=d.s<=.5&&!this.backsRound(d)&&!this.backsOver(d)||b.moved>=BACK_MAX||!!b.touching;
    for(const o of this.drivers){
      if(o===d||!o.car.visible)continue;
      const dx=o.car.pose.position.x-pos.x,dz=o.car.pose.position.z-pos.z,along=dx*fwd.x+dz*fwd.z,side=Math.abs(dx*fwd.z-dz*fwd.x);
      // (One told to make way for one beside it, their noses past each other's: neither could back, each "behind" the other. Oxford Cowley 6.)
      if(o.car.id===b.for&&(d.gives??0)>this.time&&-along<car.halfLength+o.car.halfLength-1)continue;
      // (Off the learner's way, the queue behind it goes back with it, round the corner too, as often as it takes.)
      if(b.tries!==undefined&&!o.backing&&o.car.speed<.5&&Math.hypot(dx,dz)<car.halfLength+o.car.halfLength+QUEUED&&(o.yieldTo?.for===car.id||o.why===`behind ${car.id}`||o.why===`blocked by ${car.id}`)){o.yieldTo=undefined;o.backing={for:car.id,moved:0,tries:0}}
      if(along<0&&-along<car.halfLength+o.car.halfLength+1.5&&side<2.2){
        stuck=true;
        if(!o.backing&&!o.yieldTo&&o.car.speed<.5&&Math.cos(o.car.pose.heading-car.pose.heading)>.5)o.backing={for:car.id,moved:0};
      }
    }
    if(b.for!=='learner'){
      const dx=learner.pose.position.x-pos.x,dz=learner.pose.position.z-pos.z,along=dx*fwd.x+dz*fwd.z;
      if(along<0&&-along<car.halfLength+5&&Math.abs(dx*fwd.z-dz*fwd.x)<2.4)stuck=true;
    }
    // (Nor back into roadworks it has come past: into their cones. Ayr, Heathfield Road.)
    if(this.intoWorks(d))stuck=true;
    // (Held up behind: waits a moment for what is behind to back too, then makes do with the room there is.)
    // (Until it gets further back, not until the next step: held off one beside it, it touched it every other step, and
    // two that did so to each other backed, and stood, for ever.)
    if(b.moved>(b.far??-1)+.05){b.far=b.moved;b.stuck=0}else b.stuck=(b.stuck??0)+dt;
    // (Side by side with one turning across it, it is out of its way only some metres back.)
    if((planned?off:queued?b.moved>=3:gone||clear||aside)&&b.moved>=(b.least??0)){
      d.backing=undefined;
      const across=b.least===ACROSS_BACK?this.drivers.find(x=>x.car.id===b.for)?.leg:undefined;
      if(across)d.yieldTo={for:b.for,waited:0,across};
      else if(planned||queued)d.yieldTo={for:b.for,waited:0,tries:b.tries!};
      else if(!gone||b.least)d.yieldTo={for:b.for,waited:0,...(b.extra?{extra:b.extra}:{}),...(b.askew?{askew:true}:{})};
      car.speed=0;d.waited=0;
    }
    // Cannot back (just out of a junction, traffic behind): on as before, creeping past where there is room, and not
    // backing again for a while.
    // (Having made some room, it waits there a moment for the other to use it: come forward again at once, the two
    // backed for each other in turn, for good.)
    else if(b.stuck>4){
      d.backing=undefined;d.faceOff=-10;car.speed=0;d.waited=0;
      if(queued||planned&&b.tries!<BACK_TRIES)d.yieldTo={for:b.for,waited:0,tries:b.tries!+1};
      else if(b.moved>.4&&b.for!=='learner')d.yieldTo={for:b.for,waited:0,madeDo:true};
    }else if(!stuck){
      // (Behind it one parked: out round that first, below, then back. It went back into it as it came out, 1.55 m: Gloucester 4.)
      const back=Math.min(d.s,BACK_SPEED*dt);
      if(!this.backsIntoParked(d,back+CLEAR_OF_PARKED)){d.s-=back;b.moved+=back}
      car.speed=0;
    }
    // (Straight back from the learner going its way, its back to this car: tucked in to the kerb as it backs, its front
    // swung across the learner's back corner, there beside it.)
    const behindLearner=b.for==='learner'&&Math.cos(learner.pose.heading-car.pose.heading)>.85;
    // (Nor beside the cones of roadworks: just past them, its tail swung in among those behind it. Bredbury.)
    if(d.leg.road&&!behindLearner&&!nearWorks(this.works,pos)){
      // (Clear of those parked there. In a free drive, one that can get no further back tucks in all the same: out past them, facing another,
      // it stood in the learner's way for good.)
      let tuck=Math.min(d.leg.lane+.55,d.leg.road.lanes.width*d.leg.road.lanes.count/2-car.halfWidth-.1,this.options.learnerWay||(b.stuck??0)<1?this.parkedRoom(d,1.5).left:Infinity);
      // (Off the learner's way, as far over as its place is.)
      if(b.place)tuck=Math.min(tuck,b.place.lat);
      // (On a corner, only as far as its wheels stay on the road.)
      const lane=laneAt(d.leg,d.s);
      if(Math.abs(tuck-lane)>.05&&this.bending(d))tuck=lane+(tuck-lane)*([1,.75,.5,.25].find(k=>this.onRoad(d,lane+(tuck-lane)*k))??0);
      d.lat+=Math.max(-SIDEWAYS*dt,Math.min(SIDEWAYS*dt,tuck-d.lat));
    }
    d.why=`backing for ${b.for}`;
    d.wentBack=true;
    this.place(d);
    // Never into touch backing either (as on the move, above): a long body backing round a bend swings its front
    // across, so a bus that had pulled up beside the learner at the lights backed its front corner into it, in the
    // picture (Chelmsford 2). That step is not taken: held there, it is stuck (as behind traffic, above), so it gives
    // up backing after a while and goes on as before.
    if(d.s!==s0||d.lat!==lat0){
      // (Straight back without tucking in, where that alone is clear.)
      const brush=(b.stuck??0)>REFUSED?BRUSH:0;
      if(this.intoAnother(d,wasPose,brush)&&d.lat!==lat0){d.lat=lat0;this.place(d)}
      // (And one standing straight on its road, not on the curve of the turn it is to make: straight back, its way on chosen again. Only
      // where that is where it stands: set straight from the curve, it was 1.9 m to the side at once, in the learner's car. Durham 1.)
      if(d.leg.road&&d.s>BACK_ROOM&&d.upcoming&&this.intoAnother(d,wasPose,brush)){
        const {upcoming,via,bend}=d,was=wasPose.position;
        d.upcoming=undefined;d.via=undefined;d.bend=undefined;this.place(d);
        const p=car.pose.position,there=Math.hypot(p.x-was.x,p.z-was.z)<AS_IT_STANDS&&Math.cos(car.pose.heading-wasPose.heading)>.99;
        if(!there||this.intoAnother(d,wasPose,brush)||this.intoTouch(car,wasPose,car.pose,learner,false)){Object.assign(d,{upcoming,via,bend});this.place(d)}
      }
      b.touching=!!this.intoAnother(d,wasPose,brush)||this.intoTouch(car,wasPose,car.pose,learner,false);
      if(b.touching){d.s=s0;d.lat=lat0;car.pose=wasPose;b.moved=moved0}
    }
  }

  /** Whether so far straight back (metres) it would be in a parked car, or deeper in one than it is. */
  private backsIntoParked(d:Driver,far:number):boolean{
    const {pose:{position:p,heading},halfWidth,halfLength}=d.car,at=(by:number):Box=>({id:d.car.id,cx:p.x-Math.sin(heading)*by,cz:p.z+Math.cos(heading)*by,heading,halfW:halfWidth,halfD:halfLength});
    return this.parkedBy(d).some(q=>{
      const halfD=q.halfLength??2.2;
      if(Math.hypot(q.x-p.x,q.z-p.z)>halfLength+halfD+far+2)return false;
      const them:Box={id:'parked',cx:q.x,cz:q.z,heading:q.heading??0,halfW:q.halfWidth??.9,halfD},then=overlapDepth(at(far),them);
      return then>0&&then>overlapDepth(at(0),them)+1e-6;
    });
  }

  /**
   * Main-road traffic that makes pulling out of a side road unsafe: a car (or the learner) coming along the main road
   * that would reach the mouth within a safe gap, or one at the mouth or in the junction now.
   */
  private mainRoadComing(d:Driver,main:readonly Road[],point:Vec2,learner:{pose:Pose;speed:number}):boolean{
    const on=(p:Vec2)=>main.some(r=>sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)+1);
    const coming=(p:Vec2,heading:number,speed:number,halfLength:number)=>{
      const dx=point.x-p.x,dz=point.z-p.z,dist=Math.hypot(dx,dz);
      if(dist<halfLength+4)return true;
      const toward=(Math.sin(heading)*dx-Math.cos(heading)*dz)/(dist||1);
      return toward>.5&&dist<80&&(dist-halfLength)/Math.max(speed,.5)<SAFE_GAP;
    };
    for(const o of this.drivers){
      if(o===d||!o.car.visible||d.through===o)continue;
      // (Not one parked at a dead end beside the mouth, nor one standing there waiting for this car: each waiting for the other
      // is no way out; nor, waved on out of a knot, one standing.)
      if(o.car.speed<.3&&(d.waved||o.why?.split(' ').at(-1)===d.car.id)||o.car.parked)continue;
      // (Nor one that waits for the learner's car, that one standing in the queue behind this one. Warrington 2.)
      if(this.standsForMe(d,o))continue;
      const op=o.car.pose.position;
      if(o.leg.road&&main.includes(o.leg.road)&&coming(op,o.car.pose.heading,o.car.speed,o.car.halfLength))return true;
      // Turning in the junction now (between roads).
      if(o.leg.road===null&&Math.hypot(op.x-point.x,op.z-point.z)<9&&o.car.speed>.3)return true;
    }
    // A scenario's own road users on the main road.
    for(const o of this.others){
      const op=o.pose.position;
      if(on(op)&&coming(op,o.pose.heading,o.speed,o.halfLength))return true;
    }
    // (The learner standing still there, or getting nowhere, while this car has waited a while is letting it out: not
    // coming.)
    if((Math.abs(learner.speed)<.3||this.learnerIdle>5)&&d.waited>5)return false;
    const lp=learner.pose.position;
    // (Careful: wherever the learner comes from towards the mouth, not only along the main road as mapped: a split
    // carriageway's other half joins it there.)
    return (!!this.options.careful||on(lp)||this.piecesOf(main,point).some(r=>sampleRoad(r,lp.x,lp.z).distance<roadHalfWidth(r)+1))&&coming(lp,learner.pose.heading,Math.abs(learner.speed),2.15);
  }
  /** The other pieces the same road goes on by, as far as one coming from there matters (80 m): drawn in short ones, the learner 20 m off along it
   * was on none that the side road comes out on, and was pulled out in front of. Galashiels, Greenbank Street. */
  private piecesOf(main:readonly Road[],point:Vec2):readonly Road[]{
    const key=`${main[0]!.id}|${Math.round(point.x)}|${Math.round(point.z)}`;let found=this.pieces.get(key);
    if(!found){
      const ends=(r:Road)=>[r.centreline[0]!,r.centreline.at(-1)!],all:Road[]=[...main];
      for(let i=0;i<all.length;i++)for(const e of ends(all[i]!))if(all[i]!.name&&Math.hypot(e.x-point.x,e.z-point.z)<80)
        for(const r of this.location.roads)if(r.name===all[i]!.name&&!all.includes(r)&&roadLength(r)>0&&ends(r).some(q=>Math.hypot(q.x-e.x,q.z-e.z)<1))all.push(r);
      this.pieces.set(key,found=all.slice(main.length));
    }
    return found;
  }
  private readonly pieces=new Map<string,readonly Road[]>();

  /** How far on (metres) to stop short of the point its road ends at, where others come out and no road has a line to wait at, and those ahead stand too near past it to stand behind; null: no need. */
  private leavesOpen(d:Driver,remaining:number):number|null{
    const {leg,upcoming:to}=d,line=(r:Road,dir:1|-1)=>this.mouths.has(`${r.id}|${dir>0?1:0}`);
    if(leg.exit||leg.endNode<0||!to?.road||this.nodes[leg.endNode]!.junction||this.lit(leg.road!,leg.dir))return null;
    // (Where one has a line, those at it wait for the others: cars turning in stood out on the main road for the ones on it. Chadderton 2, by (-175,-733).)
    if(this.comes[leg.endNode]!.some(e=>line(e.road,e.dir)))return null;
    // (Whether anyone comes yet or not: held at lights of their own until those standing there could not move any more.)
    const out=this.comes[leg.endNode]!.find(e=>e.road!==leg.road&&e.road!==to.road);
    if(!out)return null;
    const back=Math.min(...this.drivers.map(o=>o!==d&&o.car.visible&&o.leg.road===to.road&&o.leg.dir===to.dir&&o.car.speed<ON_THE_MOVE?o.s-o.car.halfLength:Infinity));
    return back<roadHalfWidth(out.road)+2*d.car.halfLength+BEHIND_STOOD?remaining-d.car.halfLength-LEFT_OPEN:null;
  }
  /** How far along a road the back of the first one standing on it is, going that way (metres past where `to` begins), and that one. */
  private stoodPast(d:Driver,to:Leg):{back:number;by:Driver}|null{
    const road=to.road!,p=to.points[0]!,from=sampleRoad(road,p.x,p.z).along;let first:{back:number;by:Driver}|null=null;
    for(const o of this.drivers){
      if(o===d||!o.car.visible||o.car.parked||o.leg.road!==road||o.leg.dir!==to.dir||o.car.speed>=ON_THE_MOVE)continue;
      const q=o.car.pose.position,on=to.dir*(sampleRoad(road,q.x,q.z).along-from);
      if(on>0&&(!first||on-o.car.halfLength<first.back))first={back:on-o.car.halfLength,by:o};
    }
    return first;
  }
  /** Whether there is no room for it to stand clear of the junction on the road it turns into, behind one standing there: it waits at its line, or, turning in, short of its turn (`shutsIn`).
   * (It stood across the junction, over the place where a bus turned in, and they had each other shut in, 186 s: Cambridge (Brookmount Court) 1.)
   * Not where that one waits for this one, itself or by way of others: nobody would go. */
  private noRoomIn(d:Driver):boolean{
    const to=d.upcoming;
    if(!to?.road||!d.leg.road||d.waited>ROOM_WAIT)return false;
    const stood=this.stoodPast(d,to);
    if(!stood||stood.back>=roadHalfWidth(d.leg.road)+2*d.car.halfLength+BEHIND_STOOD)return false;
    for(let o:Driver|undefined=stood.by,k=0;o&&k<WAIT_CHAIN;k++){
      const by:string|undefined=o.why?.split(' ').find(w=>w!==o!.car.id&&this.drivers.some(q=>q.car.id===w));
      if(by===d.car.id)return false;
      o=this.drivers.find(q=>q.car.id===by);
    }
    return true;
  }
  /** The one that waits to come out of the road this one turns into, which it would shut in there, with no room for itself past the junction: it stood across the
   * mouth, and nobody went, 133 s (Northallerton 1, Turker Lane). Only where there is one: held whoever comes, those behind it on the main road stood too,
   * back over the next junction (Chadderton 2). */
  private shutsIn(d:Driver):Driver|null{
    const to=d.upcoming!;
    if(!to.road||!this.mouths.has(`${to.road.id}|${to.dir>0?0:1}`)||!this.noRoomIn(d))return null;
    return this.drivers.find(o=>o!==d&&o.car.visible&&!o.car.parked&&o.leg.road===to.road&&o.leg.dir!==to.dir&&o.leg.lengths.at(-1)!-o.s<IN_MOUTH)??null;
  }
  /** How far on (metres) to stop short of a road across this one, where the car ahead stands too near past it to stand behind; null: no need. */
  private noRoomPast(d:Driver):number|null{
    const road=d.leg.road!,left=d.leg.lengths.at(-1)!-d.s,on=(along:number)=>d.leg.dir*(along-d.leg.endAlong!)+left,{halfLength}=d.car;
    for(const c of this.crossedAt(road)){
      const from=on(c.along)-c.half-halfLength,to=on(c.along)+c.half;
      if(from<-.3||from>30||to>left)continue;
      const back=Math.min(...this.drivers.map(o=>o!==d&&o.car.visible&&o.leg.road===road&&o.leg.dir===d.leg.dir&&o.car.speed<ON_THE_MOVE&&left-(o.leg.lengths.at(-1)!-o.s)>halfLength?left-(o.leg.lengths.at(-1)!-o.s)-o.car.halfLength:Infinity));
      // (One that stands short of it, or on it, is followed as anyone is.)
      if(back>from+halfLength&&back<to+2*halfLength+BEHIND_STOOD)return from-.3;
    }
    return null;
  }
  /** Where other roads go across a road part-way along it (its points and theirs), and half how wide they are there. */
  private crossedAt(road:Road):ReadonlyArray<{along:number;half:number}>{
    let list=this.crossed.get(road);
    if(!list){
      const length=roadLength(road);
      list=this.location.roads.flatMap(o=>o===road||o.level!==road.level?[]:o.centreline.slice(1,-1).flatMap(p=>{
        const at=sampleRoad(road,p.x,p.z);
        if(at.distance>.5||at.along<8||at.along>length-8)return [];
        const a=pointAtAlong(road,at.along).direction,b=pointAtAlong(o,sampleRoad(o,p.x,p.z).along).direction,sin=Math.abs(a.x*b.z-a.z*b.x);
        return sin<.5?[]:[{along:at.along,half:roadHalfWidth(o)/sin}];
      }));
      this.crossed.set(road,list);
    }
    return list;
  }
  private readonly crossed=new Map<Road,ReadonlyArray<{along:number;half:number}>>();

  /** One coming out of the road this car turns into that it would drive into there, on its way round. */
  private comingOut(d:Driver,turn:Bend,into:Leg):Driver|null{
    const out=this.drivers.filter(o=>o!==d&&o.car.visible&&!o.car.parked&&o.leg.road===into.road&&o.leg.dir!==into.dir&&o.leg.lengths.at(-1)!-o.s<IN_MOUTH);
    if(!out.length)return null;
    const gone=this.into(d,turn),from=d.s+Math.max(0,-gone),to=d.s+turn.before+turn.middle+turn.after-gone+d.car.halfLength,{halfWidth,halfLength}=d.car,beside=d.lat-laneOn(d.leg,d.s);
    for(let s=from,was=this.onWay(d,s,beside);s<to;s++){
      const p=this.onWay(d,s+1,beside),heading=headingFromDirection({x:p.x-was.x,z:p.z-was.z}),me={id:d.car.id,cx:p.x,cz:p.z,heading,halfW:halfWidth+.2,halfD:halfLength};
      const by=out.find(({car:o})=>boxesOverlap(me,{id:o.id,cx:o.pose.position.x,cz:o.pose.position.z,heading:o.pose.heading,halfW:o.halfWidth,halfD:o.halfLength}));
      if(by)return by;
      was=p;
    }
    return null;
  }
  /** Whether a car turning into a road goes clear of one that stands there, coming out: its nose points at that one half way round. */
  private turnsClearOf(d:Driver,o:Driver):boolean{
    const turn=o.car.speed<.3?this.bending(d):null,into=turn?d.bend!.to:null;
    return !!into&&o.leg.road===into.road&&o.leg.dir!==into.dir&&this.comingOut(d,turn!,into)===null;
  }

  /** Oncoming traffic (or the learner) that makes turning right off the main road unsafe now. */
  private oncomingComing(d:Driver,learner:{pose:Pose;speed:number},least=0):boolean{
    const point=d.leg.points.at(-1)!,road=d.leg.road,far=this.facing(d.leg);
    const onRoad=(p:Vec2)=>[...(road?[road]:[]),...far.map(e=>e.road)].some(r=>sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)+1);
    const coming=(p:Vec2,heading:number,speed:number,halfLength:number)=>{
      const dx=point.x-p.x,dz=point.z-p.z,dist=Math.hypot(dx,dz);
      const toward=(Math.sin(heading)*dx-Math.cos(heading)*dz)/(dist||1);
      if(toward<.3)return false;
      return dist<halfLength+5||(dist<80&&(dist-halfLength)/Math.max(speed,.5)<SAFE_GAP);
    };
    for(const o of this.drivers){
      if(o===d||!o.car.visible||!(o.leg.road===road?o.leg.dir!==d.leg.dir:far.some(e=>e.road===o.leg.road&&e.dir===o.leg.dir)))continue;
      // (Not one standing there because of this car, as at a give way line; nor, waved on out of a knot, one standing.)
      if(o.car.speed<.3&&(d.waved||o.why?.split(' ').at(-1)===d.car.id))continue;
      // (Looked for again: only one that comes on. Not one that turns right too, each to stop for the other.)
      if(least&&(o.car.speed<least||o.signal==='right'))continue;
      if(coming(o.car.pose.position,o.car.pose.heading,o.car.speed,o.car.halfLength))return true;
    }
    for(const o of this.others){
      if(o.speed<least)continue;
      const op=o.pose.position;
      if(Math.cos(o.pose.heading-d.car.pose.heading)<-.5&&onRoad(op)&&coming(op,o.pose.heading,o.speed,o.halfLength))return true;
    }
    if((Math.abs(learner.speed)<.3||this.learnerIdle>5)&&d.waited>5||Math.abs(learner.speed)<least)return false;
    const lp=learner.pose.position,facing=Math.cos(learner.pose.heading-d.car.pose.heading)<-.5;
    return facing&&onRoad(lp)&&coming(lp,learner.pose.heading,Math.abs(learner.speed),2.15)||!this.options.careful&&this.learnerThereFirst(d,learner);
  }
  /** Whether the learner's car, coming the other way, may be at the turning before this one is clear of it: from where and as fast as it goes now,
   * or stands. (Four seconds for all, by the learner's speed of the moment: a cyclist set off from standing with the learner 4.5 s off and gaining
   * speed, and was met head on. Hartlepool, Oxford Street.) */
  private learnerThereFirst(d:Driver,learner:{pose:Pose;speed:number}):boolean{
    const p=learner.pose.position,h=learner.pose.heading,end=d.leg.points.at(-1)!,on=(end.x-p.x)*Math.sin(h)-(end.z-p.z)*Math.cos(h)-2.15;
    if(on<-4||on>120||learner.speed<.3||Math.cos(h-d.car.pose.heading)>-.5||![...(d.leg.road?[d.leg.road]:[]),...this.facing(d.leg).map(e=>e.road)].some(r=>sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)+1))return false;
    // (Seconds over a way, pulling away to at most so fast.)
    const over=(way:number,v:number,a:number,most:number)=>{const up=Math.max(0,(most*most-v*v)/(2*a));return way<=up?(Math.sqrt(v*v+2*a*way)-v)/a:Math.max(0,most-v)/a+(way-up)/Math.max(most,v)};
    return over(Math.max(0,on),Math.abs(learner.speed),LEARNER_PULLS,Math.max(LEARNER_FASTEST,Math.abs(learner.speed)))<over(Math.max(0,d.leg.lengths.at(-1)!-d.s)+CLEAR_AT+d.car.halfLength,d.car.speed,pull(d.car),CORNER)+CLEAR_BY;
  }
  /** Whether one that turns right off its road can still stop on its own side of the middle line, the front corner next to it too (a bus stood half
   * round, its corner in the learner's lane). */
  private onOwnSide(d:Driver):boolean{
    const {position:p,heading:h}=d.car.pose,f={x:Math.sin(h),z:-Math.cos(h)},on=d.car.halfLength+d.car.speed*d.car.speed/(2*BRAKE),x=p.x+f.x*on-f.z*d.car.halfWidth,z=p.z+f.z*on+f.x*d.car.halfWidth,
      at=sampleRoad(d.leg.road!,x,z),c=pointAtAlong(d.leg.road!,at.along);
    // (To the left of the way it drives.)
    return ((x-c.x)*c.direction.z-(z-c.z)*c.direction.x)*d.leg.dir>0;
  }
  /** Whether the learner's car goes by close to this one's nose, on the move. */
  private learnerBeside(d:Driver,learner:{pose:Pose;speed:number}):boolean{
    const p=d.car.pose.position,h=d.car.pose.heading,dx=learner.pose.position.x-p.x,dz=learner.pose.position.z-p.z;
    return learner.speed>.3&&Math.hypot(dx,dz)<d.car.halfLength+BY_NOSE&&dx*Math.sin(h)-dz*Math.cos(h)>-1;
  }
  /** Whether the road it is on parts at its end into two one-way halves, the one it goes into and one that comes out, too near each other for two cars a little way on. */
  private partsNarrow(d:Driver,into:Leg):boolean{
    const p=into.points.find((q,i)=>i>0&&Math.hypot(q.x-into.points[0]!.x,q.z-into.points[0]!.z)>=PART_AT)??into.points.at(-1)!,o=into.points[0]!,l=Math.hypot(p.x-o.x,p.z-o.z)||1,k=Math.min(1,PART_AT/l),x=o.x+(p.x-o.x)*k,z=o.z+(p.z-o.z)*k;
    return this.facing(d.leg).some(e=>e.road!==into.road&&e.road.oneway&&sampleRoad(e.road,x,z).distance<PART_ROOM);
  }
  /** Whether the learner comes the other way towards the turning at the end of this one's road, on the move, there within SAFE_GAP or so. */
  private learnerComing(d:Driver,learner:{pose:Pose;speed:number}):boolean{
    const p=learner.pose.position,h=learner.pose.heading,end=d.leg.points.at(-1)!,dx=end.x-p.x,dz=end.z-p.z,on=dx*Math.sin(h)-dz*Math.cos(h),road=d.leg.road;
    return learner.speed>1&&Math.cos(h-d.car.pose.heading)<-.5&&on>-2&&on<8+learner.speed*COMES_ON&&
      [...(road?[road]:[]),...this.facing(d.leg).map(e=>e.road)].some(r=>sampleRoad(r,p.x,p.z).distance<roadHalfWidth(r)+1);
  }
  /** Collision box of a car (for the learner's collisions). */
  static readonly size={halfWidth:HALF_WIDTH,halfLength:HALF_LENGTH};
  static readonly busSize=BUS;
  static readonly motorbikeSize=MOTORBIKE;

  /** New positions for every car (a new attempt). The car objects stay the same: visuals and collisions hold them. */
  reset():void{
    this.jam.over();this.jamAt=this.jamWith=null;
    this.afresh();
    this.castPlaces.clear();this.castAt=-Infinity;this.cutUntil=this.time+CAST_CUT;
    const old=this.drivers;
    this.drivers=[];
    for(let i=0;i<this.options.count;i++){
      const d=this.spawn(old[i]??null,i);
      this.drivers.push(d);
      if(!this.cars.includes(d.car))this.cars.push(d.car);
    }
  }

  dispose():void{}
}

