import type {Location,Road,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth} from './roadGeometry';
import {makeRingLanes,project,stretchAt,type RingLanes} from './roundaboutLanes';
import type {Ring} from './roundabouts';

/**
 * Where a roundabout's splitter islands go (pure data, placed by rule): on each two-way road that meets the ring, a
 * splitter (painted hatching between the way in and the way out, a keep-left bollard at its nose); where the map
 * already splits a road into a way in and a way out before the ring, a keep-left bollard at the nose of the island
 * between them. roundaboutLayout.ts builds them; the ways round keep clear of the bollards (roundaboutLanes.ts).
 */
export interface Splitter{id:string;road:Road;
  /** Along the road at the ring's edge (where the nose is) and at its far end (the tail, where it narrows to nothing). */
  noseAlong:number;tailAlong:number;
  /** Its widest, at the nose (metres across). */
  width:number;
  /** The direction of travel into the roundabout along the road (+1: the road's own direction). */
  inward:1|-1;
  y:number}

/** A keep-left bollard at a splitter island's nose, facing the traffic coming in (`travel`: its direction). */
export interface Bollard{id:string;at:Vec2;travel:Vec2;y:number;road:Road}

const length=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
/** A splitter's length, and the most it narrows each lane to (a car's half-width and a margin from the lane's middle). */
const SPLITTER_LENGTH=14,LANE_KEEP=.9+.35;
/** A road ending within this far of the ring's centreline meets it (metres). */
const MEETS=4;

/** How far a point is beyond the ring's carriageway's outer edge (metres; negative on it or inside it), square to
 * its centreline. (Not along the line from its middle: on an oval ring that is far from square to it.) */
function beyondEdge(lanes:RingLanes,p:Vec2):number{
  const q=project(lanes,p),w=stretchAt(lanes,q.along);
  return q.left-w.count*w.width/2;
}

const placed=new WeakMap<Ring,{splitters:Splitter[];bollards:Bollard[]}>();

/** The splitters and bollards where roads meet ring `ring` (the `i`th of the location's), worked out once a ring. */
export function ringSplitters(location:Location,ring:Ring,i:number):{splitters:Splitter[];bollards:Bollard[]}{
  const known=placed.get(ring);
  if(known)return known;
  const out={splitters:[] as Splitter[],bollards:[] as Bollard[]},lanes=makeRingLanes([...ring.roads],[]);
  // (A road meets the ring where it ends within a few metres of its centreline: not anywhere within its farthest
  // reach from its middle, which on an oval ring takes in junctions well outside it.)
  const meets=(p:Vec2)=>Math.abs(project(lanes,p).left)<MEETS;
  // Splitters on two-way roads meeting the ring wide enough for one between their lanes.
  for(const road of location.roads){
    if(road.oneway||ring.roads.has(road))continue;
    const L=length(road);
    for(const atEnd of [true,false]){
      // (Not where a centre's map fix says the map has none and one made up leaves no room past it.)
      if(road.splitter==='none'||road.splitter===(atEnd?'none-at-end':'none-at-start'))continue;
      const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
      if(!meets(end))continue;
      // The ring's outer edge along the road (walking out from the end).
      let edge=-1;
      for(let s=0;s<Math.min(L,ring.reach+20);s+=.5){
        const p=pointAtAlong(road,atEnd?L-s:s);
        if(beyondEdge(lanes,p)>.3){edge=s;break}
      }
      if(edge<0||edge+SPLITTER_LENGTH+5>L)continue;
      const lane=road.lanes.width/2,width=Math.min(1.2,2*(lane-LANE_KEEP));
      if(width<.5)continue;
      const noseAlong=atEnd?L-edge-.5:edge+.5,tailAlong=atEnd?noseAlong-SPLITTER_LENGTH:noseAlong+SPLITTER_LENGTH;
      const id=`splitter-${i}-${road.id}-${atEnd?'end':'start'}`,b=pointAtAlong(road,atEnd?noseAlong-.6:noseAlong+.6);
      out.splitters.push({id,road,noseAlong,tailAlong,width,inward:atEnd?1:-1,y:road.surfaceHeight});
      out.bollards.push({id:`${id}-bollard`,at:{x:b.x,z:b.z},travel:{x:b.direction.x*(atEnd?1:-1),z:b.direction.z*(atEnd?1:-1)},y:road.surfaceHeight,road});
    }
  }
  // Ways in and out mapped apart (one-way roads, the island between them): a bollard at the island's nose.
  const oneway=location.roads.filter(r=>r.oneway&&!ring.roads.has(r)&&r.centreline.length>=2);
  for(const into of oneway){
    if(!meets(into.centreline.at(-1)!))continue;
    const L=length(into);
    // Its edge: where it leaves the ring's carriageway (walking back from its end).
    let edge=-1;
    for(let s=0;s<Math.min(L,ring.reach+20);s+=.5){
      const p=pointAtAlong(into,L-s);
      if(beyondEdge(lanes,p)>.3){edge=s;break}
    }
    if(edge<0||edge+4>L)continue;
    // The nose: the first point back from the ring where the island between it and the way out on its right (the
    // side the island is on, driving on the left) is wide enough for a bollard.
    const aways=oneway.filter(r=>r!==into&&meets(r.centreline[0]!));
    let nose:{at:Vec2;travel:Vec2}|null=null;
    for(let back=edge+1;back<=Math.min(L-1,edge+16)&&!nose;back+=.5){
      const a=pointAtAlong(into,L-back),travel=a.direction,lx=travel.z,lz=-travel.x;
      for(const away of aways){
        let q:Vec2|null=null,qd=Infinity;
        for(let s=0;s<Math.min(length(away),40);s+=.5){
          const p=pointAtAlong(away,s),d=Math.hypot(p.x-a.x,p.z-a.z);
          if(d<qd){qd=d;q=p}
        }
        if(!q||qd>18||(q.x-a.x)*lx+(q.z-a.z)*lz>=0)continue;
        const gap=qd-(roadHalfWidth(into)+roadHalfWidth(away));
        if(gap<1.2)continue;
        const k=roadHalfWidth(into)+gap/2;
        nose={at:{x:a.x+(q.x-a.x)/qd*k,z:a.z+(q.z-a.z)/qd*k},travel};
        break;
      }
    }
    if(nose)out.bollards.push({id:`nose-${i}-${into.id}`,at:nose.at,travel:nose.travel,y:into.surfaceHeight,road:into});
  }
  placed.set(ring,out);
  return out;
}
