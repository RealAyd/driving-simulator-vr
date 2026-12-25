import type {Vec2} from '../contracts';
import {insidePolygon} from './roadGeometry';

/** Plain geometry of outlines in the ground plane. */

/** Triangles of a simple polygon in the ground plane (ear clipping); indices into `ring`. `whole`: of one that touches itself too (a
 * yard mapped round a building and back along the same line): where no plain ear is left, not given up with a hole in it. */
export function triangulate(ring:readonly Vec2[],whole=false):number[]{
  const area=ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length]!;return s+p.x*q.z-q.x*p.z},0)/2;
  const idx=ring.map((_,i)=>i);
  if(area<0)idx.reverse();
  const cross=(a:Vec2,b:Vec2,c:Vec2)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
  const inTri=(p:Vec2,a:Vec2,b:Vec2,c:Vec2)=>cross(a,b,p)>=0&&cross(b,c,p)>=0&&cross(c,a,p)>=0;
  const out:number[]=[];
  let guard=0;
  while(idx.length>3&&guard++<10000){
    let clipped=false;
    for(let i=0;i<idx.length;i++){
      const ia=idx[(i+idx.length-1)%idx.length]!,ib=idx[i]!,ic=idx[(i+1)%idx.length]!;
      const a=ring[ia]!,b=ring[ib]!,c=ring[ic]!;
      if(cross(a,b,c)<=1e-9)continue;
      if(idx.some(j=>j!==ia&&j!==ib&&j!==ic&&inTri(ring[j]!,a,b,c)))continue;
      out.push(ia,ib,ic);idx.splice(i,1);clipped=true;break;
    }
    if(clipped)continue;
    if(!whole)break;
    const at=(i:number)=>ring[idx[(i+idx.length)%idx.length]!]!,same=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z)<1e-6;
    // (A corner that turns nowhere, or the same place twice: gone, and nothing lost. Else an ear another corner only touches.)
    let i=idx.findIndex((_,i)=>Math.abs(cross(at(i-1),at(i),at(i+1)))<=1e-9);
    if(i<0){
      const inside=(p:Vec2,a:Vec2,b:Vec2,c:Vec2)=>cross(a,b,p)>1e-6&&cross(b,c,p)>1e-6&&cross(c,a,p)>1e-6;
      i=idx.findIndex((_,i)=>{const a=at(i-1),b=at(i),c=at(i+1);return cross(a,b,c)>0&&!idx.some(j=>{const p=ring[j]!;return !same(p,a)&&!same(p,b)&&!same(p,c)&&inside(p,a,b,c)})});
      if(i<0)break;
      out.push(idx[(i+idx.length-1)%idx.length]!,idx[i]!,idx[(i+1)%idx.length]!);
    }
    idx.splice(i,1);
  }
  if(idx.length===3)out.push(idx[0]!,idx[1]!,idx[2]!);
  // (One that crosses itself has no such pieces: not filled beyond its own edge.)
  if(whole&&out.reduce((n,k,i)=>i%3?n:n+Math.abs(cross(ring[k]!,ring[out[i+1]!]!,ring[out[i+2]!]!))/2,0)>Math.abs(area)*1.01+.5)return triangulate(ring);
  return out;
}

/** A convex polygon cut to one side of the line through `a` and `b`: the side `keep` times the line's left (z down). */
export function cutToSide(ring:readonly Vec2[],a:Vec2,b:Vec2,keep:1|-1):Vec2[]{
  const side=(p:Vec2)=>((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x))*keep,out:Vec2[]=[];
  ring.forEach((p,i)=>{
    const q=ring[(i+1)%ring.length]!,dp=side(p),dq=side(q);
    if(dp>=0)out.push(p);
    if(dp>0&&dq<0||dp<0&&dq>0){const t=dp/(dp-dq);out.push({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t})}
  });
  return out;
}

export const signedArea=(ring:readonly Vec2[])=>ring.reduce((s,p,i)=>{const q=ring[(i+1)%ring.length]!;return s+p.x*q.z-q.x*p.z},0)/2;

