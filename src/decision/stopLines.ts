import type {Location,Road,Vec2} from '../contracts';
import {junctionMouths,mouthLane,mouthLine,mouthPoint,zigzagsOf} from '../world/junctionControls';
import {dividerOf} from '../world/roadLanes';
import {pointAtAlong,roadHalfWidth,roadsNear,sampleRoad,surfaceAt,waysIn} from '../world/roadGeometry';
import {amberRoom,isAmber} from './amber';
import {withStepsOff} from './onFootAt';
import {ringWays} from './plan';
import {placeRoutePoints} from './routePoints';
import type {ChallengeDef,DecisionRoute,RouteActor} from './route';

/**
 * Where the learner's car stands for a question. A route says roughly where; the car stands where a driver would (the owner's
 * examiner, 25 December 2026): at a line, with its front STOP_BEHIND behind the paint; waiting to turn right off a road, with its
 * front level with the middle of the side road, or as near as it comes still straight and on its own side. Everywhere else
 * (at the kerb, for someone crossing where no line is) it stands where the route says. The lines come from the functions
 * that paint them, so a line that moves takes the stop with it.
 */

/** Half the learner's car across, from its middle to its front, and its length (metres). */
const HALF=.875,FRONT=2.05,LENGTH=4.1;
/** How far behind a line's paint the front of the car stands (metres). */
export const STOP_BEHIND=.5;
/** A written stop is meant for a line this far ahead of the car's front at most, or this far behind it (metres; past a give way
 * line more: on to a big roundabout some were written at the edge of the ring). */
const AHEAD=12,PAST=6.5,PAST_GIVE_WAY=9;
/** A line the way has turned from by more than this (its cosine) before coming to it is another road's. */
const SAME_WAY=.6;
/** The front swings out to the side as the car turns: it goes over a line at more of an angle than the car itself. */
const SAME_WAY_FRONT=.3;
/** Lines this close together (metres) are for one crossing: the first is the one to stop at. */
const TOGETHER=6;

/** What a line across the road is for (`roundabout`: no line painted; the edge of the ring's carriageway. `crossing`: people cross
 * at lights, a line painted there or not: on the way out of a junction none is, and the car still stops short of it). */
export type LineKind='give-way'|'stop'|'lights'|'zebra'|'crossing'|'mini'|'roundabout';
/** A line painted across the way of traffic going one way along a road. */
export interface RoadLine{
  id:string;kind:LineKind;
  /** Where its near edge (the first paint a driver comes to) crosses the road's middle, and the direction of the traffic it stops. */
  at:Vec2;dir:Vec2;
  /** From here to here across the road (metres left of its middle). */
  from:number;to:number;
  /** Where it does not run straight across: points along it, from right to left, each so far left of the road's middle and so far
   * further back than `at` (metres). */
  along?:ReadonlyArray<{left:number;back:number}>;
  /** Where people cross beyond it: from here to here past the line, and how far zig-zags run before the line and after the crossing (metres). */
  walk?:{from:number;to:number;zigzag:number};
  /** Where the map had it, when it was moved back to before a crossing (world/signalLines.ts). */
  mapped?:readonly Vec2[];
}

/** From where a line is said to be to the edge of its paint that traffic comes to first (metres), as buildWorld.ts and
 * signalLights.ts paint each: two rows of dashes, a solid line, one row. */
const TWO_ROWS=.65,STOP_LINE=.3,SOLID=.15,ONE_ROW=.1;

