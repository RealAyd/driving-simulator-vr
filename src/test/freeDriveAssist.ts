import type {Pose,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {SteeringAssist} from '../vehicle/steeringAssist';
import type {VehicleParams} from '../vehicle/kinematics';
import type {IndicatorState} from '../vehicle/indicators';
import {wayKey,type RoadNetwork,type RoadPos,type RouteLeg} from './route';
import {ownWay} from './ownWay';
import {routeLanePath} from './routePath';
import {pointAtAlong,surfaceAt} from '../world/roadGeometry';

/**
 * Assisted steering when there is no set route (free driving): the lane of the road the car is on, out past parked
 * cars, straight on at junctions, and into the next turning on the side signalled (one turning for each signal: the
 * indicator does not cancel itself here). The way ahead is worked out again as the car nears its end, when the
 * signal changes, and when the driver has steered somewhere else. Where the way ahead can only end (a cul-de-sac, the
 * edge of the area), the car is brought to a stop before the end.
 */
export class FreeDriveAssist{
  readonly assist:SteeringAssist;
  private signal:IndicatorState='off';
  /** The signalled turning has been taken: straight on again until the signal changes. */
  private spent=false;
  /** Where (along the path) the signalled turning is, if the path takes one. */
  private turnAt:number|null=null;

  constructor(private readonly net:RoadNetwork,private readonly parked:readonly KerbFootprint[],params:VehicleParams){
    // (The assistance slows the car for the bends itself, brakeFor: each is taken at the speed it will have there, not cut early.)
    this.assist=new SteeringAssist([{x:0,z:0},{x:0,z:1}],params,SLOWING);
  }

  /** The legs of the route whose end this goes on from, where on this way that end is (metres), and whether the car has passed it. */
  private joined:{legs:readonly RouteLeg[];end:number;past:boolean}|null=null;

  /**
   * Whether this steers rather than the route: past its end, and over its last metres on the way there, so that what comes right after
   * the end is slowed for in time. (`legs`: the route's, null where it has none to go on from, as in a manoeuvre.)
   */
  follows(route:SteeringAssist,legs:readonly RouteLeg[]|null,pose:Pose):boolean{
    const {x,z}=pose.position;
    if(route.ended(x,z))return true;
    if(!legs?.length)return false;
    const near=(a:SteeringAssist)=>{const on=a.pointAt(a.progress(x,z));return Math.hypot(on.x-x,on.z-z)<JOIN_WITHIN};
    const joined=this.joined?.legs===legs?this.joined:null;
    // (Round a corner the route ends at, the car is past it without having come to it: seen on the way joined there.)
    if(joined&&!joined.past)joined.past=near(this.assist)&&this.assist.progress(x,z)>joined.end;
    return !!joined?.past||route.length-route.progress(x,z)<JOIN_BEFORE&&(near(route)||!!joined&&near(this.assist));
  }

  /** Once a frame while it follows a route: up to the route's end the route's own way, and on from there. */
  updateAfter(route:SteeringAssist,legs:readonly RouteLeg[]|null,pose:Pose,signal:IndicatorState,speed=0):void{
    const {x,z}=pose.position;
    const joined=this.joined?.legs===legs?this.joined:null;
    if(!legs?.length||joined?.past||route.ended(x,z)){this.update(pose,signal,speed);return}
    if(joined&&signal===this.signal)return;
    const end=route.length-route.progress(x,z),last=legs.at(-1)!;
    // Worked out from where the route ends, not from where the car is, along the legs before it too: a roundabout begun there is gone
    // round (from inside one, the way went straight over its island), a corner there rounded.
    const before:RouteLeg[]=[];
    for(let i=legs.length-1,m=0;i>=0&&m<LEAD_IN;i--){
      const l=legs[i]!,long=Math.abs(l.to-l.from),used=Math.min(long,LEAD_IN-m);
      before.unshift({...l,from:l.to-l.dir*used});m+=used;
    }
    this.signal=signal;this.spent=false;
    const way=this.wayFrom({road:last.road,dir:last.dir,along:last.to},pose.heading,signal==='off'?null:signal,speed,end,before);
    this.from={x,z};
    const path=way.tight===null?way.path:way.path.slice(0,way.tight+1),from=nearest(path,pose.position,LEAD_IN);
    const ends=nearest(path,pointAtAlong(last.road,last.to),LEAD_IN+ROUNDED),to=pathLength(path.slice(from,ends+1));
    // (With no way on to join, from where the car is.)
    this.joined={legs,end:to,past:path.length-from<2};
    if(this.joined.past){this.update(pose,signal,speed);return}
    this.assist.setPath([{x,z},...path.slice(from+1)]);
    this.assist.placedAt(0);
    this.planned=true;
    this.turnAt=way.turnAt===null?null:way.turnAt+to;
    this.ends=way.ends||way.tight!==null;
  }

  /** Once a frame: the way ahead kept up to date. `speed` (m/s): a turning signalled is not one too near to slow for. */
  update(pose:Pose,signal:IndicatorState,speed=0):void{
    const {x,z}=pose.position;
    const along=this.assist.progress(x,z),p=this.assist.pointAt(along);
    const onPath=this.planned&&Math.hypot(p.x-x,p.z-z)<4;
    // In a turn (the path turning sharply just here), a change of signal waits until the car is out of it: the way
    // worked out again from the middle of a junction left the turn half made, and the car ran wide off the road (a
    // signal cancelled, or the next one given, a moment early).
    // (Looked at bit by bit: one way and then the other, an S at a junction, is a turn though it ends up as it began.)
    const turning=onPath&&this.assist.length-along>TURN_AHEAD&&[4,8,12].some(d=>Math.abs(this.assist.turnBetween(along-TURN_BEHIND,along+d))>TURNING);
    const changed=signal!==this.signal;
    if(signal!==this.signal&&!turning){this.signal=signal;this.spent=false}
    else{
      // (The way goes straight on from there as it is: worked out again just past the turning, on the bend out of it or still on the
      // roundabout, the car swung round for another road, over the kerb.)
      if(this.turnAt!==null&&along>this.turnAt+15){this.spent=true;this.turnAt=null}
      // (Nor is a way running short worked out again there: from halfway round, the new one left the turn half made too.)
      if(onPath&&(turning||this.assist.length-along>60))return;
      // (Nor every frame where a way soon ends: only once the car has gone a little further, never while it stands there.)
      if(onPath&&this.from&&Math.hypot(this.from.x-x,this.from.z-z)<AGAIN)return;
    }
    this.from={x,z};
    const turn=this.signal==='off'||this.spent?null:this.signal;
    // From where the car is; at the very end of a road (the map has the street carry on as another road that the
    // junctions do not join), from the road just ahead of the car instead.
    let plan:{path:Vec2[];turnAt:number|null;ends:boolean}|null=null;
    for(const ahead of [0,6,12]){
      const pos=this.net.locate(x+Math.sin(pose.heading)*ahead,z-Math.cos(pose.heading)*ahead,pose.heading,true);
      if(!pos)continue;
      let {path,turnAt,ends,tight}=this.wayFrom(pos,pose.heading,turn,speed);
      if(path.length<2)continue;
      // (With no other way to take from the start, it is taken as it is, if the car can make it: a hairpin it cannot is stopped
      // before, not driven off the road at. Newtownards, Rathmullan Drive.)
      if(tight===0)tight=tooTight(path);
      if(tight){path=path.slice(0,tight+1);ends=true}
      // (The road just ahead only where it carries on the car's way: one that doubles back from the end of this road,
      // two roads meeting at a point on the edge of the area, is no way on, and the car ran off the road trying.)
      if(ahead>0&&plan){const a=path[0]!,b=path[1]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;if(((b.x-a.x)*Math.sin(pose.heading)-(b.z-a.z)*Math.cos(pose.heading))/l<CARRIES_ON)continue}
      plan={path,turnAt,ends};
      if(pathLength(path)>=15)break;
    }
    if(!plan)return;
    const {path,turnAt}=plan;
    // The car is at the path's start. A path that starts some metres ahead (planned just before a junction, it starts
    // beyond it) starts from the car instead: otherwise a later part of it that comes back along the same street the
    // other way could be nearer, and the car followed that part backwards, across the road and off it.
    const first=path[0]!,gap=(first.x-x)*Math.sin(pose.heading)-(first.z-z)*Math.cos(pose.heading);
    // (Nor on to a way that sets off across the car's from well away from it: just out of a turn it was that of the road crossing there, and
    // the car swerved for it, over the kerb. The way it is on, while there is any left. Exeter, Bad Homburg Way; Aylesbury, Coldharbour Way.)
    if(onPath&&!changed&&this.assist.length-along>TURN_AHEAD&&Math.hypot(first.x-x,first.z-z)>AWAY&&setsOffAcross(pose.heading,path))return;
    if(gap>START_GAP)path.unshift({x,z});
    this.assist.setPath(path);
    this.assist.placedAt(0);
    this.assist.progress(x,z);
    this.planned=true;
    this.turnAt=turnAt;
    this.ends=plan.ends;
  }
  /**
   * The way on from a place on a road, one the car can drive; `room` metres before the car is there. `before`: the legs that lead up to it
   * (the way is worked out along them too, and given with them). `tight`: where on it a turn no car can make begins.
   */
  private wayFrom(pos:RoadPos,heading:number,turn:'left'|'right'|null,speed:number,room=0,before:readonly RouteLeg[]=[]):{path:Vec2[];turnAt:number|null;ends:boolean;tight:number|null}{
    // (Room to slow to a turning's speed with gentle braking: a turning nearer than that is passed, the next taken.)
    // A turn no car can make (back round a gap in a dual carriageway's central reservation, a hairpin where two
    // roads meet at a point): another way, where there is one; otherwise the way ends before it, and the car stops
    // there instead of running wide off the road.
    const avoid=new Set<string>();
    let turnAt:number|null=null,ends=false,path:Vec2[]=[],tight:number|null=null,furthest=-1;
    for(let tries=0;tries<OTHER_WAYS;tries++){
      const way=this.net.wayAhead(pos,turn,undefined,undefined,Math.max(0,Math.max(0,speed*speed-TURN_SPEED*TURN_SPEED)/(2*TURN_BRAKING)-room),avoid);
      const onRoad=(x:number,z:number)=>surfaceAt(this.net.location,x,z)?.kind==='carriageway';
      const all=ownWay(this.net.place,routeLanePath(before.length?joinLegs(before,way.legs):way.legs,this.parked,this.net.location.junctions,onRoad),this.parked);
      // (Up to there it is the route's, driven as it is.)
      const led=before.length?Math.max(0,nearest(all,pointAtAlong(pos.road,pos.along),LEAD_IN+ROUNDED)-ROUNDED):0,line=all.slice(led);
      // (Also where it goes off nearly back the way the car came at its very start: at the tip of that island.)
      const bad=line.length<2?null:!led&&turnsBack(heading,line)?0:tooTight(line);
      // The one that goes furthest before the car must stop (the first of those that lead on).
      const goes=bad===0?SOME_WAY:bad!==null?pathLength(line.slice(0,bad+1)):way.ends?pathLength(line):Infinity;
      if(goes>furthest){furthest=goes;({turnAt,ends}=way);path=all;tight=bad===null?null:bad+led}
      // (The turning signalled is the driver's own choice; a bend before it, or with none to take, is not: signalling left off a
      // roundabout, the car stood for good before a hairpin back round its island. Chichester, The Street.)
      if(bad===null||way.turnAt!==null&&way.turnAt-TURN_AT<pathLength(line.slice(0,bad+1)))break;
      // The turn that bends there: the leg beginning nearest to it.
      let into:RouteLeg|null=null,near=TURN_AT;
      for(const leg of way.legs.slice(1)){const p=pointAtAlong(leg.road,leg.from),d=Math.hypot(p.x-line[bad]!.x,p.z-line[bad]!.z);if(d<near){near=d;into=leg}}
      if(!into||avoid.has(wayKey(into)))break;
      avoid.add(wayKey(into));
    }
    return {path,turnAt,ends,tight};
  }
  private planned=false;
  /** Where the car was when the way ahead was last worked out. */
  private from:Vec2|null=null;
  /** The way ahead stops at a dead end or the edge of the area (a cul-de-sac, or a road the map data stops on). */
  private ends=false;

  /**
   * Metres the car can still drive before it must stop for the end of the road (STOP_SHORT before the road's end: its
   * bonnet short of the hedge across it); Infinity where the way ahead leads on.
   */
  roomToEnd(pose:Pose):number{
    if(!this.planned||!this.ends)return Infinity;
    return this.assist.length-this.assist.progress(pose.position.x,pose.position.z)-STOP_SHORT;
  }

  /**
   * Braking (0 to 1) that keeps a sharp turn slow until the car is round it: speeding up halfway, it ran wide over the
   * far kerb. 0 elsewhere (the speed is the learner's).
   */
  brakeForTurn(pose:Pose,speed:number):number{
    if(!this.planned||speed<=ROUND_SPEED)return 0;
    const at=this.assist.progress(pose.position.x,pose.position.z);
    return Math.abs(this.assist.turnBetween(at-ROUND_BEHIND,at+ROUND_AHEAD))>ROUND_TURN?Math.min(1,.15+(speed-ROUND_SPEED)*.5):0;
  }

  /**
   * Braking (0 to 1) that brings the car to a stop before the end of the road, where the way ahead ends: gentle from
   * far enough back for the speed, then held. 0 where the way leads on (the speed is the learner's).
   */
  brakeForEnd(pose:Pose,speed:number):number{
    const room=this.roomToEnd(pose);
    if(room===Infinity||speed<0)return 0;
    if(room<=0)return 1;
    const allowed=Math.sqrt(2*END_BRAKING*room);
    // (Just under the speed allowed: off the accelerator, the lightest touch of the brake.)
    return speed>allowed?Math.min(1,.3+(speed-allowed)*.5):speed>allowed-.5?.02:0;
  }
}

/** Over so many metres before a route's end the way on from it is known, the car this near the route (metres). */
const JOIN_BEFORE=60,JOIN_WITHIN=2;
/** The way on is worked out along so much of the route before its end (metres); a corner there begins so many points sooner. */
const LEAD_IN=90,ROUNDED=4;
/** Legs and those that go on from their end, the road they meet on in one. */
const joinLegs=(before:readonly RouteLeg[],on:readonly RouteLeg[]):RouteLeg[]=>{
  const last=before.at(-1)!,first=on[0];
  return first&&first.road===last.road&&first.dir===last.dir?[...before.slice(0,-1),{...last,to:first.to},...on.slice(1)]:[...before,...on];
};
/** The point of a path nearest to a place (its index), in its first `within` metres. */
const nearest=(path:readonly Vec2[],place:Vec2,within=Infinity):number=>{
  let near=0,best=Infinity;
  for(let i=0,s=0;i<path.length&&s<=within;i++){
    const p=path[i]!,q=path[i+1]??p,d=Math.hypot(p.x-place.x,p.z-place.z);
    if(d<best){best=d;near=i}
    s+=Math.hypot(q.x-p.x,q.z-p.z);
  }
  return near;
};

/** The path turns by more than TURNING radians between TURN_BEHIND metres back and TURN_AHEAD on: the car is in a turn. */
const TURNING=.5,TURN_BEHIND=4,TURN_AHEAD=12;
/** A turn of more than ROUND_TURN radians between ROUND_BEHIND metres back and ROUND_AHEAD on is driven at ROUND_SPEED (m/s). */
const ROUND_TURN=1.75,ROUND_BEHIND=7,ROUND_AHEAD=5,ROUND_SPEED=3.4;
/** The braking the car is taken to slow for a bend with (m/s²). */
const SLOWING=1.5;
/** The road just ahead carries on the car's way when it starts within about 60° of the car's heading (the cosine). */
const CARRIES_ON=.5;
/** The way ahead is worked out again no sooner than this much further on (metres). */
const AGAIN=2;
/** A way that begins this far from the car begins somewhere else (metres). */
const AWAY=2;
/** A way sets off across the car's where its first few metres go this far off the car's heading (the cosine, about 15°). */
const ACROSS=.966,FIRST_METRES=3;
const setsOffAcross=(heading:number,path:readonly Vec2[]):boolean=>{
  const a=path[0]!,b=path.find(p=>Math.hypot(p.x-a.x,p.z-a.z)>=FIRST_METRES)??path.at(-1)!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;
  return ((b.x-a.x)*Math.sin(heading)-(b.z-a.z)*Math.cos(heading))/l<ACROSS;
};
/** A path starting more than this far ahead of the car (metres) is joined to the car. */
const START_GAP=3;
/** The speed a turning is taken at (m/s), and the braking to get down to it (m/s²). */
const TURN_SPEED=4,TURN_BRAKING=2.5;
/** Where the car stops before the end of a road (metres, its middle from the end): a car's length short of the hedge
 * across it (up to 4 m back from the end). */
const STOP_SHORT=8;
/** The braking the stop is planned at (m/s²): gentle. */
const END_BRAKING=2;

/**
 * The first point of a path from which it turns by more than IMPOSSIBLE radians within TIGHT_SPAN metres (tighter
 * than the car's turning circle); null: none.
 */
function tooTight(path:readonly Vec2[]):number|null{
  const along:number[]=[0],heading:number[]=[];
  for(let i=1;i<path.length;i++){
    const dx=path[i]!.x-path[i-1]!.x,dz=path[i]!.z-path[i-1]!.z;
    along.push(along[i-1]!+Math.hypot(dx,dz));
    heading.push(Math.atan2(dx,-dz));
  }
  // (heading[i]: of the piece from point i to point i+1.)
  for(let i=0,j=0;i<heading.length;i++){
    let turn=0;
    for(j=i+1;j<heading.length&&along[j]!-along[i+1]!<=TIGHT_SPAN;j++){
      let d=heading[j]!-heading[j-1]!;
      d=Math.atan2(Math.sin(d),Math.cos(d));
      turn+=d;
      if(Math.abs(turn)>IMPOSSIBLE)return i+1;
    }
  }
  return null;
}
/** Whether a path sets off more than BACK radians round from the way the car points, over its first metres. */
function turnsBack(heading:number,path:readonly Vec2[]):boolean{
  const a=path[0]!,b=path.find(p=>Math.hypot(p.x-a.x,p.z-a.z)>=4)??path.at(-1)!,d=Math.atan2(b.x-a.x,-(b.z-a.z))-heading;
  return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>BACK;
}
/** (Another way is taken instead only if it goes at least SOME_WAY metres.) */
const BACK=1.9,SOME_WAY=30;
/** More than this much turn (radians) within TIGHT_SPAN metres of path is under a 3.6 m radius: the car turns no
 * tighter than about 4.3 m. */
const IMPOSSIBLE=2.2,TIGHT_SPAN=8;

/** So many ways are looked at for one without such a turn; the turn is at the leg that begins this near it (metres). */
const OTHER_WAYS=5,TURN_AT=20;

const pathLength=(path:readonly Vec2[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0);
