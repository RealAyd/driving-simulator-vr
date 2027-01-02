import type {Pose,Vec2} from '../contracts';
import type {VehicleParams} from '../vehicle/kinematics';
import {SteeringAssist} from '../vehicle/steeringAssist';
import type {MotorwayLayout} from './layout';

/**
 * Assisted steering on a motorway: the car is kept in its lane, and one press of the steering to a side takes it over one
 * lane that way: when is the learner's to judge. Down the slip road and along the joining lane, which runs in to the left lane
 * at its end; and off by the leaving lane where the learner steers into it, else straight on past the exit.
 */
/** Seconds to go over one lane, and the least it is done in (metres). */
const OVER=4,LEAST=45;
/** The press counts from this much of the steering, and again once it is let go. */
const PRESS=.15;
export class MotorwayAssist extends SteeringAssist{
  /** The lane it is in or going to: −1 a slip road. */
  lane=-1;
  private held=false;

  constructor(private readonly road:MotorwayLayout,params:VehicleParams,start:Pose){
    super([{x:0,z:0},{x:1,z:0}],params);
    this.begin(start);
  }

  /** From where the car is put. */
  begin(pose:Pose):void{
    const q=this.road.driven.find(pose.position.x,pose.position.z);
    this.held=false;
    if(q&&q.lat>this.road.left){this.lane=this.road.laneOf(q.lat);this.follow(pose,0);return}
    this.lane=-1;
    const way:Vec2[]=[...this.road.on.points];
    for(let s=this.road.join.taper+5;s<this.road.driven.length;s+=10)way.push(this.road.driven.point(s,this.road.middles[0]!));
    this.setPath(way,pose);
  }

  private follow(pose:Pose,speed:number):void{
    const road=this.road,q=road.driven.find(pose.position.x,pose.position.z);if(!q)return;
    const long=Math.max(LEAST,speed*OVER),way:Vec2[]=[],off=this.lane<0;
    const ease=(s:number)=>{const t=Math.max(0,Math.min(1,(s-q.s)/long));return t*t*(3-2*t)};
    const to=off?road.leave.nose+8:road.driven.length-1;
    for(let s=Math.max(1,q.s-10);s<to;s+=5){const k=ease(s),want=off?road.slipAt(s):road.middles[this.lane]!;way.push(road.driven.point(s,q.lat+(want-q.lat)*k))}
    if(off)way.push(...road.off.points.filter(p=>(road.driven.find(p.x,p.z)?.s??0)>to+2));
    this.setPath(way,pose);
  }

  /** Never slowed for a bend, as the streets' assistance does: how fast the car goes on a motorway and its slip roads is the
   * learner's doing, and slowing down for the junction is what the lesson on leaving is about. */
  override brakeFor():number{return 0}

  /** The learner's own steering (−1 to 1): a press takes the car over a lane, where there is one. Returns whether it did. */
  press(steer:number,pose:Pose,speed:number):boolean{
    if(Math.abs(steer)<PRESS){this.held=false;return false}
    if(this.held)return false;
    this.held=true;
    const road=this.road,q=road.driven.find(pose.position.x,pose.position.z);if(!q||speed<3)return false;
    const right=steer>0,next=this.lane+(right?1:-1);
    if(this.lane<0){
      // (From a slip road: only along the joining or leaving lane.)
      if(!right||!road.hasBeside(q.s)&&!(q.s>=road.join.end&&q.s<road.join.taper))return false;
      if(q.s>road.leave.lane&&q.s>road.leave.nose-60)return false;
    }else if(next<0){if(q.s<road.leave.taper+20||q.s>road.leave.nose-Math.max(30,speed*1.6))return false}
    else if(next>=road.lanes)return false;
    this.lane=next;this.follow(pose,speed);
    return true;
  }
}