/** The line of its lights is this far before a crossing at most (metres). */
const LINE_BEFORE=13;
const known=new WeakMap<Location['roads'],RoadLine[]>();
/** Every line painted across a lane of the place's roads. */
export function roadLines(place:Location):RoadLine[]{
  const had=known.get(place.roads);
  if(had)return had;
  const out:RoadLine[]=[],roads=new Map(place.roads.map(r=>[r.id,r]));
  const put=(id:string,kind:LineKind,road:Road,along:number,way:1|-1,edge:number,more:Pick<RoadLine,'walk'|'mapped'>={})=>{
    const p=pointAtAlong(road,along-way*edge),dir={x:p.direction.x*way,z:p.direction.z*way},half=roadHalfWidth(road);
    out.push({id,kind,at:{x:p.x,z:p.z},dir,from:road.oneway?-half:dividerOf(road)*way,to:half,...more});
  };
  for(const m of junctionMouths(place)){
    // (Joined alongside, or carried on round a roundabout: no line is painted.)
    if(m.edge&&!m.edge.length)continue;
    const p=mouthPoint(m,0,0),[from,to]=mouthLane(m),d=p.dir,paint=mouthLine(m,m.kind==='stop'?STOP_LINE:TWO_ROWS,1,0);
    const along=[...paint.map(([a])=>a),paint.at(-1)![1]].map(q=>{const dx=q.x-p.x,dz=q.z-p.z;return {left:dx*d.z-dz*d.x,back:-(dx*d.x+dz*d.z)}}).sort((a,b)=>a.left-b.left);
    out.push({id:m.id,kind:m.kind,at:{x:p.x,z:p.z},dir:d,from,to,along});
  }
  for(const g of place.signals)g.stops.forEach((s,i)=>{const road=roads.get(s.roadId);if(road&&s.line)put(`${g.id}-${i}`,'lights',road,s.along,s.dir,SOLID,s.mapped?.length?{mapped:s.mapped.map(m=>pointAtAlong(roads.get(m.roadId)!,m.along))}:{})});
  const lights=out.filter(l=>l.kind==='lights');
  for(const c of place.crossings){
    const road=roads.get(c.roadId);
    if(!road)continue;
    const edge=c.kind==='signal'?SOLID:ONE_ROW,from=edge+c.giveWayOffset;
    for(const way of road.oneway?[1] as const:[1,-1] as const){
      const at=c.along-way*(c.width/2+c.giveWayOffset),p=pointAtAlong(road,at);
      // (The line of its lights comes first: that is the one.)
      if(c.line===false&&lights.some(l=>{const q=short(l,p);return (l.dir.x*p.direction.x+l.dir.z*p.direction.z)*way>.8&&q.short<=1&&q.short>-LINE_BEFORE&&Math.abs(q.left)<3}))continue;
      put(`${c.id}-${way}`,c.kind==='signal'?'crossing':'zebra',road,at,way,edge,{walk:{from,to:from+c.width,zigzag:zigzagsOf(place,c)*2+.3}});
    }
  }
  for(const j of place.junctions)for(const w of waysIn(place,j)){
    const half=roadHalfWidth(w.road),d=w.direction;
    out.push({id:`${j.id}-${w.road.id}`,kind:'mini',at:{x:w.x-d.x*TWO_ROWS,z:w.z-d.z*TWO_ROWS},dir:d,from:w.road.oneway?-half:0,to:half});
  }
  known.set(place.roads,out);
  return out;
}

/** How far short of a line a point is (metres; negative: past it), and how far left of the road's middle. */
function short(l:RoadLine,p:Vec2):{short:number;left:number}{
  const dx=p.x-l.at.x,dz=p.z-l.at.z,left=dx*l.dir.z-dz*l.dir.x;
  let back=0;
  if(l.along){
    let i=1;while(i<l.along.length-1&&l.along[i]!.left<left)i++;
    const a=l.along[i-1]!,b=l.along[i]!;
    back=a.back+(b.back-a.back)*Math.max(0,Math.min(1,(left-a.left)/((b.left-a.left)||1)));
  }
  return {short:-(dx*l.dir.x+dz*l.dir.z)-back,left};
}

/** A way, measured along. */
export class Way{
  private readonly cum:number[]=[0];
  constructor(readonly path:readonly Vec2[]){for(let i=1;i<path.length;i++)this.cum.push(this.cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z))}
  get length(){return this.cum.at(-1)!}
  /** The piece last asked about: the next place is mostly on it too. */
  private last=0;
  at(s:number):Vec2{
    const {cum,path}=this;let a=this.last,b=cum.length-1;
    const v=Math.max(0,Math.min(this.length,s));
    if(!(cum[a]!<=v&&(a+1>=b||cum[a+1]!>v))){a=0;while(b-a>1){const m=(a+b)>>1;if(cum[m]!<=v)a=m;else b=m}this.last=a}
    const c=Math.min(a+1,cum.length-1),p=path[a]!,q=path[c]!,t=(v-cum[a]!)/((cum[c]!-cum[a]!)||1);
    return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
  }
  /** Which way the car faces there. */
  dir(s:number):Vec2{const a=this.at(s-1),b=this.at(s+1),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}}
  /** The middle of the car's front, standing at `s` (as `front` has it). */
  nose(s:number):Vec2{const p=this.at(s),f=this.dir(s);return {x:p.x+f.x*FRONT,z:p.z+f.z*FRONT}}
  /** Points across the car's front, standing at `s` (its middle). */
  front(s:number):Vec2[]{
    const p=this.at(s),f=this.dir(s);
    return [-HALF,0,HALF].map(v=>({x:p.x+f.x*FRONT-f.z*v,z:p.z+f.z*FRONT+f.x*v}));
  }
}

