import type {Vec2} from '../contracts';

/** Whether a driver coming to a sign can read it: what stands between them and it, from where they first need it. */

/** Something upright and thin or wide: its middle, half as wide as it is seen, its foot and its top (metres above the ground). */
export interface Thing extends Vec2{half:number;from:number;to:number}
/** A sign to be read: its middle and half its size, and where its drivers come from. */
export interface Reading extends Vec2{y:number;half:number;eyes:readonly Vec2[]}
const EYE=1.2,PARTS=[-.8,-.4,0,.4,.8];
/** From this many metres before it to this many, this often. */
export const READ={from:10,to:40,every:2.5};

/** From how many of the places half the sign or more is hidden by these. */
export function hiddenFrom(sign:Reading,things:readonly Thing[]):number{
  const near=things.filter(t=>Math.hypot(t.x-sign.x,t.z-sign.z)<READ.to+8&&!(Math.hypot(t.x-sign.x,t.z-sign.z)<.05));
  return sign.eyes.filter(e=>{
    const dx=sign.x-e.x,dz=sign.z-e.z,l=Math.hypot(dx,dz);
    if(l<1)return false;
    const by=near.flatMap(t=>{
      const on=((t.x-e.x)*dx+(t.z-e.z)*dz)/l,off=((t.x-e.x)*dz-(t.z-e.z)*dx)/l,k=on/l;
      if(on<.5||on>l-.05||Math.abs(off)>sign.half*k+t.half)return [];
      const h=EYE+(sign.y-EYE)*k;
      return h>t.from&&h<t.to?[{off:off/k,half:t.half/k}]:[];
    });
    return by.length>0&&PARTS.filter(u=>by.some(b=>Math.abs(u*sign.half-b.off)<b.half)).length>=PARTS.length/2;
  }).length;
}
