import {forwardFromHeading,headingFromDirection,type Location,type Road,type Vec2} from '../../contracts';
import {pointAtAlong,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../roadGeometry';
import type {KerbFootprint} from '../townscape';

/**
 * Roadworks: half a two-way road closed by a taper of cones, with the traffic of both ways sharing the other half, by turns
 * or by temporary lights (the Highway Code; Traffic Signs Manual, chapter 8). Pure data: where each thing stands is worked
 * out here, and everyone else asks. The drawing is draw.ts, the lights lights.ts, choosing a place place.ts, traffic turns.ts.
 *
 * Measured by `s`, metres on from the first cone the way the closed side is driven, and `lat`, metres left of the road's
 * middle that way (the closed side is above 0).
 */

/** Roadworks as they are written (a set's `works`, Location.works): on the road nearest `x`, `z`, the side driven at
 * `headingDeg` closed from there on for `length` metres. */
export interface WrittenWorks{x:number;z:number;headingDeg:number;length:number;lights?:true|undefined}

export interface Works{
  id:string;road:Road;
  /** Where the first cone stands (metres along the road), and which way the closed side is driven from it. */
  from:number;dir:1|-1;length:number;lights:boolean;
  things:readonly Thing[];
}
export type ThingKind='cone'|'barrier'|'road-works'|'keep-right'|'keep-left'|'end'|'wait-here'|'signal'|'digger'|'heap'|'worker';
export interface Thing{id:string;kind:ThingKind;x:number;z:number;
  /** Which way it faces: a sign, or a signal, the way its front looks; a barrier, along itself. */
  heading:number;
  /** Half its size on the ground (metres), across and along `heading`: what a car touches. */
  halfWidth:number;halfLength:number;
  /** A signal: whose it is (1: those on the closed side). */
  way?:1|-1}

/** Room is left past the middle of the road for the works' own edge: the outside of the cones is this far in from the middle (metres). */
export const EDGE=.3;
/** The taper at the start, and the shorter one at the end (metres). */
export const TAPER=12,TAPER_OUT=4;
/** Cones this far apart in the tapers, and along the works (metres). */
const CONES_TAPER=1.5,CONES=3;
/** Half a cone's foot across; how far a sign stands behind the kerb (metres). */
export const CONE=.19;
const BEHIND_KERB=.7;
/** Where each way waits for the other (metres, short of the works, to a car's front): on the closed side before the taper; on the other,
 * further back, for whoever comes out to be back on their own side before they meet. A stop line at lights is the same. */
export const WAIT={closed:14,open:20} as const;
/** The signal's head stands this far past the line (metres): from the driver's seat it is clear of the mirror. */
const HEAD_PAST=9;
/** The triangle this far before the works, the "end" sign this far past them (metres). */
export const SIGN_BEFORE=34,SIGN_AFTER=24;
/** A barrier's length, half its depth, and the hole's length (metres). */
export const BARRIER=2,BARRIER_DEEP=.25;

export const worksEnd=(w:Pick<Works,'from'|'dir'|'length'>)=>w.from+w.dir*w.length;
/** Metres on from the first cone, of a place along the road. */
export const sOf=(w:Pick<Works,'from'|'dir'>,along:number)=>(along-w.from)*w.dir;
/** The works' edge towards the traffic (metres left of the middle, the closed side's way): null where nothing is closed. */
export function edgeAt(w:Pick<Works,'road'|'length'>,s:number):number|null{
  if(s<0||s>w.length)return null;
  const half=roadHalfWidth(w.road),near=half-.35;
  return EDGE+(near-EDGE)*Math.max(0,1-s/TAPER,1-(w.length-s)/TAPER_OUT);
}
/** Where `s`, `lat` is, and the closed side's way there. */
export function worksPoint(w:Pick<Works,'road'|'from'|'dir'>,s:number,lat:number):Vec2&{dir:Vec2}{
  const p=pointAtAlong(w.road,w.from+s*w.dir),dir={x:p.direction.x*w.dir,z:p.direction.z*w.dir};
  return {x:p.x+dir.z*lat,z:p.z-dir.x*lat,dir};
}

/** `standing`: posts, trees and walls a sign is not to stand on. */
export function layWorks(id:string,road:Road,from:number,dir:1|-1,length:number,lights:boolean,standing:(x:number,z:number)=>boolean=()=>false):Works{
  const w={road,from,dir,length},half=roadHalfWidth(road),things:Thing[]=[],count=new Map<ThingKind,number>();
  const put=(kind:ThingKind,s:number,lat:number,turn:number,halfWidth:number,halfLength:number,more:Partial<Thing>={})=>{
    const p=worksPoint(w,s,lat),n=count.get(kind)??0;count.set(kind,n+1);
    things.push({id:`${id}-${kind}-${n}`,kind,x:p.x,z:p.z,heading:headingFromDirection(p.dir)+turn,halfWidth,halfLength,...more});
  };
  const cone=(s:number)=>put('cone',s,edgeAt(w,s)!+CONE,(s*37%1-.5)*.5,CONE,CONE);
  for(let s=0;s<TAPER-.1;s+=CONES_TAPER)cone(s);
  const run=length-TAPER-TAPER_OUT,n=Math.max(1,Math.round(run/CONES));
  for(let k=0;k<=n;k++)cone(TAPER+run*k/n);
  for(let k=1;k<=3;k++)cone(length-TAPER_OUT+TAPER_OUT*k/3);
  // The hole, barriers all round it: near the middle of what is closed.
  const hole=holeOf(w),in_=hole.right,out=hole.left,long=hole.to-hole.from,m=Math.round(long/BARRIER);
  for(let k=0;k<m;k++)for(const lat of [in_,out])put('barrier',hole.from+(k+.5)*long/m,lat,0,BARRIER_DEEP,long/m/2-.03);
  for(const s of [hole.from-.1,hole.to+.1])put('barrier',s,(in_+out)/2,Math.PI/2,BARRIER_DEEP,Math.min(BARRIER,out-in_)/2-.05);
  // What they work with, behind the hole or before it: whatever length there is.
  const mid=(EDGE+half)/2+.25;
  if(length>=34)put('digger',hole.to+3.4,mid+.1,Math.PI,.72,1.5);
  put('heap',hole.from-2.2,mid+.15,.4,.85,1.1);
  put('worker',hole.to+1,EDGE+.95,Math.PI*.85,.25,.25);
  put('worker',hole.from-.8,EDGE+1,-.9,.25,.25);
  // The arrows that say which way round, and the signs on the way there and after it, on each side.
  put('keep-right',TAPER*.45,edgeAt(w,TAPER*.45)!+.75,Math.PI,.36,.12);
  put('keep-right',TAPER+1.5,EDGE+.95,Math.PI,.36,.12);
  put('keep-left',length-TAPER_OUT-1,EDGE+.95,0,.36,.12);
  const kerb=half+BEHIND_KERB,free=(s:number,lat:number,room:number)=>{
    for(const k of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8]){const p=worksPoint(w,s+k,lat);if(Math.abs(k)<=room&&!standing(p.x,p.z))return s+k}
    return s;
  };
  put('road-works',free(-SIGN_BEFORE,kerb,8),kerb,Math.PI,.4,.15);
  put('road-works',free(length+SIGN_BEFORE,-kerb,8),-kerb,0,.4,.15);
  put('end',free(length+SIGN_AFTER,kerb,4),kerb,Math.PI,.35,.15);
  put('end',free(-SIGN_AFTER,-kerb,4),-kerb,0,.35,.15);
  if(lights){
    put('signal',HEAD_PAST-WAIT.closed,kerb,Math.PI,.35,.35,{way:1});
    put('signal',length+WAIT.open-HEAD_PAST,-kerb,0,.35,.35,{way:-1});
    put('wait-here',free(-WAIT.closed,kerb,1),kerb,Math.PI,.35,.15);
    put('wait-here',free(length+WAIT.open,-kerb,1),-kerb,0,.35,.15);
  }
  return {id,road,from,dir,length,lights,things};
}