/** How far the front of the car is behind a line, standing at `s` (metres; negative: past it). */
export const behind=(way:Way,s:number,l:RoadLine):number=>Math.min(...way.front(s).map(p=>short(l,p).short));

/** Lines up to this far across from the way are not on it (metres beyond the lane they are painted on). */
const BESIDE=1;
/** The front of the car is looked at every so many metres of the way. */
const STRIDE=1;
export interface LineOnWay{line:RoadLine;
  /** Where the way crosses it (path metres). */
  s:number}
/** The lines about, by squares of LINES metres: those a step of `len` metres from a place could go over (and few others), always in the
 * same order. Kept for each square and reach: a way asks for the same ones step after step. */
const LINES=20,nearby=new WeakMap<readonly RoadLine[],(a:Vec2,len:number)=>readonly RoadLine[]>();
function linesNear(all:readonly RoadLine[]):(a:Vec2,len:number)=>readonly RoadLine[]{
  const had=nearby.get(all);if(had)return had;
  const key=(x:number,z:number)=>x*65537+z,cells=new Map<number,RoadLine[]>(),about=new Map<number,Map<number,RoadLine[]>>();
  for(const l of all){const k=key(Math.floor(l.at.x/LINES),Math.floor(l.at.z/LINES)),list=cells.get(k);if(list)list.push(l);else cells.set(k,[l])}
  const near=(a:Vec2,len:number)=>{
    const cx=Math.floor(a.x/LINES),cz=Math.floor(a.z/LINES),reach=1+Math.ceil(len/LINES),k=key(cx,cz);
    let of=about.get(reach);if(!of)about.set(reach,of=new Map());
    let list=of.get(k);
    if(!list){
      list=[];for(let x=cx-reach;x<=cx+reach;x++)for(let z=cz-reach;z<=cz+reach;z++)list.push(...cells.get(key(x,z))??[]);
      of.set(k,list);
    }
    return list;
  };
  nearby.set(all,near);
  return near;
}
/** The lines a way comes to, in order; and the edge of each roundabout it goes on to that has none painted. */
export function linesOn(place:Location,way:Way):LineOnWay[]{
  const out:LineOnWay[]=[],{path}=way,near=linesNear(roadLines(place));
  const crossed=(a:Vec2,b:Vec2,s:number,front:boolean)=>{
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    if(!len)return;
    for(const l of near(a,len)){
      if((dx*l.dir.x+dz*l.dir.z)/len<(front?SAME_WAY_FRONT:SAME_WAY)||front&&(l.kind!=='give-way'&&l.kind!=='stop'&&l.kind!=='mini'||out.some(o=>o.line===l)))continue;
      const p=short(l,a),q=short(l,b);
      if(p.short<=0||q.short>0)continue;
      const t=p.short/(p.short-q.short),left=p.left+(q.left-p.left)*t;
      if(left<l.from-(front?0:BESIDE)||left>(front?Math.max(l.to,l.along?.at(-1)?.left??0):l.to+BESIDE))continue;
      out.push({line:l,s:s+t*len});
    }
  };
  let s=0;
  for(let i=1;i<path.length;i++){crossed(path[i-1]!,path[i]!,s,false);s+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z)}
  // (Turning sharp left the car's middle is round before the line at the end of its road, and only its front goes over it, where
  // the line runs on round the kerb. Nor over a mini-roundabout's line, where it turns left just at it: Llanelli 1, Heol Goffa.)
  for(let q=0,a=way.nose(0);q+STRIDE<=way.length;q+=STRIDE){const b=way.nose(q+STRIDE);crossed(a,b,q+FRONT,true);a=b}
  for(const r of ringWays(place,path))if(!out.some(o=>o.line.kind==='give-way'&&Math.abs(o.s-r.on)<TOGETHER)){
    const p=way.at(r.on);
    out.push({line:{id:`ring-${Math.round(r.on)}`,kind:'roundabout',at:p,dir:way.dir(r.on),from:-HALF,to:HALF},s:r.on});
  }
  return out.sort((a,b)=>a.s-b.s);
}

