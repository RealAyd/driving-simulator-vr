import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,roadHalfWidth} from './roadGeometry';
import {toLine} from './roadParts';
import type {Ring} from './roundabouts';

/**
 * The raised island in the middle of each roundabout bigger than a mini: its edge, and whether a point is on it. One
 * source for what is drawn (roundaboutLayout.ts, roadGround.ts) and for what is under a wheel (`surfaceAt`).
 */
export interface RingIsland{ring:Ring;
  /** The inner edge of the ring's carriageway, in order round it (the island's kerb line). */
  outline:Vec2[];
  /** The ring's carriageway half-width, where it is narrowest. */
  half:number;
  /** Roads through its middle (a "hamburger"): they are road there. One that only comes to the ring ends at the kerb. */
  through:ReadonlySet<Road>;
  x0:number;x1:number;z0:number;z1:number}

/** The island's edge this often at most (metres along the ring's centreline); the smallest island there is (metres across,
 * from its middle); a road this far in over its edge goes through it; the edge of
 * a long ring's island is at most so many half widths from its line, and this far off the road. */
const EDGE_STEP=2,SMALLEST=1.5,THROUGH=1,WIDEST=3,ROOM=.002;

/** How far `p` is from the ring's carriageway (metres; less than nothing on it), as wide as it is there. */
export function offRing(ring:Ring,p:Vec2):number{
  let best=Infinity;
  for(const r of ring.roads){const d=toLine(p,r.centreline,false)-roadHalfWidth(r);if(d<best)best=d}
  return best;
}

/**
 * The inner edge of the ring's carriageway: from each place on its centreline towards the middle, as far as the whole
 * of the carriageway reaches, as wide as it is there. (By half its width only, as it was, the island lay over the road
 * wherever the map draws the ring with long straight pieces or it is not round.)
 * Of a long or bent ring, whose middle does not see all of it: straight in from each place on its centreline (the right,
 * going round clockwise), where that is clear of the rest of it.
 */
function islandEdge(ring:Ring,half:number):Vec2[]{
  const {line,position:c}=ring,long=Math.max(...line.map(p=>Math.abs(Math.hypot(p.x-c.x,p.z-c.z)-ring.radius)))>ring.radius*.35;
  /** From `o` on its centreline along `u`: as far again as is still wanting to be clear of it all, `room` short of it. */
  const inward=(o:Vec2,u:Vec2,most:number,room:number,start=half):Vec2=>{
    let s=start;
    for(let m=0;m<12&&s<most;m++){const off=offRing(ring,{x:o.x+u.x*s,z:o.z+u.z*s})-room;if(Math.abs(off)<.01||off>0&&!room)break;s-=off}
    return {x:o.x+u.x*Math.min(s,most),z:o.z+u.z*Math.min(s,most)};
  };
  /** Straight in from the piece of its line that starts at the `i`th point. */
  const across=(i:number):Vec2=>{const p=line[i%line.length]!,q=line[(i+1)%line.length]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:-(q.z-p.z)/l,z:(q.x-p.x)/l}};
  const out=line.flatMap((p,i)=>{
    const q=line[(i+1)%line.length]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1,n=Math.max(1,Math.ceil(l/EDGE_STEP));
    const some=Array.from({length:n},(_,k)=>{
      const t=(k+(long?.5:0))/n,o={x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t},d=Math.hypot(o.x-c.x,o.z-c.z)||1;
      if(!long)return inward(o,{x:(c.x-o.x)/d,z:(c.z-o.z)/d},d,0);
      const u=across(i),s=-offRing(ring,o)+ROOM;return {x:o.x+u.x*s,z:o.z+u.z*s};
    });
    if(!long)return some;
    // (And at its own corners, between the two: without one the edge ran straight across them, up to a metre off the road.)
    const u=across(i),v=across(i+1),m=Math.hypot(u.x+v.x,u.z+v.z);
    return m<.5?some:[...some,inward(q,{x:(u.x+v.x)/m,z:(u.z+v.z)/m},half*WIDEST,ROOM)];
  });
  if(!long)return out;
  const clear=(p:Vec2)=>insidePolygon(p,line)&&offRing(ring,p)>-.01,kept=out.map(clear);
  // (Where a wider piece reaches past the end of a narrower one: further in, clear of it, as long as that still goes on round.)
  const edge=out.flatMap((p,i)=>{
    if(kept[i])return [p];
    const last=out[kept.lastIndexOf(true,i)],next=out[kept.indexOf(true,i)],from=last&&next&&Math.hypot(next.x-last.x,next.z-last.z);
    if(!last||!next||!from||from<EDGE_STEP)return [];
    const u={x:(next.x-last.x)/from,z:(next.z-last.z)/from},q=inward(p,{x:-u.z,z:u.x},half,ROOM,0),on=(q.x-last.x)*u.x+(q.z-last.z)*u.z;
    return clear(q)&&on>.1&&on<from-.1?[q]:[];
  });
  // (No step back beside a corner: only a tip as sharp as that, with both its sides longer, turns so far.)
  for(let i=0;i<edge.length&&edge.length>3;){
    const n=edge.length,p=edge[(i+n-1)%n]!,q=edge[i]!,r=edge[(i+1)%n]!,a=Math.hypot(q.x-p.x,q.z-p.z),b=Math.hypot(r.x-q.x,r.z-q.z);
    if(Math.min(a,b)<EDGE_STEP/2&&(q.x-p.x)*(r.x-q.x)+(q.z-p.z)*(r.z-q.z)<=0){edge.splice(i,1);i=Math.max(0,i-1)}else i++;
  }
  return edge;
}

const laid=new WeakMap<Location,readonly RingIsland[]>();
/** Works the islands out, once the rings are as wide as they are built (prepareRoundabouts). */
export function layIslands(location:Location,rings:readonly Ring[]):readonly RingIsland[]{
  const islands=rings.flatMap(ring=>{
    const half=Math.min(...[...ring.roads].map(roadHalfWidth));
    if(ring.radius-half<SMALLEST)return [];
    const outline=islandEdge(ring,half),xs=outline.map(p=>p.x),zs=outline.map(p=>p.z);
    if(outline.length<3)return [];
    const box={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
    const goes=(r:Road)=>r.centreline.some((p,i)=>{
      const q=r.centreline[i+1];
      if(!q||Math.max(p.x,q.x)<box.x0||Math.min(p.x,q.x)>box.x1||Math.max(p.z,q.z)<box.z0||Math.min(p.z,q.z)>box.z1)return false;
      const n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)));
      return Array.from({length:n+1},(_,k)=>({x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n})).some(a=>insidePolygon(a,outline)&&toLine(a,outline)>THROUGH);
    });
    return [{ring,outline,half,through:new Set(location.roads.filter(r=>!ring.roads.has(r)&&goes(r))),...box}];
  });
  laid.set(location,islands);
  return islands;
}
/** The islands of a place made ready (prepareRoundabouts); none before. */
export const ringIslands=(location:Location):readonly RingIsland[]=>laid.get(location)??[];
/** The island a point is on, if any. */
export const islandAt=(location:Location,x:number,z:number):RingIsland|undefined=>
  laid.get(location)?.find(i=>x>=i.x0&&x<=i.x1&&z>=i.z0&&z<=i.z1&&insidePolygon({x,z},i.outline));