/** The hole: from where to where along the works, and across them (metres left of the middle, to the barriers' middles). */
export function holeOf(w:Pick<Works,'road'|'length'>):{from:number;to:number;right:number;left:number}{
  const half=roadHalfWidth(w.road),room=w.length-TAPER-TAPER_OUT,long=Math.min(12,2*Math.floor((room-9)/2)),from=TAPER+4.6;
  return {from,to:from+Math.max(4,long),right:EDGE+.8,left:half-.3};
}

/** The closed ground in pieces no longer than this (metres), as footprints: what the learner's assisted way goes round, as round
 * cars parked at the kerb. */
const PIECE=3;
export interface WorksFootprint extends KerbFootprint{works:string}
export function worksFootprints(w:Works):WorksFootprint[]{
  const half=roadHalfWidth(w.road),n=Math.ceil(w.length/PIECE);
  return Array.from({length:n},(_,k)=>{
    const a=w.length*k/n,b=w.length*(k+1)/n,edge=Math.min(edgeAt(w,a)!,edgeAt(w,(a+b)/2)!,edgeAt(w,b)!),p=worksPoint(w,(a+b)/2,(edge+half)/2);
    return {x:p.x,z:p.z,heading:headingFromDirection(p.dir),halfWidth:(half-edge)/2,halfLength:(b-a)/2,works:w.id};
  });
}

/** Where no sign is to stand: on what `standing` knows of, or at the edge of any road but behind its kerb, as at a corner. */
export const noSignAt=(place:Location,standing?:(x:number,z:number)=>boolean)=>(x:number,z:number):boolean=>
  !!standing?.(x,z)||[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]].some(([a,b])=>surfaceAt(place,x+a!,z+b!)?.kind==='carriageway');

/** Written roadworks on the place's own roads (null: no road there). */
export function worksOf(place:Location,written:WrittenWorks,id='roadworks',standing?:(x:number,z:number)=>boolean):Works|null{
  const f=forwardFromHeading(written.headingDeg*Math.PI/180);let best:{road:Road;along:number;dir:1|-1;distance:number}|null=null;
  for(const road of roadsNear(place.roads,written.x,written.z)){
    const s=sampleRoad(road,written.x,written.z),same=s.direction.x*f.x+s.direction.z*f.z;
    if(Math.abs(same)<.8||s.distance>roadHalfWidth(road)+1||best&&best.distance<=s.distance)continue;
    best={road,along:s.along,dir:same>0?1:-1,distance:s.distance};
  }
  return best&&layWorks(id,best.road,best.along,best.dir,written.length,!!written.lights,noSignAt(place,standing));
}
/** The place's own roadworks (Location.works: a set's). */
export const placeWorks=(place:Location,standing?:(x:number,z:number)=>boolean):Works[]=>
  (place.works??[]).flatMap((w,i)=>worksOf(place,w,`roadworks${i||''}`,standing)??[]);
