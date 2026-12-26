import {degToRad,type Block,type Pose} from '../contracts';
import type {CollisionQuery} from '../vehicle/vehicleController';

export interface Box{id:string;cx:number;cz:number;heading:number;halfW:number;halfD:number}

/** The four corners of a box (x, z pairs, in the order right-front, right-back, left-back, left-front) into `out`. */
function corners(b:Box,out:Float64Array):void{
  const fx=Math.sin(b.heading),fz=-Math.cos(b.heading),rx=Math.cos(b.heading),rz=Math.sin(b.heading);
  for(let k=0;k<4;k++){
    const sr=k<2?1:-1,sf=k===0||k===3?1:-1;
    out[2*k]=b.cx+rx*b.halfW*sr+fx*b.halfD*sf;
    out[2*k+1]=b.cz+rz*b.halfW*sr+fz*b.halfD*sf;
  }
}
// (Scratch space: asked for every car every simulation step, it allocates nothing.)
const CA=new Float64Array(8),CB=new Float64Array(8);
/** Whether two sets of corners are apart along an axis. */
function apart(ax:number,az:number):boolean{
  const a0=CA[0]!*ax+CA[1]!*az,a1=CA[2]!*ax+CA[3]!*az,a2=CA[4]!*ax+CA[5]!*az,a3=CA[6]!*ax+CA[7]!*az;
  const b0=CB[0]!*ax+CB[1]!*az,b1=CB[2]!*ax+CB[3]!*az,b2=CB[4]!*ax+CB[5]!*az,b3=CB[6]!*ax+CB[7]!*az;
  return Math.max(a0,a1,a2,a3)<Math.min(b0,b1,b2,b3)||Math.max(b0,b1,b2,b3)<Math.min(a0,a1,a2,a3);
}

/** Separating-axis overlap test for two oriented rectangles on the ground. */
export function boxesOverlap(a:Box,b:Box):boolean{
  corners(a,CA);corners(b,CB);
  // Each box's forward, then its right.
  return !(apart(Math.sin(a.heading),-Math.cos(a.heading))||apart(Math.cos(a.heading),Math.sin(a.heading))
    ||apart(Math.sin(b.heading),-Math.cos(b.heading))||apart(Math.cos(b.heading),Math.sin(b.heading)));
}

/** How deep two rectangles are in one another: the least way (metres) that parts them; 0 or less, clear of each other. */
export function overlapDepth(a:Box,b:Box):number{
  const dx=b.cx-a.cx,dz=b.cz-a.cz,far=(q:Box,x:number,z:number)=>q.halfD*Math.abs(x*Math.sin(q.heading)-z*Math.cos(q.heading))+q.halfW*Math.abs(x*Math.cos(q.heading)+z*Math.sin(q.heading));
  return Math.min(...[a.heading,a.heading+Math.PI/2,b.heading,b.heading+Math.PI/2].map(h=>{const x=Math.sin(h),z=-Math.cos(h);return far(a,x,z)+far(b,x,z)-Math.abs(dx*x+dz*z)}));
}

/** Grid cell size for finding the boxes near a vehicle (metres). */
const CELL=20;

export class StaticObstacles implements CollisionQuery{
  private readonly boxes:Box[];
  /** Diagnostics: the boxes within `r` metres of (x, z). */
  near(x:number,z:number,r:number):Box[]{return this.boxes.filter(b=>Math.hypot(b.cx-x,b.cz-z)<r)}

  constructor(blocks:Block[]){
    this.boxes=blocks.map(b=>({
      id:b.id,cx:b.position.x,cz:b.position.z,heading:degToRad(b.headingDeg),
      halfW:b.size.width/2,halfD:b.size.depth/2
    }));
    this.boxes.forEach((b,k)=>{
      const r=Math.hypot(b.halfW,b.halfD);
      for(let i=Math.floor((b.cx-r)/CELL);i<=Math.floor((b.cx+r)/CELL);i++)
        for(let j=Math.floor((b.cz-r)/CELL);j<=Math.floor((b.cz+r)/CELL);j++){const key=i*65537+j;(this.cells.get(key)??this.cells.set(key,[]).get(key)!).push(k)}
    });
  }

  /** Box indices by 20 m cell: each box in every cell its reach (half diagonal) touches. */
  private readonly cells=new Map<number,number[]>();

  firstCollision(pose:Pose,halfWidth:number,halfLength:number):string|null{
    const vehicle:Box={id:'vehicle',cx:pose.position.x,cz:pose.position.z,heading:pose.heading,halfW:halfWidth,halfD:halfLength};
    // Only boxes in the cells the vehicle's reach touches, tried in their own order (the same answer as trying all:
    // a town has tens of thousands of walls, and this is asked for every car every step).
    const r=Math.hypot(halfWidth,halfLength),near=new Set<number>();
    for(let i=Math.floor((vehicle.cx-r)/CELL);i<=Math.floor((vehicle.cx+r)/CELL);i++)
      for(let j=Math.floor((vehicle.cz-r)/CELL);j<=Math.floor((vehicle.cz+r)/CELL);j++)
        for(const k of this.cells.get(i*65537+j)??[])near.add(k);
    for(const k of [...near].sort((a,b)=>a-b)){
      const box=this.boxes[k]!;
      // Cheap distance reject before the exact test.
      const reach=Math.hypot(box.halfW,box.halfD)+Math.hypot(halfWidth,halfLength);
      if(Math.hypot(box.cx-vehicle.cx,box.cz-vehicle.cz)>reach)continue;
      if(boxesOverlap(vehicle,box))return box.id;
    }
    return null;
  }
}