/** Whether the car standing at `s` is on people's way across at any of the lines, or on its zig-zags. */
export function onWalk(way:Way,lines:readonly LineOnWay[],s:number,zigzags:boolean):LineOnWay|null{
  for(const l of lines){
    const w=l.line.walk;
    if(!w||Math.abs(l.s-s)>40)continue;
    const front=l.s-s<-20||l.s-s>25?s+FRONT-l.s:-behind(way,s,l.line),back=front-LENGTH;
    const from=zigzags?-w.zigzag:w.from,to=zigzags?w.to+w.from+w.zigzag:w.to;
    if(front>from&&back<to)return l;
  }
  return null;
}

/** The way to a line is longer than to the car's front by this much or more (metres): it is round a corner. */
const ROUND_CORNER=5;
/** The line a stop written at `s` is meant for: the nearest the car's front, short of it or over it; the first of those
 * together. None for a stop well away from any, as at the kerb. */
export function lineFor(way:Way,lines:readonly LineOnWay[],s:number):LineOnWay|null{
  const h=way.dir(s);
  const near=lines.filter(l=>Math.abs(l.s-s)<25).flatMap(l=>{
    const by=behind(way,s,l.line),give=l.line.kind==='give-way'||l.line.kind==='roundabout';
    // (A line round the corner, though the front is level with it where it stands, is not one the car has come to.)
    if(by<0&&l.s-s>FRONT+ROUND_CORNER)return [];
    // (Past it by the way the car has come: once it has turned, the line it turned at is still level with it, metres behind.)
    if(s+FRONT-l.s>PAST_GIVE_WAY+FRONT)return [];
    // (Lights and crossings on the road the car is turning into are not what it waits at.)
    if(by>AHEAD||by<-(give?PAST_GIVE_WAY:PAST)||(!give&&l.line.kind!=='mini'&&by>0&&h.x*l.line.dir.x+h.z*l.line.dir.z<.8))return [];
    return [{l,by}];
  });
  if(!near.length)return null;
  let best=near.reduce((a,b)=>Math.abs(b.by)<Math.abs(a.by)?b:a);
  const crossing=(k:LineKind)=>k==='lights'||k==='crossing'||k==='zebra';
  for(const n of [...near].reverse())if(n.l.s<best.l.s&&crossing(best.l.line.kind)&&crossing(n.l.line.kind)&&best.l.s-n.l.s<TOGETHER)best=n;
  // (Nor does the car stand across where people cross to get to its line, at a give way line either: no room for a car between the
  // two, it waits before the crossing.)
  const stood=onWalk(way,lines,standAt(way,best.l),false);
  return stood&&stood.s<best.l.s?stood:best.l;
}

/** Where the car's middle is with its front STOP_BEHIND behind a line (path metres). */
export function standAt(way:Way,l:LineOnWay):number{
  let s=l.s-FRONT;
  for(let k=0;k<400&&behind(way,s,l.line)<STOP_BEHIND;k++)s-=.02;
  return Math.max(0,s);
}

/** A right turn is looked for this far ahead of a stop, and this far behind it (metres): the car may have been put in the turn. */
const TURN_AHEAD=26,TURN_BEHIND=5;
/** Either side of the middle of a turn, its two roads run straight (metres); and it turns by this much at least (radians). */
const ROUND=9,TURNS=.7;
/** Waiting to turn, the car has turned by no more than this (radians). */
const STRAIGHT=.1;
/** A road the car turns off goes on at least this far past the side road (metres). */
const RUNS_ON=6;

