import type {Location,Road,Vec2} from '../contracts';
import {roadHalfWidth} from './roadGeometry';

/**
 * Where two roads' kerbs meet in a point, whatever the map's points say: the roads may join at two places a few metres apart, or
 * one come in beside where another ends. (kerbCorners.ts rounds them.)
 */
export interface KerbPoint{
  at:Vec2;
  /** Along each road away from the point, the pavement on the right of `a`'s way and on the left of `b`'s. */
  a:Away;b:Away;
  /** Radians between the two kerbs. */
  between:number;
}
export interface Away{road:Road;
  /** The piece of its middle line, and the place on it beside the point. */
  piece:number;from:Vec2;dir:1|-1}

/** Roads closer to one line than this (radians) run beside each other: their kerbs meet in no point worth the name. */
const LEAST=.35,MOST=2.4;
const CELL=25;

export function kerbPoints(location:Location):KerbPoint[]{
  interface Piece{road:Road;i:number;a:Vec2;ux:number;uz:number;l:number;h:number}
  const pieces:Piece[]=[],cells=new Map<number,number[]>(),out:KerbPoint[]=[];
  for(const road of location.roads){
    const h=roadHalfWidth(road),c=road.centreline;
    for(let i=1;i<c.length;i++){
      const a=c[i-1]!,b=c[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(l<.05)continue;
      const k=pieces.push({road,i,a,ux:(b.x-a.x)/l,uz:(b.z-a.z)/l,l,h})-1;
      for(let x=Math.floor((Math.min(a.x,b.x)-h)/CELL);x<=Math.floor((Math.max(a.x,b.x)+h)/CELL);x++)for(let z=Math.floor((Math.min(a.z,b.z)-h)/CELL);z<=Math.floor((Math.max(a.z,b.z)+h)/CELL);z++){
        const q=x*65537+z,list=cells.get(q);if(list)list.push(k);else cells.set(q,[k]);
      }
    }
  }
  const seen=new Set<number>();
  for(const list of cells.values())for(let m=0;m<list.length;m++)for(let n=0;n<m;n++){
    const p=pieces[list[m]!]!,q=pieces[list[n]!]!;
    if(p.road===q.road||(p.road.level??0)!==(q.road.level??0))continue;
    const cross=p.ux*q.uz-p.uz*q.ux;
    if(Math.abs(cross)<Math.sin(LEAST))continue;
    const pair=Math.max(list[m]!,list[n]!)*pieces.length+Math.min(list[m]!,list[n]!);
    if(seen.has(pair))continue;
    seen.add(pair);
    for(const sp of [1,-1] as const)for(const sq of [1,-1] as const){
      // (Each kerb line: its road's middle moved over by half its width, to the right for +1.)
      const px=p.a.x-p.uz*p.h*sp,pz=p.a.z+p.ux*p.h*sp,dx=q.a.x-q.uz*q.h*sq-px,dz=q.a.z+q.ux*q.h*sq-pz;
      const tp=(dx*q.uz-dz*q.ux)/cross,tq=(dx*p.uz-dz*p.ux)/cross;
      if(tp<-.01||tp>p.l+.01||tq<-.01||tq>q.l+.01)continue;
      // The way out of the other road, along each.
      const dp=(-p.ux*q.uz+p.uz*q.ux)*sq>0?1:-1,dq=(-q.ux*p.uz+q.uz*p.ux)*sp>0?1:-1,between=Math.acos(Math.max(-1,Math.min(1,(p.ux*q.ux+p.uz*q.uz)*dp*dq)));
      if(between<LEAST||between>MOST)continue;
      const away=(s:Piece,t:number,dir:1|-1):Away=>({road:s.road,piece:s.i,from:{x:s.a.x+s.ux*t,z:s.a.z+s.uz*t},dir}),x=away(p,tp,dp),y=away(q,tq,dq),first=dp*sp>0;
      out.push({at:{x:px+p.ux*tp,z:pz+p.uz*tp},a:first?x:y,b:first?y:x,between});
    }
  }
  return out.sort((p,q)=>p.between-q.between);
}
