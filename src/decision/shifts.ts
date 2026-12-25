import type {Location,Vec2} from '../contracts';
import {surfaceAt} from '../world/roadGeometry';
import type {KerbFootprint} from '../world/townscape';
import {HALF,inLane,KERB} from './inLane';
import type {DecisionRoute} from './route';

/** Eased in over this far (metres) at each end of a shift. */
const SHIFT_EASE=14;
/** A shift whose points are further than this from the way (metres) is left from another way, and not used. */
const SHIFT_OFF=8;

/** The way moved to the left by each shift between its points (pulled in to the kerb), easing in before and out
 * after (a smooth step over SHIFT_EASE metres). */
export function shifted(path:Vec2[],shifts:DecisionRoute['shifts']&{}):Vec2[]{
  if(!shifts.length)return path;
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  // (Where a road is driven more than once: the pass that goes from the one point to the other. The nearest of all took the two
  // ends from different passes, and one shift moved the car over for 4.7 km: Cardiff Llanishen 2.)
  const passes=(p:Vec2)=>{
    const d=path.map(q=>Math.hypot(q.x-p.x,q.z-p.z)),near=Math.min(...d)+2;
    return near>SHIFT_OFF+2?[]:d.flatMap((x,i)=>x<=near&&x<=(d[i-1]??Infinity)&&x<=(d[i+1]??Infinity)?[{s:cum[i]!,off:x}]:[]);
  };
  const spans=shifts.flatMap(h=>{
    const far=Math.hypot(h.to.x-h.from.x,h.to.z-h.from.z);let best:{a:number;b:number;off:number}|null=null;
    for(const a of passes(h.from))for(const b of passes(h.to)){const off=a.off+b.off+Math.abs(b.s-a.s-far);if(!best||off<best.off-1e-6)best={a:a.s,b:b.s,off}}
    return best?[{a:Math.min(best.a,best.b),b:Math.max(best.a,best.b),left:h.left,ease:h.ease??SHIFT_EASE}]:[];
  });
  const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
  return path.map((p,i)=>{
    const s=cum[i]!;let left=0;
    for(const sp of spans)left+=sp.left*Math.min(smooth((s-sp.a+sp.ease)/sp.ease),smooth((sp.b+sp.ease-s)/sp.ease));
    if(!left)return p;
    const q=path[Math.min(path.length-1,i+1)]!,o=path[Math.max(0,i-1)]!,dx=q.x-o.x,dz=q.z-o.z,l=Math.hypot(dx,dz)||1;
    // (Left of the direction of travel: x east, z south.)
    return {x:p.x+dz/l*left,z:p.z-dx/l*left};
  });
}

/** A pull-up's shift starts this far before its stop where the route gives none, and holds this far past it, so that the car stands
 * straight along the kerb (metres). */
const PULLS_IN=25,HOLDS=3;
/** A route's own that starts later than this before the stop had the car's back still out from the kerb (metres). */
const IN_BY=12;
/** A shift ending this near a pull-up's stop is that pull-up's; the way is looked at this far each side of the stop (metres). */
const OWN=5,AROUND=70;
/** Its back and front are this far from its middle (metres). */
const ALONG_KERB=2;

/** How far to its left the kerb is looked for (metres): two lanes. */
const REACH=7;

/** How far the car's near side is from the kerb at a point of its way (metres; null: no kerb within two lanes of it, as where another
 * road leaves on the left). */
