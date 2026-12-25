import type {Pose,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {SteeringAssist} from '../vehicle/steeringAssist';
import type {VehicleParams} from '../vehicle/kinematics';
import type {IndicatorState} from '../vehicle/indicators';
import {wayKey,type RoadNetwork,type RouteLeg} from './route';
import {routeLanePath} from './routePath';
import {pointToBox} from '../world/collisions';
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
    this.assist=new SteeringAssist([{x:0,z:0},{x:0,z:1}],params);
  }

  /** Once a frame: the way ahead kept up to date. `speed` (m/s): a turning signalled is not one too near to slow for. */
  update(pose:Pose,signal:IndicatorState,speed=0):void{
    const {x,z}=pose.position;
    const along=this.assist.progress(x,z),p=this.assist.pointAt(along);
    const onPath=this.planned&&Math.hypot(p.x-x,p.z-z)<4;
    // In a turn (the path turning sharply just here), a change of signal waits until the car is out of it: the way
    // worked out again from the middle of a junction left the turn half made, and the car ran wide off the road (a
    // signal cancelled, or the next one given, a moment early).
    const turning=onPath&&this.assist.length-along>TURN_AHEAD&&Math.abs(this.assist.turnBetween(along-TURN_BEHIND,along+TURN_AHEAD))>TURNING;
    if(signal!==this.signal&&!turning){this.signal=signal;this.spent=false}
    else if(this.turnAt!==null&&along>this.turnAt+15){this.spent=true;this.turnAt=null}
    else if(this.assist.length-along>60&&onPath)return;
    const turn=this.signal==='off'||this.spent?null:this.signal;
    // From where the car is; at the very end of a road (the map has the street carry on as another road that the
    // junctions do not join), from the road just ahead of the car instead.
    let plan:{path:Vec2[];turnAt:number|null;ends:boolean}|null=null;
    for(const ahead of [0,6,12]){
      const pos=this.net.locate(x+Math.sin(pose.heading)*ahead,z-Math.cos(pose.heading)*ahead,pose.heading,true);
      if(!pos)continue;
      // (Room to slow to a turning's speed with gentle braking: a turning nearer than that is passed, the next taken.)
      // A turn no car can make (back round a gap in a dual carriageway's central reservation, a hairpin where two
      // roads meet at a point): another way, where there is one; otherwise the way ends before it, and the car stops
      // there instead of running wide off the road.
      const avoid=new Set<string>();
      let turnAt:number|null=null,ends=false,path:Vec2[]=[],tight:number|null=null,furthest=-1;
      for(let tries=0;tries<OTHER_WAYS;tries++){
        const way=this.net.wayAhead(pos,turn,undefined,undefined,Math.max(0,speed*speed-TURN_SPEED*TURN_SPEED)/(2*TURN_BRAKING),avoid);
        const onRoad=(x:number,z:number)=>surfaceAt(this.net.location,x,z)?.kind==='carriageway';
        const line=withRoom(routeLanePath(way.legs,this.parked,this.net.location.junctions,onRoad),this.parked,onRoad),bad=line.length<2?null:tooTight(line);
        // The one that goes furthest before the car must stop (the first of those that lead on).
        const goes=bad!==null?pathLength(line.slice(0,bad+1)):way.ends?pathLength(line):Infinity;
        if(goes>furthest){furthest=goes;({turnAt,ends}=way);path=line;tight=bad}
        if(bad===null||turn)break;
        // The turn that bends there: the leg beginning nearest to it.
        let into:RouteLeg|null=null,near=TURN_AT;
        for(const leg of way.legs.slice(1)){const p=pointAtAlong(leg.road,leg.from),d=Math.hypot(p.x-line[bad]!.x,p.z-line[bad]!.z);if(d<near){near=d;into=leg}}
        if(!into||avoid.has(wayKey(into)))break;
        avoid.add(wayKey(into));
      }
      if(path.length<2)continue;
      if(tight!==null){path=path.slice(0,tight+1);ends=true}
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
    if(gap>START_GAP)path.unshift({x,z});
    this.assist.setPath(path);
    this.assist.placedAt(0);
    this.assist.progress(x,z);
    this.planned=true;
    this.turnAt=turnAt;
    this.ends=plan.ends;
  }
  private planned=false;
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

/** The path turns by more than TURNING radians between TURN_BEHIND metres back and TURN_AHEAD on: the car is in a turn. */
const TURNING=.5,TURN_BEHIND=4,TURN_AHEAD=12;
/** A turn of more than ROUND_TURN radians between ROUND_BEHIND metres back and ROUND_AHEAD on is driven at ROUND_SPEED (m/s). */
const ROUND_TURN=1.35,ROUND_BEHIND=7,ROUND_AHEAD=5,ROUND_SPEED=3.4;
/** The road just ahead carries on the car's way when it starts within about 60° of the car's heading (the cosine). */
const CARRIES_ON=.5;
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
/** More than this much turn (radians) within TIGHT_SPAN metres of path is under a 3.6 m radius: the car turns no
 * tighter than about 4.3 m. */
const IMPOSSIBLE=2.2,TIGHT_SPAN=8;

/** So many ways are looked at for one without such a turn; the turn is at the leg that begins this near it (metres). */
const OTHER_WAYS=5,TURN_AT=20;

/** The car's half width, and the room it keeps from a bollard or a parked car, and from the kerb (metres). */
const HALF_WIDTH=.9,FROM_THINGS=.3,FROM_KERB=.1;
/** The path is moved over at most this far, eased in and out over EASED metres either side, tried in steps of STEP. */
const MOST=1.2,EASED=7,STEP=.15;

/**
 * The path moved over where the car would brush something beside it: the bollard of an island where a road leaves a
 * roundabout, a car parked at a corner, the kerb of a sharp turn. The lane is worked out along each road; the curves that join
 * two roads are not, and it is there that it came too near.
 */
function withRoom(path:Vec2[],things:readonly KerbFootprint[],onRoad:(x:number,z:number)=>boolean):Vec2[]{
  if(path.length<3)return path;
  const x0=Math.min(...path.map(p=>p.x))-5,x1=Math.max(...path.map(p=>p.x))+5,z0=Math.min(...path.map(p=>p.z))-5,z1=Math.max(...path.map(p=>p.z))+5;
  const near=things.filter(t=>t.x>x0&&t.x<x1&&t.z>z0&&t.z<z1);
  const along=[0];for(let i=1;i<path.length;i++)along.push(along[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  // (To the right of the way at each point.)
  const right=path.map((_,i)=>{const a=path[Math.max(0,i-1)]!,b=path[Math.min(path.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:-(b.z-a.z)/l,z:(b.x-a.x)/l}});
  const clear=(i:number,off:number,side:1|-1)=>{
    const x=path[i]!.x+right[i]!.x*off,z=path[i]!.z+right[i]!.z*off,w=HALF_WIDTH+FROM_KERB;
    if(!onRoad(x+right[i]!.x*side*w,z+right[i]!.z*side*w))return false;
    return near.every(t=>{
      if(Math.abs(t.x-x)>5||Math.abs(t.z-z)>5||((t.x-x)*right[i]!.x+(t.z-z)*right[i]!.z)*side<0)return true;
      return pointToBox(x,z,{position:{x:t.x,y:0,z:t.z},heading:t.heading},t.halfWidth,t.halfLength)>=HALF_WIDTH+FROM_THINGS;
    });
  };
  const over=path.map((_,i)=>{
    const l=clear(i,0,-1),r=clear(i,0,1);
    if(l===r)return 0;
    const way=l?-1:1;
    for(let off=STEP;off<=MOST;off+=STEP)if(clear(i,way*off,1)&&clear(i,way*off,-1))return way*off;
    return 0;
  });
  if(!over.some(Boolean))return path;
  const moved=path.map((_,i)=>{
    let most=0,least=0;
    for(let j=0;j<path.length;j++){const d=Math.abs(along[j]!-along[i]!);if(!over[j]||d>=EASED)continue;const o=over[j]!*(1-d/EASED);most=Math.max(most,o);least=Math.min(least,o)}
    return most+least;
  });
  return path.map((p,i)=>i&&moved[i]?{x:p.x+right[i]!.x*moved[i]!,z:p.z+right[i]!.z*moved[i]!}:p);
}

const pathLength=(path:readonly Vec2[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0);