/** The outline as convex pieces that all turn the same way: itself, or its triangles. */
export function convexPieces(ring:readonly Vec2[]):Vec2[][]{
  const turn=signedArea(ring)<0?-1:1,one=turn<0?[...ring].reverse():[...ring];
  const convex=one.every((b,i)=>{
    const a=one[(i+one.length-1)%one.length]!,c=one[(i+1)%one.length]!;
    return (b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x)>=-1e-6;
  });
  if(convex)return [one];
  const t=triangulate(one),out:Vec2[][]=[];
  for(let i=0;i<t.length;i+=3)out.push([one[t[i]!]!,one[t[i+1]!]!,one[t[i+2]!]!]);
  return out;
}

/** The ground two outlines share (square metres), from their convex pieces. */
export function sharedArea(a:readonly Vec2[][],b:readonly Vec2[][]):number{
  let sum=0;
  for(const p of a)for(const q of b){
    let cut:Vec2[]=p;
    for(let i=0;i<q.length&&cut.length>2;i++)cut=cutToSide(cut,q[i]!,q[(i+1)%q.length]!,1);
    if(cut.length>2)sum+=Math.abs(signedArea(cut));
  }
  return sum;
}

/** Distance from a point to a polygon's outline. */
export function distanceToOutline(p:Vec2,ring:readonly Vec2[]):number{
  let best=Infinity;
  for(let i=0;i<ring.length;i++){
    const a=ring[i]!,b=ring[(i+1)%ring.length]!;
    const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz||1;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2));
    best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t));
  }
  return best;
}

/** An outline without the corners that hardly change it: each left out is within `off` metres of the line past it. */
export function plainer(ring:readonly Vec2[],off:number):Vec2[]{
  const out=[...ring];
  while(out.length>4){
    let least=off,at=-1;
    out.forEach((p,i)=>{
      const a=out[(i+out.length-1)%out.length]!,b=out[(i+1)%out.length]!,l=Math.hypot(b.x-a.x,b.z-a.z),d=l<.01?Math.hypot(p.x-a.x,p.z-a.z):Math.abs((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x))/l;
      if(d<least){least=d;at=i}
    });
    if(at<0)break;
    out.splice(at,1);
  }
  return out;
}

/** An outline drawn in on itself, `d` metres from each side, corner for corner; none where a side would be used up or two would cross. */
export function drawnIn(ring:readonly Vec2[],d:number):Vec2[]|null{
  const n=ring.length,turn=signedArea(ring)<0?-1:1;
  const sides=ring.map((a,i)=>{const b=ring[(i+1)%n]!,l=Math.hypot(b.x-a.x,b.z-a.z);return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}});
  const out:Vec2[]=[];
  for(let i=0;i<n;i++){
    // (Inwards from the side before a corner, and from the one after it.)
    const e=sides[(i+n-1)%n]!,f=sides[i]!,p={x:-e.z*turn,z:e.x*turn},q={x:-f.z*turn,z:f.x*turn},k=1+p.x*q.x+p.z*q.z;
    if(!(k>.25))return null;
    out.push({x:ring[i]!.x+(p.x+q.x)*d/k,z:ring[i]!.z+(p.z+q.z)*d/k});
  }
  const sound=out.every((a,i)=>{
    const b=out[(i+1)%n]!,f=sides[i]!,m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
    return (b.x-a.x)*f.x+(b.z-a.z)*f.z>.02&&[a,m].every(p=>insidePolygon(p,ring)&&distanceToOutline(p,ring)>d-.05);
  });
  return sound?out:null;
}

/** The part of a triangle (or any polygon with no inside corners) inside a square. */
export function clipToSquare(ring:readonly Vec2[],x0:number,z0:number,size:number):Vec2[]{
  let p=[...ring];
  for(const [axis,at,keep] of [['x',x0,1],['x',x0+size,-1],['z',z0,1],['z',z0+size,-1]] as const){
    const out:Vec2[]=[];
    p.forEach((a,i)=>{
      const b=p[(i+1)%p.length]!,da=(a[axis]-at)*keep,db=(b[axis]-at)*keep;
      if(da>=0)out.push(a);
      if(da>=0!==db>=0){const t=da/(da-db);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})}
    });
    p=out;
    if(p.length<3)return [];
  }
  return p;
}
