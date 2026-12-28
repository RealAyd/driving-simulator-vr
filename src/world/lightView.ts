import type {Location,Road,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth,roadsNear,onRoad,sampleRoad,surfaceAt} from './roadGeometry';
import {SEAT,SHOWS,planSignalPoles,type LightWays,type SignalPolePlan} from './signalLights';
import {onCrossing} from './zebraBeacons';
import {TrafficSignals,type LiveStop} from './trafficSignals';

/**
 * Whether drivers coming to traffic lights can read the near one, from 40 m to 5 m before their line, and stopped at it the one across
 * the junction: nothing we put up by rule (a sign, another light's head) stands between them and its lamps. Used where those are placed; tools/centres/light_view.mjs
 * counts what is still in the way.
 */
/** (`eyes`: from the middle of their half of the road. `lanes`: on the way in, from each lane by itself.) */
export interface LightView{stop:LiveStop;light:Vec2;eyes:Vec2[];lanes?:Vec2[][]}
/** Something upright: its middle, half as wide as it is (metres), its foot and top above the ground, and the way it faces. */
export interface Upright{x:number;z:number;half:number;from:number;to:number;normal:Vec2}
const EYE=1.2,FROM=5,TO=40,EVERY=2.5;
/** Its lamps' middles (signalLights.ts), and how wide they are. */
const LAMPS=[2.25,2.55,2.85],LAMP=.11;

const lengthOf=(road:Road)=>road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
/** The road traffic was on before this one, going `dir`: the one that ends where it begins and runs straightest on into it. */
function before(location:Location,road:Road,dir:1|-1,round:boolean,named:number):{road:Road;dir:1|-1}|null{
  const end=dir>0?road.centreline[0]!:road.centreline.at(-1)!,here=pointAtAlong(road,dir>0?0:lengthOf(road)).direction;
  let best:{road:Road;dir:1|-1;straight:number}|null=null;
  for(const r of roadsNear(location.roads,end.x,end.z))if(r!==road&&(round||r.level===road.level))for(const way of r.oneway?[1] as const:[1,-1] as const){
    const last=way>0?r.centreline.at(-1)!:r.centreline[0]!;
    if(Math.hypot(last.x-end.x,last.z-end.z)>.5)continue;
    const d=pointAtAlong(r,way>0?lengthOf(r):0).direction,straight=(d.x*here.x+d.z*here.z)*dir*way+(r.name!==undefined&&r.name===road.name?named:0);
    if(straight>(round?.3:.7)&&(!best||straight>best.straight))best={road:r,dir:way,straight};
  }
  return best;
}
const wayIn=(location:Location,stop:LiveStop,round=false,named=.1):{eyes:Vec2[];lanes:Vec2[][]}=>{
  const out:Vec2[]=[],lanes:Vec2[][]=[],fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading);
  // (`from`: how far before the line this piece of the road is left behind.)
  let at:{road:Road;dir:1|-1}|null=stop,s0=stop.along,from=0;
  for(let d=FROM;d<=TO;d+=EVERY){
    // (The map cuts a road in pieces: the way in goes on back round the bend before this one. Isleworth 2, Twickenham Road: a sign stood
    // before the lamps from 40 m to 20 m.)
    while(at){
      const room:number=at.dir>0?s0:lengthOf(at.road)-s0;
      if(d-from<=room)break;
      from+=room;at=before(location,at.road,at.dir,round,named);
      if(at)s0=at.dir>0?lengthOf(at.road):0;
    }
    const road=at?.road??stop.road,dir=at?.dir??stop.dir,off=road.oneway?0:road.lanes.width/2;
    const p=at?pointAtAlong(road,s0-dir*(d-from)):{x:stop.x-fx*d,z:stop.z-fz*d,direction:{x:fx*dir,z:fz*dir}};
    const e={x:p.x+p.direction.z*dir*off,z:p.z-p.direction.x*dir*off};
    // (Past where any road begins, straight back as far as there is a road.)
    if(!at&&!onRoad(location,e.x,e.z))break;
    out.push(e);
    const half=roadHalfWidth(road),inner=road.oneway?-half:0,count=Math.max(1,Math.round((half-inner)/road.lanes.width)),wide=(half-inner)/count;
    for(let k=0;k<count;k++){const left=half-wide*(k+.5)-SEAT.right;(lanes[k]??=[]).push({x:p.x+p.direction.z*dir*left,z:p.z-p.direction.x*dir*left})}
  }
  return {eyes:out,lanes};
};
export function lightViews(location:Location,plan:SignalPolePlan=polesOf(location)):LightView[]{
  // (At the line itself, in each lane, the near one is far to the side: there they look at the one across the junction. Aberdeen South 2, Charleston
  // Road North: a road's name stood before it.)
  const seats=({x,z,heading,road}:LiveStop):Vec2[]=>{
    const fx=Math.sin(heading),fz=-Math.cos(heading),half=roadHalfWidth(road),from=road.oneway?-half:0,lanes=Math.max(1,Math.round((half-from)/road.lanes.width)),wide=(half-from)/lanes;
    return Array.from({length:lanes},(_,k)=>{const left=from+wide*(k+.5)-SEAT.right;return {x:x-fx*SEAT.back+fz*left,z:z-fz*SEAT.back-fx*left}});
  };
  return [...plan.primaries.map(({stop,x,z})=>({stop,light:{x,z},...wayIn(location,stop)})),...plan.secondaries.map(({stop,x,z})=>({stop,light:{x,z},eyes:seats(stop)}))];
}
/** The near lights as `lightViews` has them, by those too who come to them round a sharp corner or off a bridge, and, where two roads run into one, along either: the
 * straighter, and the street of the same name. */
