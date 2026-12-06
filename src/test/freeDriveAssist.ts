import type {Pose,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {SteeringAssist} from '../vehicle/steeringAssist';
import type {VehicleParams} from '../vehicle/kinematics';
import type {IndicatorState} from '../vehicle/indicators';
import type {RoadNetwork} from './route';
import {routeLanePath} from './routePath';
import {surfaceAt} from '../world/roadGeometry';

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
      const pos=this.net.locate(x+Math.sin(pose.heading)*ahead,z-Math.cos(pose.heading)*ahead,pose.heading);
      if(!pos)continue;
      // (Room to slow to a turning's speed with gentle braking: a turning nearer than that is passed, the next taken.)
      let {legs,turnAt,ends}=this.net.wayAhead(pos,turn,undefined,undefined,Math.max(0,speed*speed-TURN_SPEED*TURN_SPEED)/(2*TURN_BRAKING));
      let path=routeLanePath(legs,this.parked,this.net.location.junctions,(x,z)=>surfaceAt(this.net.location,x,z)?.kind==='carriageway');
      if(path.length<2)continue;
      // A turn no car can make (back round a gap in a dual carriageway's central reservation, a hairpin where two
      // roads meet at a point): the way ends before it, and the car stops there instead of running wide off the road.
      const tight=tooTight(path);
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

const pathLength=(path:readonly Vec2[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i]!.x,p.z-path[i]!.z),0);
