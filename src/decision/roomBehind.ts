import type {Pose,Vec3} from '../contracts';
import {boxOf,hidden,type Box,type Tall} from './framing';

/**
 * How far behind the car its camera may be as it drives (free drive, lessons, the mock test, between questions): as far as asked for,
 * and nearer and higher only where a building, a wall or a bus would hold the camera or hide the car. It comes in quickly, a little before
 * it has to, and goes out again slowly and only once there has been room for a while: a steady camera before a perfect one.
 */

/** The nearest it comes (metres), and how high it is raised there (radians). */
const LEAST=3.6,HIGH=.9;
/** Metres a second in and out; how long there must be room before it goes out (seconds); how far ahead in time it looks. */
const IN=12,OUT=1.6,WAIT=.8,AHEAD=.5;
/** The same on the way to a question's picture. */
const PASS_IN=80,PASS_OUT=40;
/** Room kept beyond the camera (metres), the height on the car it is to see, and how close the tries are. */
const ROOM=.5,SEEN=1.2,STEP=.4;
const CELL=24;
/** Where the camera is on its circle round the car. */
export interface Behind{back:number;pitch:number}

export class RoomBehind{
  private readonly cells=new Map<string,Box[]>();
  private now:number|null=null;
  private clearFor=0;
  private passing:number|null=null;
  /** `things`: what stands at the place (framing.ts tallThings). Trees are seen through (trees.ts NearLeaves); posts and plates are slight. */
  constructor(things:readonly Tall[]){
    for(const t of things){
      if(t.thin||t.small||t.leaves)continue;
      const b=boxOf(t);
      for(let i=Math.floor((t.x-b.reach)/CELL);i<=Math.floor((t.x+b.reach)/CELL);i++)for(let j=Math.floor((t.z-b.reach)/CELL);j<=Math.floor((t.z+b.reach)/CELL);j++){
        const k=`${i},${j}`,had=this.cells.get(k);if(had)had.push(b);else this.cells.set(k,[b]);
      }
    }
  }
  /** Drawn in at once at the next frame (the view just taken, the car put somewhere else). */
  reset():void{this.now=null;this.clearFor=0;this.passing=null}

  /** On the way to a question's picture and back (`back` metres off now, `done`: how much of the way, 0 to 1): no further than the first
   * wall between; it may be there and gone in a tenth of a second, so quicker both ways. The picture itself has none (framing.ts). */
  way(dt:number,car:Pose,yaw:number,pitch:number,back:number,done:number,buses:readonly Tall[]=[]):number{
    if(done<=.01||done>=.995){this.passing=null;return back}
    const want=this.room(car,yaw,pitch,back,buses.map(boxOf),false),was=this.passing??back;
    this.passing=want<was?Math.max(want,was-PASS_IN*dt):Math.min(want,was+PASS_OUT*dt);
    const free=Math.max(0,(done-.9)/.095);
    return Math.min(back,this.passing+(back-this.passing)*Math.min(1,free));
  }

  /** Where it goes this frame. `yaw`, `pitch`, `back`: where it is asked for; `buses`: what is as tall and moves. */
  update(dt:number,car:Pose,speed:number,yaw:number,pitch:number,back:number,buses:readonly Tall[]=[]):Behind{
    const f={x:Math.sin(car.heading),z:-Math.cos(car.heading)},moving=buses.map(boxOf);
    const soon:Pose={position:{x:car.position.x+f.x*speed*AHEAD,y:car.position.y,z:car.position.z+f.z*speed*AHEAD},heading:car.heading};
    // (Buses move too: only where they are now.)
    const want=Math.min(this.room(car,yaw,pitch,back,moving),this.room(soon,yaw,pitch,back,[]));
    if(this.now===null)this.now=want;
    this.clearFor=want>this.now+1e-6?this.clearFor+dt:0;
    if(want<this.now)this.now=Math.max(want,this.now-IN*dt);
    else if(this.clearFor>WAIT)this.now=Math.min(want,this.now+OUT*dt);
    return {back:this.now,pitch:raised(this.now,pitch,back)};
  }
  /** A camera at `eye` looking at `at`, brought nearer along that line to this side of the first wall between (bay parking: the learner may
   * drag it down among the buildings behind the bays). */
  clear(at:Vec3,eye:Vec3):Vec3{
    const d={x:eye.x-at.x,y:eye.y-at.y,z:eye.z-at.z},far=Math.hypot(d.x,d.y,d.z),near=this.around(at.x,at.z,far+ROOM),to=(b:number):Vec3=>({x:at.x+d.x*b/far,y:at.y+d.y*b/far,z:at.z+d.z*b/far});
    for(let b=far;b>LEAST;b-=STEP)if(!hidden(at,to(b+ROOM),near))return to(b);
    return to(Math.min(far,LEAST));
  }
  private room(car:Pose,yaw:number,pitch:number,back:number,moving:readonly Box[],raise=true):number{
    const {x,z}=car.position,a=car.heading,from={x,y:SEEN,z},near=[...moving,...this.around(x,z,Math.max(10,back+ROOM))];
    if(!near.length)return back;
    for(let b=back;b>LEAST;b-=STEP){
      const p=raise?raised(b,pitch,back):pitch,flat=(b+ROOM)*Math.cos(p),u=flat*Math.sin(yaw),v=flat*Math.cos(yaw);
      if(!hidden(from,{x:x+u*Math.cos(a)-v*Math.sin(a),y:(b+ROOM)*Math.sin(p),z:z+u*Math.sin(a)+v*Math.cos(a)},near))return b;
    }
    return Math.min(LEAST,back);
  }
  /** What is within the camera's reach of a place: the squares within `R` of it. */
  private around(x:number,z:number,R:number):Box[]{
    const out=new Set<Box>();
    for(let p=Math.floor((x-R)/CELL);p<=Math.floor((x+R)/CELL);p++)for(let q=Math.floor((z-R)/CELL);q<=Math.floor((z+R)/CELL);q++)
      for(const b of this.cells.get(`${p},${q}`)??[])if(Math.hypot(b.x-x,b.z-z)<b.reach+R)out.add(b);
    return [...out];
  }
}
const raised=(b:number,pitch:number,back:number)=>back<=LEAST?pitch:pitch+Math.max(0,HIGH-pitch)*Math.max(0,Math.min(1,(back-b)/(back-LEAST)));