export const roundViews=(location:Location):(LightView&{lanes:Vec2[][]})[]=>polesOf(location).primaries.map(({stop,x,z})=>{
  const {eyes,lanes}=wayIn(location,stop,true),same=wayIn(location,stop,true,.4);
  return {stop,light:{x,z},eyes,lanes:[...lanes,...same.lanes]};
});
/** As far as a light's pole moves for another (metres), and in what steps; and from how many places on the way in, of 15, one must be behind the other. */
const POLE_MOVES={to:1.5,step:.25,least:8};
/**
 * Sets apart two near lights of one junction where one stands behind the other for half of the way in or more and the two are not green together: the colour a
 * driver saw there was the other's (Isleworth 1, Kingsley Road). The one of the two that has the least to move does, to where neither is before the other,
 * nor before or behind any light it was not.
 */
const setApart=(location:Location):LightWays['apart']=>(primaries,stands)=>{
  const lanes=new Map<LiveStop,Vec2[][]>(),near=(p:{stop:LiveStop})=>{let l=lanes.get(p.stop);if(!l)lanes.set(p.stop,l=wayIn(location,p.stop,true).lanes);return l};
  type Light=(typeof primaries)[number];
  /** From how many places, in the lane with the most, `b` stands before `a`. */
  const behind=(a:Light,b:Light)=>Math.max(0,...near(a).map(eyes=>hides({stop:a.stop,light:a,eyes},headOf(b))));
  for(const a of primaries)for(const b of primaries){
    if(a===b||!a.pole||!b.pole||a.stop.group!==b.stop.group||a.stop.stage===b.stop.stage||Math.hypot(a.x-b.x,a.z-b.z)>TO||behind(a,b)<POLE_MOVES.least)continue;
    const others=primaries.filter(p=>p!==a&&p!==b&&Math.hypot(p.x-a.x,p.z-a.z)<TO+5);
    let best:{p:Light;x:number;z:number;far:number}|null=null;
    for(const p of [b,a])for(let far=POLE_MOVES.step;far<=POLE_MOVES.to&&(!best||far<best.far);far+=POLE_MOVES.step)for(let k=0;k<16;k++){
      const at={...p,x:p.x+Math.cos(k*Math.PI/8)*far,z:p.z+Math.sin(k*Math.PI/8)*far},other=p===b?a:b;
      if(!stands(at.x,at.z)||surfaceAt(location,at.x,at.z)?.kind!==surfaceAt(location,p.x,p.z)?.kind||Math.hypot(at.x-other.x,at.z-other.z)<.4||behind(at,other)>0||behind(other,at)>0||others.some(o=>behind(o,at)>=IN_A_LANE&&behind(o,at)>behind(o,p)||behind(at,o)>=IN_A_LANE&&behind(at,o)>behind(p,o)))continue;
      best={p,x:at.x,z:at.z,far};break;
    }
    if(best){best.p.x=best.x;best.p.z=best.z}
  }
};
/** Every place a driver has the light ahead of them from, and which way they go there: in each lane, from the line back to 40 m before it along every road that
 * leads into it, those they turn in from too. */
