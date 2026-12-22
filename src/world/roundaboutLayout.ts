import type {Location,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth} from './roadGeometry';
import {roundaboutRings,type Ring} from './roundabouts';
import {makeRingLanes} from './roundaboutLanes';
import {ringSplitters,type Bollard,type Splitter} from './splitters';

/**
 * How a roundabout bigger than a mini is built (pure data; buildWorld.ts and signage.ts draw it): a raised central
 * island with a kerb, inside the ring's carriageway; and on each two-way road that meets it, a splitter island
 * (painted hatching between the way in and the way out, a keep-left bollard at its nose), so the two directions are
 * kept apart where they meet the ring. Where the map already splits a road into a way in and a way out before the ring
 * (the space between them is the island), a keep-left bollard stands at that island's nose. Placed by rule.
 */
export interface Island{id:string;centre:Vec2;
  /** The inner edge of the ring's carriageway, in order round the ring (the island's kerb line: `islandEdge`, which the
   * ways round keep clear of). */
  outline:Vec2[];
  /** The ring's carriageway half-width, and the road height. */
  half:number;y:number;
  ring:Ring}

export type {Bollard,Splitter} from './splitters';

export interface RoundaboutLayout{islands:Island[];splitters:Splitter[];bollards:Bollard[]}

const cache=new WeakMap<Location,RoundaboutLayout>();

export function layoutRoundabouts(location:Location):RoundaboutLayout{
  const known=cache.get(location);
  if(known)return known;
  const out:RoundaboutLayout={islands:[],splitters:[],bollards:[]};
  roundaboutRings(location).forEach((ring,i)=>{
    const c=ring.position,lanes=makeRingLanes([...ring.roads],[]);
    const first=[...ring.roads][0]!;
    const half=roadHalfWidth(first),y=first.surfaceHeight;
    // The island: to the inner edge of the ring's carriageway.
    if(ring.radius-half>=1.5)out.islands.push({id:`island-${i}`,centre:c,outline:lanes.island,half,y,ring});
    const placed=ringSplitters(location,ring,i);
    out.splitters.push(...placed.splitters);out.bollards.push(...placed.bollards);
  });
  cache.set(location,out);
  return out;
}

/** The splitter's outline (a long, thin triangle on the road's centre line: wide at the nose, nothing at the tail). */
export function splitterOutline(s:Splitter,steps=8):Vec2[]{
  const left:Vec2[]=[],right:Vec2[]=[];
  for(let k=0;k<=steps;k++){
    const t=k/steps,along=s.noseAlong+(s.tailAlong-s.noseAlong)*t,w=s.width/2*(1-t);
    const p=pointAtAlong(s.road,along),rx=-p.direction.z,rz=p.direction.x;
    left.push({x:p.x-rx*w,z:p.z-rz*w});right.push({x:p.x+rx*w,z:p.z+rz*w});
  }
  return [...left,...right.reverse()];
}