export function kerbGap(place:Location,path:readonly Vec2[],i:number):number|null{
  const p=path[i]!,a=path[Math.max(0,i-1)]!,b=path[Math.min(path.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
  for(let v=0;v<=REACH;v+=.02)if(surfaceAt(place,p.x+f.z*v,p.z-f.x*v)?.kind!=='carriageway')return v-HALF;
  return null;
}

/** The point of a way beside a pull-up's stop, on the pass that comes from where it is asked for (-1: none near it). */
function besideStop(path:readonly Vec2[],at:Vec2,asked:Vec2):number{
  const x=at.x-asked.x,z=at.z-asked.z;let best=OWN,k=-1;
  path.forEach((p,i)=>{
    const n=path[i+1],d=Math.hypot(p.x-at.x,p.z-at.z);
    if(n&&d<best&&(n.x-p.x)*x+(n.z-p.z)*z>0){best=d;k=i}
  });
  return k;
}

/**
 * The route's shifts, each pull-up's own taken as far in as leaves KERB between the car and the kerb where it stops: a learner is
 * taught to stop within 30 cm. Measured on the way as it would be driven, and never past what is measured: with its middle well off
 * the road, inLane no longer knows which road the car is on.
 */
export function toKerb(place:Location,route:DecisionRoute,lane:Vec2[],beside:ReadonlyArray<Vec2&Partial<KerbFootprint>>):NonNullable<DecisionRoute['shifts']>{
  let shifts=[...(route.shifts??[])];
  for(const c of route.challenges){
    const at=c.place.stopped?.pause.at;if(!at||!/pull(ing)? up/i.test(c.title))continue;
    const stop=besideStop(lane,at,c.instructAt);if(stop<0)continue;
    const along=(metres:number)=>{
      const by=metres<0?-1:1;let i=stop,left=Math.abs(metres);
      for(;lane[i+by]&&left>0;i+=by)left-=Math.hypot(lane[i+by]!.x-lane[i]!.x,lane[i+by]!.z-lane[i]!.z);
      return i;
    };
    // (The way in starts where the route's own shift does, the longest where it has two; how far is worked out here.)
    const far=(h:{from:Vec2})=>Math.hypot(h.from.x-at.x,h.from.z-at.z),own=shifts.filter(h=>h.left>0&&Math.hypot(h.to.x-at.x,h.to.z-at.z)<OWN).sort((a,b)=>far(b)-far(a));
    shifts=shifts.filter(h=>!own.includes(h));
    const ahead=(p:Vec2)=>((at.x-p.x)*(at.x-c.instructAt.x)+(at.z-p.z)*(at.z-c.instructAt.z))/(Math.hypot(at.x-c.instructAt.x,at.z-c.instructAt.z)||1);
    const pull={from:own[0]&&ahead(own[0].from)>IN_BY?own[0].from:lane[along(-PULLS_IN)]!,to:lane[along(HOLDS)]!,left:0,...own[0]?.ease?{ease:own[0].ease}:{}},a=along(-AROUND),b=along(AROUND)+1;
    // (More than once: eased round something parked near by, the first can fall short.)
    for(let k=0;k<3;k++){
      const piece=inLane(place,shifted(lane,[...shifts,pull]).slice(a,b),beside),i=besideStop(piece,at,c.instructAt),gap=i<0?null:kerbGap(place,piece,i);
      if(gap===null||gap<KERB+.02)break;
      pull.left+=gap-KERB;
    }
    if(pull.left)shifts.push(pull);
  }
  return shifts;
}

/** How far the car stands from the kerb at a pull-up, beside its back, its middle and its front (metres; null: no kerb there), on
 * its way as planned. */
export function standsAt(place:Location,path:readonly Vec2[],c:DecisionRoute['challenges'][number]):{back:number|null;middle:number|null;front:number|null}|null{
  const at=c.place.stopped?.pause.at,i=at?besideStop(path,at,c.instructAt):-1;
  if(i<0)return null;
  // (At that distance exactly, not at the way's next point after it: how close together those are is not how the car stands.)
  const from=(by:1|-1)=>{
    let k=i,left=ALONG_KERB;
    for(;path[k+by];k+=by){
      const p=path[k]!,q=path[k+by]!,l=Math.hypot(q.x-p.x,q.z-p.z);
      if(l>=left){const at={x:p.x+(q.x-p.x)*left/l,z:p.z+(q.z-p.z)*left/l};return kerbGap(place,by>0?[p,at,q]:[q,at,p],1)}
      left-=l;
    }
    return kerbGap(place,path,k);
  };
  return {back:from(-1),middle:kerbGap(place,path,i),front:from(1)};
}
