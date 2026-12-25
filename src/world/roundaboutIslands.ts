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
 * from its middle); a road this far in over its edge goes through it. */
const EDGE_STEP=2,SMALLEST=1.5,THROUGH=1;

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
  const out=line.flatMap((p,i)=>{
    const q=line[(i+1)%line.length]!,l=Math.hypot(q.x-p.x,q.z-p.z)||1,n=Math.max(1,Math.ceil(l/EDGE_STEP));
    return Array.from({length:n},(_,k)=>{
      const t=(k+(long?.5:0))/n,o={x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t},d=Math.hypot(o.x-c.x,o.z-c.z)||1;
      const u=long?{x:-(q.z-p.z)/l,z:(q.x-p.x)/l}:{x:(c.x-o.x)/d,z:(c.z-o.z)/d};
      if(long){const s=-offRing(ring,o)+.02;return {x:o.x+u.x*s,z:o.z+u.z*s}}
      // (Walking in: as far again as is still wanting to be clear of it all.)
      let s=half;
      for(let m=0;m<12&&s<d;m++){const off=offRing(ring,{x:o.x+u.x*s,z:o.z+u.z*s});if(off>-.01)break;s-=off}
      return {x:o.x+u.x*Math.min(s,d),z:o.z+u.z*Math.min(s,d)};
    });
  });
  return long?out.filter(p=>insidePolygon(p,line)&&offRing(ring,p)>-.01):out;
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