export interface Opening{
  /** Level with the middle of the side road, on the road the car is on; and that road's direction. */
  at:Vec2;dir:Vec2;
  /** The car's own side of the road ends this far to the right of there: at the line between the two ways, or a one-way road's far kerb (metres). */
  side:number;
  /** The side road, and the middle of the turn (path metres). */
  road:Road;s:number;
}
const angle=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
const roadUnder=(place:Location,p:Vec2,dir:Vec2)=>{
  let best:{road:Road;off:number;s:ReturnType<typeof sampleRoad>}|null=null;
  for(const road of roadsNear(place.roads,p.x,p.z)){
    const s=sampleRoad(road,p.x,p.z);
    if(s.distance>roadHalfWidth(road)+1||Math.abs(s.direction.x*dir.x+s.direction.z*dir.z)<.8||(best&&best.off<=s.distance))continue;
    best={road,off:s.distance,s};
  }
  return best;
};
/** The side road on the right the car turns into just after `s`, if it does. */
export function openingAfter(place:Location,way:Way,s:number):Opening|null{
  let turn=0,mid=0;
  for(let d=-TURN_BEHIND;d<=TURN_AHEAD;d+=.5){const t=angle(way.dir(s+d-4),way.dir(s+d+4));if(t>turn+1e-3){turn=t;mid=s+d}}
  if(!turn)return null;
  const dir=way.dir(mid-ROUND),into=way.dir(mid+ROUND);
  if(angle(dir,into)<TURNS)return null;
  const from=way.at(mid-ROUND),to=way.at(mid+ROUND),side=roadUnder(place,to,into);
  if(!side)return null;
  // (Where the side road's middle, carried on, meets the middle of the car's road.)
  const main=roadUnder(place,from,dir),right={x:-dir.z,z:dir.x},k=main&&main.s.direction.x*dir.x+main.s.direction.z*dir.z<0?-1:1;
  const across=main?main.s.lateral*k:0,off=main&&!main.road.oneway?-across:0;
  const a={x:from.x+right.x*off,z:from.z+right.z*off},c=pointAtAlong(side.road,side.s.along),g=side.s.direction;
  const den=dir.x*g.z-dir.z*g.x;
  if(Math.abs(den)<.3)return null;
  const u=((c.x-a.x)*g.z-(c.z-a.z)*g.x)/den;
  const at={x:a.x+dir.x*u,z:a.z+dir.z*u};
  // (The car's own road ends there: it is coming out of a side road, not turning into one.)
  const past=roadHalfWidth(side.road)+RUNS_ON;
  if(![0,-2,2].some(v=>surfaceAt(place,at.x+dir.x*past+right.x*(v-1),at.z+dir.z*past+right.z*(v-1))?.kind==='carriageway'))return null;
  return {at,dir,side:!main?0:main.road.oneway?roadHalfWidth(main.road)-across:-dividerOf(main.road)*k,road:side.road,s:mid};
}
/** How far short of level with an opening the front of the car is, standing at `s` (metres; negative: past it). */
export const shortOf=(way:Way,s:number,o:Opening):number=>Math.min(...way.front(s).map(p=>(o.at.x-p.x)*o.dir.x+(o.at.z-p.z)*o.dir.z));

/** Where the car waits to turn right into an opening (path metres): its front level with the middle of it, or as near as it
 * comes still straight, on its own side of the road and off a crossing. Null where nowhere will do. */
export function waitAt(way:Way,lines:readonly LineOnWay[],o:Opening):number|null{
  let first:number|null=null;
  for(let s=o.s+2;s>o.s-ROUND-6;s-=.1){
    if(shortOf(way,s,o)<0||Math.abs(angle(o.dir,way.dir(s)))>STRAIGHT)continue;
    if(way.front(s).some(p=>(p.x-o.at.x)*-o.dir.z+(p.z-o.at.z)*o.dir.x>o.side)||onWalk(way,lines,s,false))continue;
    first??=s;
    if(!onWalk(way,lines,s,true))return s;
  }
  return first;
}

/** What a stop is for, and where the car stands for it (path metres). */
export interface Stand{s:number;line?:LineOnWay;opening?:Opening}
/** Past lights by this much (metres), the car is waiting in the junction to turn. */
const IN_JUNCTION=1.2;
const ONWARD:ReadonlySet<LineKind>=new Set(['lights','crossing','zebra']);
const MOVE_OFF=/-move-off$/;
/** Said of a stop at the end of the car's own road, or at a line: where none is painted there, it is still not a turn off a road. */
export const AT_END=/\b(end|edge) of\b|\bline\b/;

