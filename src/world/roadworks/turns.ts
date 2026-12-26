import type {Road,Vec2} from '../../contracts';
import {roadHalfWidth,sampleRoad} from '../roadGeometry';
import {WAIT,edgeAt,sOf,worksEnd,type Works} from './works';

/** Everyday traffic at roadworks (actors/traffic.ts): the one stretch both ways take turns on (actors/narrowPlaces.ts), and the way round the cones. */

/** The stretch they take turns on, by metres along the road, and where each way waits: outside it at its start (for those driving along
 * the road) and at its end. `left`: closed on the left of those driving along the road. */
export interface WorksStretch{from:number;to:number;before:number;after:number;left:boolean;
  /** Lights say whose turn it is. */
  lit:boolean}
export const stretchOf=(w:Works):WorksStretch=>({from:Math.min(w.from,worksEnd(w)),to:Math.max(w.from,worksEnd(w)),
  before:w.dir>0?WAIT.closed:WAIT.open,after:w.dir>0?WAIT.open:WAIT.closed,left:w.dir>0,lit:w.lights});

/** Room between a road user's side and the cones; how far ahead they are looked for; how fast one moves over (metres, m/s). */
const BESIDE=.35,LOOK=30,OVER=1.2;
/** The most anyone drives through at (m/s, 20 mph), and the least while moving over. */
const THROUGH=8.9,LEAST=.7;

export interface Round{
  /** How far left of the road's middle it may be at most, now (metres), and its speed at most (m/s). */
  lat:number;speed:number}
/**
 * One driving along a road, by the works on it: null where they are not near, or on the other side of the road from it. `going`: its
 * turn has come (or it is in there): before that it keeps to its lane, and only stays off the cones.
 */
export function roundWorks(works:readonly Works[],me:{road:Road;dir:1|-1;along:number;lat:number;speed:number;halfWidth:number;halfLength:number},going:boolean):Round|null{
  let out:Round|null=null;
  for(const w of works){
    if(w.road.id!==me.road.id)continue;
    const s=sOf(w,me.along),mine=w.dir===me.dir,on=mine?s:w.length-s;
    if(on<-LOOK-me.halfLength||on>w.length+me.halfLength+1)continue;
    out??={lat:Infinity,speed:Infinity};
    if(on>-LOOK/2||going)out.speed=Math.min(out.speed,on>-12?THROUGH:Math.sqrt(THROUGH**2+2*1.5*(-12-on)));
    if(!mine)continue;
    const slope=OVER/Math.max(me.speed,3)*.8;
    for(let k=-me.halfLength-.4;k<=(going?LOOK:me.halfLength+.6);k+=.5){
      const edge=edgeAt(w,s+k);
      if(edge===null)continue;
      const lat=edge-BESIDE-me.halfWidth,far=Math.max(0,k-me.halfLength-1.5);
      out.lat=Math.min(out.lat,lat+far*slope);
      // (No faster than it can still move over in time.)
      if(far>0&&me.lat>lat)out.speed=Math.min(out.speed,Math.max(LEAST,far*OVER/(me.lat-lat)));
      // (Kept from moving over by one standing beside it: not on into the cones.)
      else if(k>0&&me.lat>lat+.12)out.speed=Math.min(out.speed,me.lat>lat+BESIDE-.08&&k>me.halfLength-.2?0:LEAST);
    }
  }
  return out;
}

/** Whether anybody is between the two lines of these works, or over one of them (`cars`: everyone on the road). */
export function insideWorks(w:Works,cars:Iterable<Vec2&{halfLength:number}>):boolean{
  const half=roadHalfWidth(w.road);
  for(const c of cars){
    const q=sampleRoad(w.road,c.x,c.z);
    if(q.distance>half+.5)continue;
    const s=sOf(w,q.along);
    if(s>-WAIT.closed+c.halfLength+1&&s<w.length+WAIT.open-c.halfLength-1)return true;
  }
  return false;
}
/** Whether a place is on the works' stretch, or near enough to it that nobody is to appear there, or go round anybody (metres). */
export const nearWorks=(works:readonly Works[],p:Vec2,room=45)=>works.some(w=>{
  const q=sampleRoad(w.road,p.x,p.z),s=sOf(w,q.along);
  return q.distance<roadHalfWidth(w.road)+1&&s>-room&&s<w.length+room;
});