function placesBefore(location:Location,stop:LiveStop):Array<{x:number;z:number;dir:Vec2}>{
  const out:Array<{x:number;z:number;dir:Vec2}>=[];
  const back=(road:Road,dir:1|-1,s0:number,from:number,first:number)=>{
    const room=dir>0?s0:lengthOf(road)-s0,half=roadHalfWidth(road),inner=road.oneway?-half:0,count=Math.max(1,Math.round((half-inner)/road.lanes.width)),wide=(half-inner)/count;
    let d=first;
    for(;d<=TO&&d-from<=room;d+=EVERY){
      const p=pointAtAlong(road,s0-dir*(d-from)),go={x:p.direction.x*dir,z:p.direction.z*dir};
      for(let k=0;k<count;k++){const left=half-wide*(k+.5)-SEAT.right;out.push({x:p.x+go.z*left,z:p.z-go.x*left,dir:go})}
    }
    if(d>TO)return;
    const end=dir>0?road.centreline[0]!:road.centreline.at(-1)!,here=pointAtAlong(road,dir>0?0:lengthOf(road)).direction;
    // (A road it parts from half way along it leads into it as well as one that ends there.)
    for(const r of roadsNear(location.roads,end.x,end.z))if(r!==road){
      const at=sampleRoad(r,end.x,end.z);
      if(at.distance>(at.along>1&&at.along<lengthOf(r)-1?roadHalfWidth(r):.5))continue;
      for(const way of r.oneway?[1] as const:[1,-1] as const){
        const go=at.direction;
        if((way>0?at.along:lengthOf(r)-at.along)>.5&&(go.x*here.x+go.z*here.z)*dir*way>TURN_BACK)back(r,way,at.along,from+room,d);
      }
    }
  };
  back(stop.road,stop.dir,stop.along,0,SEAT.back);
  return out;
}
/** The same on one way driven (a set's own), each time it comes to a stop line: as it turns, which no road shows. `stood`: about where it stands at the line. */
function placesOn(way:readonly Vec2[],stop:LiveStop):Array<{x:number;z:number;dir:Vec2;stood:boolean}>{
  const out:Array<{x:number;z:number;dir:Vec2;stood:boolean}>=[],fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),{x,z}=stop.lane;
  for(let i=1;i<way.length;i++){
    const a=way[i-1]!,b=way[i]!,ax=x-a.x,az=z-a.z;
    if(Math.abs(ax)>40||Math.abs(az)>40)continue;
    const long=Math.hypot(b.x-a.x,b.z-a.z);if(!long)continue;
    const ux=(b.x-a.x)/long,uz=(b.z-a.z)/long,on=ax*ux+az*uz;
    if(on<-.5||on>long+.5||Math.abs(ax*uz-az*ux)>stop.reach+.3||ux*fx+uz*fz<.7)continue;
    // Back along it from the line, to the driver's eye and on.
    let k=i,left=Math.max(0,Math.min(long,on));
    for(let d=0,next=0;next<=TO+SEAT.back+EVERY;next+=EVERY/2){
      let p=way[k]!,q=way[k-1]!,l=Math.hypot(p.x-q.x,p.z-q.z);
      while(next-d>left&&k>1){d+=left;k--;p=way[k]!;q=way[k-1]!;l=left=Math.hypot(p.x-q.x,p.z-q.z)}
      if(next-d>left)break;
      const t=l?(left-(next-d))/l:0,dir={x:(p.x-q.x)/(l||1),z:(p.z-q.z)/(l||1)};
      out.push({x:q.x+(p.x-q.x)*t-dir.z*SEAT.right,z:q.z+(p.z-q.z)*t+dir.x*SEAT.right,dir,stood:next>=STOOD.from&&next<STOOD.to});
    }
  }
  return out;
}
/** Stopped at a line, the driver's eye is this far before it (metres). */
const STOOD={from:SEAT.back-.5,to:6};
/** Two roads less in line than this (a cosine) are no way from one into the other: a turn right back. */
const TURN_BACK=-.5;
/** As far to the side as a driver has a light in view (a tangent: 50 degrees). */
const IN_SIGHT=1.19;
/** Seen from this little further round too: a car turning in is not quite in its lane. */
const ROUND_MORE=.08;
/**
 * Lets a light be seen from further round than SHOWS where its own road would lose sight of it: from each place before it where one of its two is in view, the one
 * that faces there most. `way`: the one a set drives, and nobody
 * else there looks at them (the traffic goes by what they are).
 */