/** Said of a stop at a line, which is this far on along the way from the car's front at most (metres). */
const A_LINE=/\bline\b/,NEXT_LINE=36;
/** Every stage of a challenge asked at the same place. */
const standing=(c:ChallengeDef,here:ChallengeDef['place'][string])=>Object.values(c.place).filter(p=>Math.hypot(p.pause.at.x-here.pause.at.x,p.pause.at.z-here.pause.at.z)<.5);

/** What a stop written at `s` (path metres) is for: a line, a right turn off the road, or neither (it stands as written). */
export function standFor(place:Location,way:Way,lines:readonly LineOnWay[],c:ChallengeDef,stage:string,s:number):Stand{
  // (Moving off, the car is at the kerb.)
  if(MOVE_OFF.test(c.id))return {s};
  // (Said to be at a line, with none by it: it is the next one on its way. On to a big roundabout some were written where its
  // lanes begin.)
  const here=c.place[stage]!,line=lineFor(way,lines,s)??(standing(c,here).some(p=>A_LINE.test(p.state))?lines.find(l=>l.s>s&&l.s-s<NEXT_LINE+FRONT):undefined)??null;
  // (Stopped for the lights alone, it is at them, not in the junction.)
  const opening=c.turn==='right'&&!(c.lights&&!here.when)?openingAfter(place,way,s):null;
  // (Between the car and its turn a line comes first; past the line, in the junction, it is the turn that it waits for.)
  if(line&&!(opening&&(line.s>opening.s||ONWARD.has(line.line.kind)&&behind(way,s,line.line)<-IN_JUNCTION)))return {s:standAt(way,line),line};
  if(opening&&s<opening.s&&!standing(c,here).some(p=>AT_END.test(p.state))){
    const at=waitAt(way,lines,opening);
    // (Nearer already than it would come straight, and not past: as it is.)
    if(at!==null)return {s:at<s&&shortOf(way,s,opening)>=0?s:at,opening};
  }
  // (At the challenge's lights, their line moved back since to before a crossing: written for where the map had it.)
  const lights=lightsFor(way,lines,c,s),was=lights&&movedBack(way,lights);
  if(lights&&!opening&&was&&Math.abs(s+FRONT-lights.s-was)<AHEAD)return {s:standAt(way,lights),line:lights};
  return line?{s:standAt(way,line),line}:{s};
}

/** Lights the car stops at are the ones a challenge is about, no further than this from its point for them (metres). */
const SAME_SET=60;
/** The lights held for a challenge are at the nearest line on the car's way within this of its point for them (metres). Further than
 * trafficSignals.ts `hold` looks: the point may be the middle of a wide junction (Northwich 1, Winnington Lane: held by nothing, they
 * showed red where the words had them green). */
const HOLD_WITHIN=35;
/** And on the pass of the road it is asked on: from this far before a stand of the challenge to this far past it (metres of its way). */
const SAME_PASS=[60,200] as const;
/** The stop line on the way of the lights a challenge is about: the nearest its point for them, where the line is or where the map had it.
 * `by`: where the car is asked about them (path metres): coming back along the road, the other way's line was nearer (Southampton
 * Maybush 1, the Romsey Road crossing). */
export function lightsFor(way:Way,lines:readonly LineOnWay[],c:ChallengeDef,by:number):LineOnWay|null{
  const p=c.lights;
  if(!p)return null;
  const nearest=(of:readonly LineOnWay[])=>{
    let best:LineOnWay|null=null,least=HOLD_WITHIN;
    for(const l of of)for(const q of [...l.line.mapped??[],way.at(l.s)]){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<least){least=d;best=l}}
    return best;
  },all=lines.filter(l=>l.line.kind==='lights');
  // (Lights of a road the car waits to come out on to are on another part of its way, or none of it.)
  return nearest(all.filter(l=>l.s>by-SAME_PASS[0]&&l.s<by+SAME_PASS[1]))??nearest(all);
}
/** How far back the line was moved from where the map had it, along the way (metres). */
const movedBack=(way:Way,l:LineOnWay):number=>{
  const at=way.at(l.s);
  return Math.max(0,...(l.line.mapped??[]).map(q=>(q.x-at.x)*l.line.dir.x+(q.z-at.z)*l.line.dir.z));
};

