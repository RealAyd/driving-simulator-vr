import type {Vec2} from '../contracts';
import {insidePolygon} from './roadGeometry';

/** One space in a car park: its middle, the way a car in it points (radians clockwise from north) and the way along its row. */
export interface Bay extends Vec2{heading:number;row:Vec2;
  /** The next place along the row is a space too: they share the line between them. */
  next:boolean}

/** A space, and the way between two rows (metres). */
const WIDE=2.5,DEEP=4.8,AISLE=6;
/** Its corners, just within the lines: along the row, and out from it. */
const CORNERS=[[.15,.1],[WIDE-.15,.1],[WIDE-.15,DEEP-.1],[.15,DEEP-.1]] as const;
/** At most this many spaces are marked out in one car park. */
const MOST=420;

/**
 * The spaces of a car park: rows along its longest side, two to each way between them, as many as fit inside its outline
 * and clear of what `blocked` says is in the way (a building, a tree).
 */
export function baysOf(ring:readonly Vec2[],blocked:(p:Vec2)=>boolean=()=>false):Bay[]{
  let u:Vec2={x:1,z:0},longest=0;
  ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);if(l>longest){longest=l;u={x:(b.x-a.x)/l,z:(b.z-a.z)/l}}});
  const v={x:-u.z,z:u.x},o=ring[0]!,us=ring.map(p=>(p.x-o.x)*u.x+(p.z-o.z)*u.z),vs=ring.map(p=>(p.x-o.x)*v.x+(p.z-o.z)*v.z);
  const [u0,u1,v0,v1]=[Math.min(...us),Math.max(...us),Math.min(...vs),Math.max(...vs)],at=(s:number,t:number):Vec2=>({x:o.x+u.x*s+v.x*t,z:o.z+u.z*s+v.z*t});
  const out:Bay[]=[],n=Math.floor((u1-u0-.6)/WIDE),start=(u0+u1-n*WIDE)/2;
  // (Too narrow for a row and a way past it: not marked out.)
  if(v1-v0<DEEP+3)return out;
  for(let k=0;out.length<MOST;k++){
    const near=v0+.25+Math.floor(k/2)*(2*DEEP+AISLE)+(k%2?DEEP+AISLE:0);
    if(near+DEEP>v1-.1)break;
    const facing=k%2?1:-1,heading=Math.atan2(v.x*facing,-v.z*facing);
    let last:Bay|null=null;
    for(let i=0;i<n&&out.length<MOST;i++){
      const s=start+i*WIDE,corners:Vec2[]=[];
      for(const [a,b] of CORNERS){const p=at(s+a,near+b);if(!insidePolygon(p,ring))break;corners.push(p)}
      const c=at(s+WIDE/2,near+DEEP/2);
      if(corners.length<4||blocked(c)||corners.some(p=>blocked(p))){last=null;continue}
      if(last)last.next=true;
      last={...c,heading,row:u,next:false};
      out.push(last);
    }
  }
  return out;
}

/** The painted lines between spaces: the corners of each, a thin rectangle. */
export function bayLines(bays:readonly Bay[]):Vec2[][]{
  return bays.flatMap(b=>{
    const f={x:Math.sin(b.heading),z:-Math.cos(b.heading)};
    return (b.next?[-1]:[-1,1]).map(side=>([[-1,-1],[1,-1],[1,1],[-1,1]] as const).map(([x,y])=>({
      x:b.x+b.row.x*(side*WIDE/2+x*.05)+f.x*y*DEEP/2,z:b.z+b.row.z*(side*WIDE/2+x*.05)+f.z*y*DEEP/2})));
  });
}

/** The arrows on the ways between the rows: one to so many spaces, on the left as one drives, where all of it is on the car park. */
const ARROW={every:9,long:2.6,head:.95,wide:.75,stem:.09};
/** The painted arrows: a stem and a head each, by their corners. */
export function bayArrows(ring:readonly Vec2[],bays:readonly Bay[]):Vec2[][]{
  let along=0;
  return bays.flatMap((b,i)=>{
    along=bays[i-1]?.next?along+1:0;
    if(along%ARROW.every!==4)return [];
    // (A car in the space points away from the way it came in by; the row is on the driver's left.)
    const f={x:Math.sin(b.heading),z:-Math.cos(b.heading)},d={x:-f.z,z:f.x},o=DEEP/2+AISLE/4,at=(s:number,w:number):Vec2=>({x:b.x-f.x*(o+w)+d.x*s,z:b.z-f.z*(o+w)+d.z*s});
    const h=ARROW.long/2,neck=h-ARROW.head,stem=[at(-h,-ARROW.stem),at(neck,-ARROW.stem),at(neck,ARROW.stem),at(-h,ARROW.stem)],head=[at(neck,-ARROW.wide/2),at(h,0),at(neck,ARROW.wide/2)];
    // (Room for the way itself on its far side.)
    return [...stem,...head,at(0,AISLE/2)].every(p=>insidePolygon(p,ring))&&!bays.some(q=>Math.abs((q.x-b.x)*b.row.x+(q.z-b.z)*b.row.z)<2&&Math.abs((q.x-b.x)*f.x+(q.z-b.z)*f.z+o)<DEEP/2)?[stem,head]:[];
  });
}
