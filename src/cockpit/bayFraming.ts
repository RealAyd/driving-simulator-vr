import {headingDelta,type Bay,type Pose,type Vec2,type Vec3} from '../contracts';
import {bayFrame,fromBay} from '../world/carPark';

/**
 * The raised camera of a bay park: framed on the car and the bay to park in, as a video of the manoeuvre is. Far from
 * the bay it follows behind the car; nearing it, it swings round to look into the bay from the aisle, and pulls back
 * so both stay in the picture, then holds there (the car turning in under it) until the bay is done with. Every
 * change is eased: no cut, no jitter. The learner's own drag (yaw and pitch) applies on top of it. Pure: no scene.
 */

/** Framing begins this far (m, car to the bay's middle) and is full this near; once full, it holds. */
const FAR=20,NEAR=10;
/** How quickly (per second) the camera turns, swings to the bay, and pulls back or comes in. */
const TURN_RATE=2.2,BLEND_RATE=1.4,ZOOM_OUT=4,ZOOM_IN=1.2;
/** How much of the picture (fractions of half of it from the middle) is kept for the car and the bay: across, up
 * (under the top bar and the readings) and down (over the buttons along the bottom). */
const ROOM_ACROSS=.85,ROOM_UP=.5,ROOM_DOWN=.62;
/** Room kept round the car and round the bay (m, a little over half their lengths). */
const CAR_ROOM=2.7,BAY_ROOM=3.1;
/** Points to show as well (the reference point's line) when this near the car (m). */
const ALSO_WITHIN=22;
/** The furthest the camera pulls back (m). */
const MAX_DISTANCE=26;
/** The framing's middle is put this far below the picture's (a fraction of half its height), clear of the top bar
 * and the readings under it. */
const LOWER=.24;

/** The camera's angles: half the picture across and up (radians), and how far it looks down. */
export interface FramingView{halfAcross:number;halfUp:number;pitch:number}
export interface Framing{
  /** Where the camera is, and a point it looks at (world). */
  eye:Vec3;look:Vec3;
  /** The middle of what it frames (world), the heading it looks along (as a car's: 0 north) and how far back from
   * that middle it is (m). */
  target:Vec3;heading:number;distance:number;
  /** How far it has swung to the bay (0: behind the car; 1: looking into the bay). */
  weight:number;
}

const ease=(rate:number,dt:number)=>1-Math.exp(-rate*dt);
const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};

export class BayFraming{
  private fresh=true;
  private held=false;
  private weight=0;
  private heading=0;
  private distance=0;

  /** Starts over: the next update is taken at once (the camera has just come to this view). */
  reset():void{this.fresh=true;this.held=false}

  /**
   * The framing this frame (`dt` real seconds): the car, the bay to park in (null: none now), the camera's angles,
   * the learner's own swing round (radians, added to the framing's heading), the nearest the camera comes (m) and
   * points to show as well once near (the ends of the reference point's line).
   */
  update(dt:number,car:Pose,bay:Bay|null,view:FramingView,yawOffset:number,minDistance:number,also:readonly Vec2[]=[]):Framing{
    const p=car.position,mid=bay?fromBay(bayFrame(bay),bay.depth/2,0):null;
    const near=mid?Math.hypot(mid.x-p.x,mid.z-p.z):Infinity;
    if(!mid)this.held=false;else if(near<=NEAR)this.held=true;
    const want=mid?this.held?1:smooth((FAR-near)/(FAR-NEAR)):0;
    // Along the aisle (before it holds) the car is side on to the bay: the blend never meets the half turn.
    const wantHeading=bay?car.heading+headingDelta(bay.headingDeg*Math.PI/180,car.heading)*want:car.heading;
    if(this.fresh){this.weight=want;this.heading=wantHeading}
    else{
      this.weight+=(want-this.weight)*ease(BLEND_RATE,dt);
      this.heading+=headingDelta(wantHeading,this.heading)*ease(TURN_RATE,dt);
    }
    const w=this.weight,heading=this.heading-yawOffset;
    // Framed on the car (shown low in the picture, the way ahead above it), and, as it swings, on the middle of the car
    // and the bay.
    const atCar={x:p.x,y:.6,z:p.z};
    const k=w*.5,target={x:atCar.x+((mid?.x??atCar.x)-atCar.x)*k,y:atCar.y*(1-w),z:atCar.z+((mid?.z??atCar.z)-atCar.z)*k};
    // Back far enough for the car, and the bay as it swings to it, to be in the picture clear of what is over it.
    const keep:Vec3[]=[];
    const round=(c:{x:number;z:number},r:number,k:number)=>{for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]] as const)keep.push({x:target.x+(c.x+dx-target.x)*k,y:0,z:target.z+(c.z+dz-target.z)*k})};
    round(p,CAR_ROOM,1);
    if(mid&&w>0)round(mid,BAY_ROOM,w);
    for(const a of also)if(Math.hypot(a.x-p.x,a.z-p.z)<ALSO_WITHIN)round(a,.8,1);
    let lo=minDistance,hi=MAX_DISTANCE;
    if(this.place(target,heading,lo,view).fits(keep))hi=lo;
    else for(let i=0;i<14;i++){const m=(lo+hi)/2;if(this.place(target,heading,m,view).fits(keep))hi=m;else lo=m}
    // (Out promptly, so nothing leaves the picture; back in gently.)
    if(this.fresh)this.distance=hi;
    else this.distance+=(hi-this.distance)*ease(hi>this.distance?ZOOM_OUT:ZOOM_IN,dt);
    this.fresh=false;
    const d=this.distance,{eye,look}=this.place(target,heading,d,view);
    return {eye,look,target,heading,distance:d,weight:w};
  }

  /** The camera `distance` back from `target` along `heading`, its look lowered (LOWER); whether points are in view. */
  private place(target:Vec3,heading:number,distance:number,view:FramingView){
    const flat=distance*Math.cos(view.pitch),bx=-Math.sin(heading),bz=Math.cos(heading);
    const eye={x:target.x+bx*flat,y:target.y+distance*Math.sin(view.pitch),z:target.z+bz*flat};
    // (Looking a little less steeply than at the middle, so the middle shows lower.)
    const down=view.pitch-Math.atan(LOWER*Math.tan(view.halfUp)),c=Math.cos(down),sd=Math.sin(down);
    const look={x:eye.x-bx*c,y:eye.y-sd,z:eye.z-bz*c};
    // (The camera's axes: forward, right and up.)
    const f={x:-bx*c,y:-sd,z:-bz*c},r={x:-bz,z:bx},u={x:-bx*sd,y:c,z:-bz*sd};
    const ta=Math.tan(view.halfAcross),tu=Math.tan(view.halfUp);
    const fits=(points:readonly Vec3[])=>points.every(q=>{
      const v={x:q.x-eye.x,y:q.y-eye.y,z:q.z-eye.z},depth=v.x*f.x+v.y*f.y+v.z*f.z;
      if(depth<=.1)return false;
      const across=(v.x*r.x+v.z*r.z)/depth/ta,up=(v.x*u.x+v.y*u.y+v.z*u.z)/depth/tu;
      return Math.abs(across)<=ROOM_ACROSS&&up<=ROOM_UP&&-up<=ROOM_DOWN;
    });
    return {eye,look,fits};
  }
}
