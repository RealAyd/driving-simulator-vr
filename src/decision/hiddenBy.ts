import type {Vec2,Vec3} from '../contracts';
import {boxOf,hidden} from './framing';

/** A road user as it stands on the road: its middle, which way it faces, and half its size (metres). */
export interface Body extends Vec2{heading:number;halfWidth:number;halfLength:number}
/** Longer than this from its middle (metres) it is a bus, and as tall as one; else a car, or someone on two wheels. */
const LONG=4,TALL={bus:3,other:1.5};
export const heightOf=(b:{halfLength:number}):number=>b.halfLength>LONG?TALL.bus:TALL.other;
/** Where the learner sees from, in the car's own frame (x right, z behind, y up; metres): the driver's seat, and behind the car. */
export const SEEN_FROM={seat:{x:.37,y:1.2,z:.1},behind:{x:0,y:3.2,z:7.5}} as const satisfies Record<string,Vec3>;
/** One of those out on the road. */
export function eyeOf(car:Vec2&{heading:number},from:Vec3):Vec3{
  const cos=Math.cos(car.heading),sin=Math.sin(car.heading);
  return {x:car.x+from.x*cos-from.z*sin,y:from.y,z:car.z+from.x*sin+from.z*cos};
}
/** How much of a road user (a share of its outline) stands behind any of the others, seen from there. */
export function hiddenShare(eye:Vec3,who:Body,others:readonly Body[]):number{
  const boxes=others.map(o=>boxOf({x:o.x,z:o.z,halfWidth:o.halfWidth,halfDepth:o.halfLength,heading:o.heading,height:heightOf(o),from:0}));
  const cos=Math.cos(who.heading),sin=Math.sin(who.heading),top=heightOf(who);
  const at=[-1,0,1].flatMap(i=>[-1,0,1].flatMap(j=>i||j?[.3,.6,.9].map(k=>({x:who.x+i*who.halfWidth*cos-j*who.halfLength*sin,y:top*k,z:who.z+i*who.halfWidth*sin+j*who.halfLength*cos})):[]));
  return at.filter(p=>hidden(eye,p,boxes)).length/at.length;
}
