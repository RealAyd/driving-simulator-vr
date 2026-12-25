import {CAR_MODELS,parkedSize,type CarModelId} from '../assets/carSpecs';
import type {KerbFootprint} from './townscape';

/** The ground a parked car stands on. */
export const standsOn=(c:{model:CarModelId;x:number;z:number;heading:number}):KerbFootprint=>{
  const size=parkedSize(CAR_MODELS[c.model]);
  return {x:c.x,z:c.z,heading:c.heading,halfWidth:size.width/2,halfLength:size.length/2};
};

/** Whether two cars stand in one another (their sides may as good as touch). */
export function boxesMeet(a:KerbFootprint,b:KerbFootprint):boolean{
  const axes=(h:number)=>[{x:Math.sin(h),z:-Math.cos(h)},{x:Math.cos(h),z:Math.sin(h)}] as const;
  return [...axes(a.heading),...axes(b.heading)].every(n=>{
    const reach=(c:KerbFootprint)=>{const [f,r]=axes(c.heading);return c.halfLength*Math.abs(f.x*n.x+f.z*n.z)+c.halfWidth*Math.abs(r.x*n.x+r.z*n.z)};
    return reach(a)+reach(b)-Math.abs((a.x-b.x)*n.x+(a.z-b.z)*n.z)>.1;
  });
}