/** Room left for the scenario's own road users where they go by the standing car (metres, side to side). */
const ROOM=.5;
/** Half as wide and half as long as each is (metres). */
const SIZE={car:[.9,2.15],cyclist:[.35,.9],motorbike:[.5,1.05],pedestrian:[.3,.3],bus:[1.275,5.75]} as const;
interface Box{x:number;z:number;dir:Vec2;wide:number;long:number}
function between(a:Box,b:Box):number{
  const points=(c:Box)=>[-1,-.5,0,.5,1].flatMap(i=>[-1,0,1].map(j=>({x:c.x+c.dir.x*i*c.long-c.dir.z*j*c.wide,z:c.z+c.dir.z*i*c.long+c.dir.x*j*c.wide})));
  const off=(p:Vec2,c:Box)=>{const dx=p.x-c.x,dz=p.z-c.z;return Math.max(Math.abs(dx*c.dir.x+dz*c.dir.z)-c.long,Math.abs(dz*c.dir.x-dx*c.dir.z)-c.wide)};
  return Math.min(...points(a).map(p=>off(p,b)),...points(b).map(p=>off(p,a)));
}
/** How near a road user's way comes to the car standing at `s` (metres, up to about 5). */
export function passes(way:Way,s:number,user:RouteActor):number{
  const p=way.at(s),car={...p,dir:way.dir(s),wide:HALF,long:LENGTH/2},own=new Way(user.path),[wide,long]=SIZE[user.kind??'car'];let least=5;
  for(let d=0;d<=own.length;d+=.7){const q=own.at(d);if(Math.hypot(q.x-p.x,q.z-p.z)<9)least=Math.min(least,between(car,{...q,dir:own.dir(d),wide,long}))}
  return least;
}
/** Brought up from where it was written to `to`, the car stops short where a road user of the scenario goes by too close. */
function roomToPass(way:Way,from:number,to:number,users:readonly RouteActor[]):number{
  const need=users.map(u=>Math.min(ROOM,passes(way,from,u)));let s=to;
  while(s>from&&users.some((u,i)=>passes(way,s,u)<need[i]!))s=Math.max(from,s-.2);
  return s;
}

/** A question on the move comes this far after its direction at least (metres). */
const SAID=8;
/** The car stops for a line from this far off with ease, seeing its question on the way (metres). */
const ROOM_TO_STOP=24;
/** Lights a question on the way says are red are this near at most (metres). */
const MADE_OUT=45;
/** The car counts as stopped up to 1.2 m short of its place (runner.ts): what it sets going is set going before that (metres). */
const START_SHORT=1.5;

/** How fast the car goes at its fastest, takes a bend and brakes for one (runner.ts CRUISE, LATERAL, BRAKING), and how far ahead it looks. */
const CRUISE=11.2,LATERAL=1.6,BRAKING=1.6,BENDS_AHEAD=50;
/** About how fast the car is going there (m/s), nobody in its way: slower for the bends ahead of it. */
export function speedAt(way:Way,s:number):number{
  let v=CRUISE;
  for(let d=0;d<=BENDS_AHEAD;d+=2){const k=Math.abs(angle(way.dir(s+d),way.dir(s+d+6)))/6;if(k>1e-3)v=Math.min(v,Math.sqrt(LATERAL/k+2*BRAKING*d))}
  return v;
}

