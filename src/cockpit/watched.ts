import {localToWorld,type Pose} from '../contracts';
import {ALL_MIRRORS} from './mirror';

/** A vehicle as it stands on the road. */
export interface Standing{x:number;z:number;heading:number;halfWidth:number;halfLength:number}
/** Longer than this (half, metres) it stands over a car before it: a van, a bus or a lorry. */
const TALL=2.6;
/** One hides another only with this much of its side to spare (metres): bodies are rounded. */
const ROUNDED=.15;

/** Round a vehicle: its corners, and the middle of each side. */
export function outline(c:Standing):Array<{x:number;z:number}>{
  const fx=Math.sin(c.heading),fz=-Math.cos(c.heading);
  return [[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]].map(([f,r])=>({x:c.x+fx*c.halfLength*f!-fz*c.halfWidth*r!,z:c.z+fz*c.halfLength*f!+fx*c.halfWidth*r!}));
}
/** Whether a straight look from a to b goes through a vehicle. */
function through(a:{x:number;z:number},b:{x:number;z:number},c:Standing):boolean{
  const fx=Math.sin(c.heading),fz=-Math.cos(c.heading),on=(p:{x:number;z:number})=>[(p.x-c.x)*fx+(p.z-c.z)*fz,-(p.x-c.x)*fz+(p.z-c.z)*fx] as const;
  const p=on(a),q=on(b),half=[c.halfLength-ROUNDED,c.halfWidth-ROUNDED];let from=0,to=1;
  for(const k of [0,1] as const){
    const d=q[k]-p[k],h=half[k]!;
    if(Math.abs(d)<1e-9){if(Math.abs(p[k])>h)return false;continue}
    const s=(-h-p[k])/d,e=(h-p[k])/d;
    from=Math.max(from,Math.min(s,e));to=Math.min(to,Math.max(s,e));
  }
  return from<to;
}
/** Whether any part of a vehicle shows in one of the driver's mirrors, past the others standing before it. */
export function inMirrors(learner:Pose,car:Standing,others:readonly Standing[]):boolean{
  return ALL_MIRRORS.some(m=>{
    const eye=localToWorld(learner,m.viewpoint),look=learner.heading+m.viewYaw;
    return outline(car).some(p=>{
      const off=Math.atan2(p.x-eye.x,eye.z-p.z)-look;
      if(Math.abs(Math.atan2(Math.sin(off),Math.cos(off)))>m.horizontalFov/2)return false;
      return car.halfLength>TALL||!others.some(o=>through(eye,p,o));
    });
  });
}