const shown=(location:Location,way?:readonly Vec2[]):LightWays['shown']=>plan=>{
  const far=new Map(plan.secondaries.map(p=>[p.stop,p]));
  for(const near of plan.primaries){
    const {stop}=near,own=[near,far.get(stop)].filter(p=>!!p),fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading);
    for(const e of way?placesOn(way,stop):placesBefore(location,stop)){
      const seen=own.map(p=>{const x=p.x-e.x,z=p.z-e.z;return {p,ahead:x*e.dir.x+z*e.dir.z,side:Math.abs(x*e.dir.z-z*e.dir.x),faces:(x*fx+z*fz)/(Math.hypot(x,z)||1)}});
      // (Both, stopped at the line, one just behind them too: a question's picture, from behind the car, may have room for the near one alone.)
      if('stood' in e&&e.stood)for(const {p,faces} of seen)p.shows=Math.min(p.shows??SHOWS,faces-ROUND_MORE);
      const [first,...rest]=seen.filter(q=>q.ahead>0&&q.faces>0&&q.side<=q.ahead*IN_SIGHT),best=rest.reduce((a,b)=>b.faces>a!.faces?b:a,first);
      if(best&&best.faces<(best.p.shows??SHOWS)+.01&&rest.concat(first!).every(q=>q.faces<(q.p.shows??SHOWS)+.01))best.p.shows=best.faces-ROUND_MORE;
    }
  }
};
export const lightWays=(location:Location,way?:readonly Vec2[]):LightWays=>({apart:setApart(location),shown:shown(location,way)});
const plans=new WeakMap<Location['roads'],SignalPolePlan>();
/** Where a place's lights stand (once a place: its signals are settled before it is built). */
export function polesOf(location:Location):SignalPolePlan{
  let p=plans.get(location.roads);
  if(!p)plans.set(location.roads,p=planSignalPoles(new TrafficSignals(location).stops,(x,z)=>onRoad(location,x,z),onCrossing(location),lightWays(location)));
  return p;
}
/** From how many of the places a lamp is hidden by it. */
export function hides(view:LightView,u:Upright):number{
  const {light,eyes}=view,t={x:u.normal.z,z:-u.normal.x};
  return eyes.filter(e=>{
    const dx=light.x-e.x,dz=light.z-e.z,down=dx*u.normal.x+dz*u.normal.z;
    if(Math.abs(down)<1e-6)return false;
    const k=((u.x-e.x)*u.normal.x+(u.z-e.z)*u.normal.z)/down;
    if(k<=.02||k>=.995)return false;
    const x=e.x+dx*k-u.x,z=e.z+dz*k-u.z;
    if(Math.abs(x*t.x+z*t.z)>=u.half+LAMP*k)return false;
    return LAMPS.some(y=>{const h=EYE+(y-EYE)*k;return h>u.from-LAMP*k&&h<u.to+LAMP*k});
  }).length;
}
/** Whether an upright near lights (within reach of a view) is in a driver's way of seeing them. */
export const inTheWay=(views:readonly LightView[],u:Upright):boolean=>views.some(v=>Math.hypot(v.light.x-u.x,v.light.z-u.z)<TO+5&&hides(v,u)>0);
/** A light's head and the pole under it, seen from the way its traffic comes (or from behind). */
export const headOf=(p:{x:number;z:number;stop:LiveStop}):Upright=>({x:p.x,z:p.z,half:.17,from:2.07,to:3.03,normal:{x:Math.sin(p.stop.heading),z:-Math.cos(p.stop.heading)}});
/** From this many of the places (2.5 m apart) in one lane something before the near light is in the way: from fewer it goes by. */
const IN_A_LANE=3;
/** Whether an upright hides the near light for a good part of the way in, in any lane. */
export const hidesInALane=(view:LightView,u:Upright):boolean=>view.lanes?.some(eyes=>hides({...view,eyes},u)>=IN_A_LANE)??false;
/** Whether what is put up at `at` as one (a sign and its posts) is before the near light for a good part of the way in, in any lane, or before a far one from the line. */
export const hideTogether=(views:readonly LightView[],at:Vec2,parts:(facing:Vec2)=>readonly Upright[],least=IN_A_LANE):boolean=>views.some(v=>{
  if(Math.hypot(v.light.x-at.x,v.light.z-at.z)>=TO+5)return false;
  const own=parts({x:Math.sin(v.stop.heading),z:-Math.cos(v.stop.heading)});
  return (v.lanes?[v.eyes,...v.lanes]:[v.eyes]).some(eyes=>eyes.filter(e=>own.some(u=>hides({...v,eyes:[e]},u)>0)).length>=(v.lanes?least:1));
});
/** Whether a lamp post at `p` does. */
export const postHidesLight=(views:readonly LightView[],p:Vec2):boolean=>views.some(v=>Math.hypot(v.light.x-p.x,v.light.z-p.z)<TO+5&&
  hidesInALane(v,{x:p.x,z:p.z,half:.09,from:0,to:6,normal:{x:Math.sin(v.stop.heading),z:-Math.cos(v.stop.heading)}}));
