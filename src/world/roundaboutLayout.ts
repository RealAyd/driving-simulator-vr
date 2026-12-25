import type {Location,Road,Vec2} from '../contracts';
import {insidePolygon,onOtherCarriageway,pointAtAlong,roadHalfWidth,surfaceAt} from './roadGeometry';
import {toLine} from './roadParts';
import {meetsRing,roundaboutRings,type Ring} from './roundabouts';

/**
 * How a roundabout bigger than a mini is built (pure data; buildWorld.ts and signage.ts draw it): a raised central
 * island with a kerb, inside the ring's carriageway; and on each two-way road that meets it, a splitter island
 * (painted hatching between the way in and the way out, a keep-left bollard at its nose), so the two directions are
 * kept apart where they meet the ring. Where the map already splits a road into a way in and a way out before the ring
 * (the space between them is the island), a keep-left bollard stands at that island's nose. Placed by rule.
 */
export interface Island{id:string;centre:Vec2;
  /** The inner edge of the ring's carriageway, in order round the ring (the island's kerb line). */
  outline:Vec2[];
  /** The ring's carriageway half-width (where it is narrowest), and the road height. */
  half:number;y:number;
  ring:Ring}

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

export interface RoundaboutLayout{islands:Island[];splitters:Splitter[];bollards:Bollard[]}

const length=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
/** A splitter's length, and the most it narrows each lane to (a car's half-width and a margin from the lane's middle). */
const SPLITTER_LENGTH=14,LANE_KEEP=.9+.35;
/** A bollard at an island's nose stands at least this far from every carriageway (metres). */
const NOSE_ROOM=.4;

/** The island's edge this often at most (metres along the ring's centreline). */
const EDGE_STEP=2;
/** How far `p` is from the ring's carriageway (metres; less than nothing on it), as wide as it is there. */
const offRing=(ring:Ring,p:Vec2)=>Math.min(...[...ring.roads].map(r=>toLine(p,r.centreline,false)-roadHalfWidth(r)));
/** Whether `p` is out past the ring's carriageway (its outer edge, and a little more). */
const past=(ring:Ring,p:Vec2)=>offRing(ring,p)>.3&&!insidePolygon(p,ring.line);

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
const cache=new WeakMap<Location,RoundaboutLayout>();

export function layoutRoundabouts(location:Location):RoundaboutLayout{
  const known=cache.get(location);
  if(known)return known;
  const out:RoundaboutLayout={islands:[],splitters:[],bollards:[]};
  roundaboutRings(location).forEach((ring,i)=>{
    const c=ring.position,half=Math.min(...[...ring.roads].map(roadHalfWidth)),y=[...ring.roads][0]!.surfaceHeight;
    // The island: all that is inside the ring's carriageway.
    const outline=ring.radius-half>=1.5?islandEdge(ring,half):[];
    if(ring.radius-half>=1.5)out.islands.push({id:`island-${i}`,centre:c,outline,half,y,ring});
    // Splitters on two-way roads meeting the ring wide enough for one between their lanes.
    for(const road of location.roads){
      if(road.oneway||ring.roads.has(road)||road.splitter==='none')continue;
      const L=length(road);
      for(const atEnd of [true,false]){
        if(road.splitter===(atEnd?'none-at-end':'none-at-start'))continue;
        const end=atEnd?road.centreline.at(-1)!:road.centreline[0]!;
        if(!meetsRing(ring,end))continue;
        // The ring's outer edge along the road (walking out from the end).
        let edge=-1;
        for(let s=0;s<Math.min(L,ring.reach+20);s+=.5){
          const p=pointAtAlong(road,atEnd?L-s:s);
          if(past(ring,p)){edge=s;break}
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
      if(!meetsRing(ring,into.centreline.at(-1)!))continue;
      const L=length(into);
      // Its edge: where it leaves the ring's carriageway (walking back from its end).
      let edge=-1;
      for(let s=0;s<Math.min(L,ring.reach+20);s+=.5){
        const p=pointAtAlong(into,L-s);
        if(past(ring,p)){edge=s;break}
      }
      if(edge<0||edge+4>L)continue;
      // The nose: the first point back from the ring where the island between it and the way out on its right (the
      // side the island is on, driving on the left) is wide enough for a bollard.
      const aways=oneway.filter(r=>r!==into&&meetsRing(ring,r.centreline[0]!));
      let nose:{at:Vec2;travel:Vec2}|null=null;
      for(let back=edge+1;back<=Math.min(L-1,edge+17)&&!nose;back+=.5){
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
          const k=roadHalfWidth(into)+gap/2,at={x:a.x+(q.x-a.x)/qd*k,z:a.z+(q.z-a.z)/qd*k};
          // (On the island: where the way out is that of another arm, what lies between the two is the ring itself, or a third road.
          // Nor where the kerb's curve at a corner takes the road over it.)
          if(onOtherCarriageway(location,at.x,at.z,'',NOSE_ROOM)||surfaceAt(location,at.x,at.z)?.kind==='carriageway')continue;
          nose={at,travel};
          break;
        }
      }
      if(nose)out.bollards.push({id:`nose-${i}-${into.id}`,at:nose.at,travel:nose.travel,y:into.surfaceHeight,road:into});
    }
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

/** The lines painted for a splitter: its two edges, which meet in one line where it is too narrow for two, its nose, and
 * short stripes slanting across between them where there is room (each painted once, clear of the others). */
export function splitterMarks(s:Splitter):Array<{a:Vec2;b:Vec2;width:number}>{
  const EDGE=.1,STRIPE=.15,EVERY=1.6,length=Math.abs(s.tailAlong-s.noseAlong),way=Math.sign(s.tailAlong-s.noseAlong),out:Array<{a:Vec2;b:Vec2;width:number}>=[];
  const half=(d:number)=>s.width/2*(1-d/length),at=(d:number,off:number):Vec2=>{const p=pointAtAlong(s.road,s.noseAlong+way*d);return {x:p.x-p.direction.z*off,z:p.z+p.direction.x*off}};
  // (As far as two edges have a gap between them as wide as a line; then one, down the middle.)
  const two=length*(1-3*EDGE/s.width),n=Math.max(1,Math.ceil(two/2));
  for(let k=0;k<n;k++)for(const side of [-1,1]){const d=two*k/n,e=two*(k+1)/n;out.push({a:at(d,side*(half(d)-EDGE/2)),b:at(e,side*(half(e)-EDGE/2)),width:EDGE})}
  out.push({a:at(EDGE/2,-half(0)+EDGE),b:at(EDGE/2,half(0)-EDGE),width:EDGE});
  for(let d=two;d<length-1e-6;d+=2)out.push({a:at(d,0),b:at(Math.min(length,d+2),0),width:EDGE});
  for(let d=.7;d<two;d+=EVERY){
    const w=half(d)-EDGE*1.5;
    if(w<.09)break;
    // (At about 45 degrees: as far along as across.)
    const w2=Math.min(w,half(d+2*w)-EDGE*1.5);
    out.push({a:at(d,-w),b:at(d+w+w2,w2),width:STRIPE});
  }
  return out;
}