/** The route with the car standing where it should at each stop, and people stepping off the kerb as it is asked about them. Everything told by the car's place there follows from it. */
export function withStops(place:Location,written:DecisionRoute,path:readonly Vec2[]|null):DecisionRoute{
  const route=withStepsOff(place,written);
  if(!path||path.length<2)return route;
  const way=new Way(path),lines=linesOn(place,way),points=placeRoutePoints(route,path);
  return {...route,challenges:route.challenges.map((c):ChallengeDef=>{
    const stops=c.stages.filter(st=>c.place[st.id]?.pause.kind==='stop').map(st=>({id:st.id,s:points.get(c.place[st.id]!.pause.at)!}));
    const users=route.actors.filter(a=>!a.yields&&a.kind!=='bus'&&c.starts.some(q=>q.actor===a.id));
    // (Not one on foot it was asked about on the way there: they are over by then, and the car goes up to its line after them. Chelmsford 2,
    // Primrose Hill: it stood 6 m short of the line it was said to be at.)
    const over=(id:string)=>{const n=c.stages.findIndex(st=>st.id===id);return new Set(c.stages.slice(0,n).filter(st=>c.place[st.id]?.pause.kind==='moving').map(st=>c.place[st.id]?.when?.actor))};
    const at=stops.map(x=>{const to=standFor(place,way,lines,c,x.id,x.s),gone=over(x.id);return {...to,s:roomToPass(way,x.s,to.s,users.filter(u=>u.kind!=='pedestrian'||!gone.has(u.id)))}});
    // (The car's own lights are the ones it stops at: of a wide junction's, the point for them may be nearer those inside it.
    // Kingstanding 4, Hawthorn Road: asked past the line the car waits at, the question never came.)
    const stood=c.lights&&at.find(x=>x.line?.line.kind==='lights'&&Math.hypot(way.at(x.line.s).x-c.lights!.x,way.at(x.line.s).z-c.lights!.z)<SAME_SET)?.line;
    const lights=stood??lightsFor(way,lines,c,points.get(Object.values(c.place)[0]!.pause.at)!),back=lights?movedBack(way,lights):0;
    const moved=stops.flatMap((x,i)=>{
      // (Asked further back on purpose, before a later question at the same line: a footway to be crossed first.)
      const later=stops.slice(i+1).some((y,k)=>y.s>x.s+1&&at[i+1+k]!.line&&at[i+1+k]!.line===at[i]!.line);
      return later||Math.abs(at[i]!.s-x.s)<.05?[]:[[x.id,way.at(at[i]!.s)] as const];
    });
    const to=new Map<string,Vec2>(moved),stands=new Map(stops.map((x,i)=>[x.id,to.has(x.id)?at[i]!.s:x.s]));
    // (Asked on the way to lights whose line moved back: as far before them as it was, or far enough to stop for them; not before it
    // is said.)
    if(back>1)for(const st of c.stages){
      const p=c.place[st.id]!.pause;if(p.kind!=='moving')continue;
      const s=points.get(p.at)!,gap=lights!.s+back-s,need=lights!.s-Math.min(gap,ROOM_TO_STOP);
      if(gap>0&&s>need){const by=Math.max(Math.min(s,points.get(c.instructAt)!+SAID),need);to.set(st.id,way.at(by));stands.set(st.id,by)}
    }
    // (Turning amber at the question: where that is, at the speed the car comes at.)
    if(lights)for(const st of c.stages){
      const p=c.place[st.id]!;if(p.pause.kind!=='moving'||!isAmber(p.lights))continue;
      let s=lights.s-FRONT;while(s>0&&lights.s-FRONT-s<amberRoom(p.lights,speedAt(way,s)))s-=.5;
      to.set(st.id,way.at(s));stands.set(st.id,s);
    }
    // (Said to be red, they are near enough to be made out: from 80 m the lamp was a dot in the picture. Grantham 2, Barrowby Road.)
    if(lights)for(const st of c.stages){
      const p=c.place[st.id]!;if(p.pause.kind!=='moving'||p.lights!=='red')continue;
      const s=stands.get(st.id)??points.get(p.pause.at)!;
      const near=lights.s-MADE_OUT;
      if(s<near&&lights.s-s<SAME_PASS[1]){to.set(st.id,way.at(near));stands.set(st.id,near)}
    }
    // (Written at the old stop, a road user's start may now lie past where the car stands: it would never set off, and the car
    // would wait for it for good. Gillingham 1, the Will Adams Roundabout.)
    const starts=c.starts.map(st=>{
      const first=c.stages.find(x=>c.place[x.id]?.when?.actor===st.actor),there=first&&stands.get(first.id);
      if(there===undefined)return st;
      const last=there-START_SHORT;
      return points.get(st.at)!>last?{...st,at:way.at(Math.max(0,last))}:st;
    });
    if(!to.size&&!lights&&starts.every((st,i)=>st===c.starts[i]))return c;
    // (The lights held for the car are the ones at that line: held by the nearest to this point.)
    return {...c,starts,...lights?{lights:way.at(lights.s)}:{},place:Object.fromEntries(Object.entries(c.place).map(([id,p])=>[id,to.has(id)?{...p,pause:{...p.pause,at:to.get(id)!}}:p]))};
  })};
}
