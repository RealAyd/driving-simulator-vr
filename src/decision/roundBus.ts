import type {Vec2} from '../contracts';
import {BUS_SIZE} from '../actors/bus';
import type {DecisionRoute,RouteActor} from './route';

/**
 * The car's way round a bus standing at its stop in the lane: out before it, straight past with room beside it, and back in after it.
 * Worked out from where the bus stands, last of all: everything before (inLane.ts) keeps the car on its own side of the road, and this
 * is the one time it is to leave it.
 */

/** Half the learner's car across, and half its length (metres). */
const HALF=.9,LONG=2.15;
/** Room beside the bus (metres), and a hand's breadth for the corner of a car still turning. */
export const BUS_ROOM=1;
const SPARE=.1;
/** Straight beside it from this far before the car reaches it to this far after (metres), and eased out and in over this far. */
const BESIDE=1.5,EASE=14;

/** Where a road user's path starts, and which way: where a bus stands. */
export function standing(a:RouteActor):{at:Vec2;dir:Vec2}{
  const p=a.path[0]!,q=a.path[1]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1;
  return {at:p,dir:{x:(q.x-p.x)/l,z:(q.z-p.z)/l}};
}
/** The buses the route's car goes round, each where it stands. */
const busesPassed=(route:DecisionRoute)=>route.challenges.flatMap(c=>{const a=c.passes&&route.actors.find(a=>a.id===c.passes);return a?[standing(a)]:[]});

const along=(path:readonly Vec2[])=>{const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));return s};
/** A point this close to another at least (metres), beside a bus: a straight road has one every 8 m. */
const CLOSE=1;

/** The way with the car out round each bus it passes (the same way where it passes none). */
export function roundBuses(path:Vec2[],route:DecisionRoute):Vec2[]{
  let way=path;
  for(const bus of busesPassed(route)){
    const cum=along(way),right={x:-bus.dir.z,z:bus.dir.x},from=(p:Vec2)=>({on:(p.x-bus.at.x)*bus.dir.x+(p.z-bus.at.z)*bus.dir.z,off:(p.x-bus.at.x)*right.x+(p.z-bus.at.z)*right.z});
    // (The pass of the road that goes the bus's way, where it is driven more than once.)
    let k=-1,least=6;
    way.forEach((p,i)=>{const q=way[i+1];if(!q)return;const d=Math.hypot(p.x-bus.at.x,p.z-bus.at.z);if(d<least+4&&(q.x-p.x)*bus.dir.x+(q.z-p.z)*bus.dir.z>0&&Math.abs(from(p).off)<4&&d<(k<0?Infinity:Math.hypot(way[k]!.x-bus.at.x,way[k]!.z-bus.at.z)))k=i});
    if(k<0)continue;
    const middle=cum[k]!-from(way[k]!).on,reach=BUS_SIZE.halfLength+LONG+BESIDE,a=middle-reach,b=middle+reach;
    const out:Vec2[]=[];
    way.forEach((p,i)=>{
      out.push(p);
      const q=way[i+1];if(!q||cum[i+1]!<a-EASE-2||cum[i]!>b+EASE+2)return;
      const l=cum[i+1]!-cum[i]!,n=Math.ceil(l/CLOSE);
      for(let j=1;j<n;j++)out.push({x:p.x+(q.x-p.x)*j/n,z:p.z+(q.z-p.z)*j/n});
    });
    const s=along(out),want=BUS_SIZE.halfWidth+BUS_ROOM+SPARE+HALF;
    // (As far over as the point that has most to go.)
    const by=Math.max(0,...out.filter((_,i)=>s[i]!>=a&&s[i]!<=b).map(p=>want-from(p).off));
    const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
    way=out.map((p,i)=>{const t=Math.min(smooth((s[i]!-a+EASE)/EASE),smooth((b+EASE-s[i]!)/EASE))*by;return t?{x:p.x+right.x*t,z:p.z+right.z*t}:p});
  }
  return way;
}
