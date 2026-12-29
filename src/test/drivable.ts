import {forwardFromHeading,rightFromHeading,type Location,type Vec2} from '../contracts';
import {dividerOf} from '../world/roadLanes';
import {nearRoad,roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {layoutRoundabouts} from '../world/roundaboutLayout';
import type {KerbFootprint} from '../world/townscape';

/**
 * The way made one the learner's car can go: where it turns more sharply than the car goes round (on to a mini-roundabout and off
 * it, a corner on the map), a curve in its place, as short as fits the road. The car's steering looks ahead, so it ran inside such
 * a corner, 0.7 m over the kerb at Brentwood 1's Ingrave mini-roundabout, though the way itself was clear of it.
 */

/** Turning this much (radians) over SPAN metres of the way is as tight as the car goes round (4.7 m, its middle: 0.85), with a little
 * for how a way is drawn. */
export const SPAN=4,MOST=.95;
/** The most it may turn (radians) over any 2 m. A curve no tighter than that over SPAN metres but sharper for a moment had the
 * steering take it for a corner it cannot follow, and cut across the next bend too: 1.6 m off its way, going straight from round a
 * mini-roundabout into the way off it (West Wickham 3, Station Road; Gateshead 1, Knightside Gardens). */
const PINCH=.55;
/** Half the car across and what is looked at of its length (metres); the room it keeps from a kerb, the first of these that fits;
 * from something parked, and from a post or bollard. */
const HALF=.875,LONG=1.62,ROOM=[.32,.15,.02],PARKED=.45,POST=.32,BOLLARD=.17;
/** How far before the corner a curve leaves the way and how far after it is back on it (metres), and how full it is beside the arc
 * of a circle. */
const REACH=[1.5,2.5,3.5,4.5,5.5,7,8.5,10],FULL=[1,.87,1.15];
/** From a mini-roundabout's painted disc (metres, from its edge to the car's middle), where the way kept as much. */
const DISC=2.3;
/** Along a road, within 20 degrees (cosine), the car keeps to its own side: over the middle line no more than this beyond what the
 * way was (metres). */
const ALONG=.94,LINE=.03;
const EVERY=.6;

const WINDOWS=REACH.flatMap(a=>REACH.map(b=>[a,b] as const)).sort((p,q)=>p[0]+p[1]-q[0]-q[1]||Math.abs(p[0]-p[1])-Math.abs(q[0]-q[1]));

/** A way, and how sharply it turns. */
export class Line{
  readonly cum:number[]=[0];
  constructor(readonly path:readonly Vec2[]){for(let i=1;i<path.length;i++)this.cum.push(this.cum[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z))}
  get length(){return this.cum.at(-1)!}
  /** A way's own line, measured once: one stage of planning after another asks about the same way. */
  static of(path:readonly Vec2[]):Line{let l=lineOf.get(path);if(!l)lineOf.set(path,l=new Line(path));return l}
  /** The piece last asked about: the next place is mostly on it too. */
  private last=0;
  at(s:number):Vec2{
    const {cum,path}=this,v=Math.max(0,Math.min(this.length,s));let a=this.last,b=cum.length-1;
    if(!(cum[a]!<=v&&(a+1>=b||cum[a+1]!>v))){a=0;while(b-a>1){const m=(a+b)>>1;if(cum[m]!<=v)a=m;else b=m}this.last=a}
    const c=Math.min(a+1,cum.length-1),p=path[a]!,q=path[c]!,t=(v-cum[a]!)/((cum[c]!-cum[a]!)||1);
    return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
  }
  /** Which way it goes, over the 1.6 m round a place on it. (Kept for every half metre: how much it turns there is asked again and again.) */
  dir(s:number):Vec2{
    const k=s*2;
    return Number.isInteger(k)&&k>=0?this.halves[k]??=this.way(s):this.way(s);
  }
  private readonly halves:Vec2[]=[];
  private way(s:number):Vec2{const a=this.at(s-.8),b=this.at(s+.8),l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:(b.x-a.x)/l,z:(b.z-a.z)/l}}
  /** Whether it is so nearly straight there that it needs no measuring: well under MOST by `turn` (0.6 and 0.4 radians, by their cosines). */
  straight(s:number):boolean{
    const a=this.dir(s-SPAN/2),b=this.dir(s+SPAN/2),c=this.dir(s-1),d=this.dir(s+1);
    return a.x*b.x+a.z*b.z>.8254&&c.x*d.x+c.z*d.z>.9211;
  }
  /** How much it turns over the SPAN metres round a place on it (radians, either way); or over the sharpest 2 m of them, as much as
   * MOST is where that is PINCH. */
  turn(s:number):number{return Math.max(between(this.dir(s-SPAN/2),this.dir(s+SPAN/2)),between(this.dir(s-1),this.dir(s+1))*MOST/PINCH)}
}
const lineOf=new WeakMap<readonly Vec2[],Line>();
export const between=(a:Vec2,b:Vec2)=>Math.abs(Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z));

export type Standing=ReadonlyArray<Vec2&Partial<KerbFootprint>>;
/** What is parked or put up, and the bollards of the islands. */
export const withBollards=(place:Location,standing:Standing):Standing=>[...standing,...layoutRoundabouts(place).bollards.map(b=>({...b.at,halfWidth:BOLLARD,halfLength:BOLLARD}))];
/** The way with a curve the car can drive in place of each corner too sharp for it; the same way where it has none. `standing`: what
 * is parked or put up on the road and beside it. */
export function drivable(place:Location,path:Vec2[],standing:Standing=[]):Vec2[]{
  let way=path,line=Line.of(way),clear:Standing|null=null;
  for(let s=SPAN;s<line.length-SPAN;s+=.5){
    if(line.straight(s)||line.turn(s)<=MOST)continue;
    // (The sharpest of it.)
    let at=s;for(let k=s;k<=s+SPAN&&k<line.length-SPAN;k+=.5)if(line.turn(k)>line.turn(at))at=k;
    clear??=withBollards(place,standing);
    const eased=ease(place,line,at,clear);
    if(eased){
      const before:Vec2[]=[],after:Vec2[]=[];
      way.forEach((p,i)=>{const c=line.cum[i]!;if(c<eased.from-.05)before.push(p);else if(c>eased.to+.05)after.push(p)});
      way=[...before,...eased.curve,...after];line=Line.of(way);
      s=Math.max(s,eased.from+eased.long-SPAN);
    }else s=at+SPAN;
  }
  return way;
}

/** How far (metres) a car going along a road, its middle at `p` and heading along `f`, is over the line between the two ways or the hatched
 * island there; nothing where it goes across, or where no line is. With `least` below 0, less than nothing is how far it is from it. */
export function overMiddle(place:Location,p:Vec2,f:Vec2,least=0):number{
  let most=least;
  for(const road of roadsNear(place.roads,p.x,p.z)){
    if(road.oneway||road.lanes.count<2||!nearRoad(road,p.x,p.z,roadHalfWidth(road)+.001))continue;
    const s=sampleRoad(road,p.x,p.z),same=s.direction.x*f.x+s.direction.z*f.z;
    if(s.distance>roadHalfWidth(road)||Math.abs(same)<ALONG)continue;
    const island=layoutRoundabouts(place).splitters.find(q=>q.road===road&&(s.along-q.noseAlong)*(s.along-q.tailAlong)<=0);
    most=Math.max(most,Math.sign(same)*(s.lateral+dividerOf(road))+HALF+(island?island.width/2*(1-(s.along-island.noseAlong)/(island.tailAlong-island.noseAlong)):0));
  }
  return most;
}

/** The curve from `p`, going along `u`, to `q`, going along `v`: `full` times as full as the arc of a circle through the same turn. */
export function bend(p:Vec2,u:Vec2,q:Vec2,v:Vec2,full=1):Vec2[]{
  const d=Math.hypot(q.x-p.x,q.z-p.z),angle=Math.max(.2,Math.min(2.9,between(u,v)));
  const h=d*full*2/3*Math.tan(angle/4)/Math.sin(angle/2),n=Math.max(4,Math.ceil(d/EVERY)),c1={x:p.x+u.x*h,z:p.z+u.z*h},c2={x:q.x-v.x*h,z:q.z-v.z*h};
  return Array.from({length:n+1},(_,k)=>{const t=k/n,w=1-t,A=w*w*w,B=3*w*w*t,C=3*w*t*t,D=t*t*t;return {x:A*p.x+B*c1.x+C*c2.x+D*q.x,z:A*p.z+B*c1.z+C*c2.z+D*q.z}});
}

interface Curve{from:number;to:number;curve:Vec2[];turn:number;long:number}
/** What tells the room a curve near `at` has beside it, of ROOM; -1: it does not fit the road. */
export function fitting(place:Location,line:Line,at:number,clear:Standing):(curve:readonly Vec2[])=>number{
  const onRoad=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
  const m=line.at(at),near=clear.filter(c=>Math.hypot(c.x-m.x,c.z-m.z)<16),discs=drivingView(place).junctions.filter(r=>r.discDiameter>0&&Math.hypot(r.position.x-m.x,r.position.z-m.z)<r.radius+14).map(r=>{
    let least=Infinity;for(let s=at-14;s<=at+14;s+=1){const p=line.at(s);least=Math.min(least,Math.hypot(p.x-r.position.x,p.z-r.position.z))}
    return {at:r.position,keep:Math.min(least,r.discDiameter/2+DISC)-.1};
  });
  // (A yard or a car park has no carriageway to keep to: there it stays by the way as it was.)
  let yard=false;for(let s=at-6;s<=at+6;s+=2){const p=line.at(s);yard||=!onRoad(p.x,p.z)}
  // (The way itself may be over the middle line hereabouts, out round something parked.)
  let was=0;for(let s=at-12;s<=at+12;s+=1)was=Math.max(was,overMiddle(place,line.at(s),line.dir(s)));
  return (curve:readonly Vec2[]):number=>{
    let k=0;
    for(let i=0;i<curve.length;i++){
      const p=curve[i]!,a=curve[Math.max(0,i-1)]!,b=curve[Math.min(curve.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,f={x:(b.x-a.x)/l,z:(b.z-a.z)/l},r={x:-f.z,z:f.x};
      if(discs.some(d=>Math.hypot(p.x-d.at.x,p.z-d.at.z)<d.keep))return -1;
      for(const c of near){
        const dx=c.x-p.x,dz=c.z-p.z,h=c.heading===undefined?f:forwardFromHeading(c.heading),e=c.heading===undefined?r:rightFromHeading(c.heading),hw=c.halfWidth??.9,hl=c.halfLength??2.2,keep=hl<1.2?POST:PARKED;
        const wide=hl*Math.abs(h.x*r.x+h.z*r.z)+hw*Math.abs(e.x*r.x+e.z*r.z),long=hl*Math.abs(h.x*f.x+h.z*f.z)+hw*Math.abs(e.x*f.x+e.z*f.z),gap=Math.abs(dx*r.x+dz*r.z)-wide-HALF;
        if(Math.abs(dx*f.x+dz*f.z)<=long+LONG+.4)while(k<ROOM.length&&gap<Math.min(ROOM[k]!,keep))k++;
      }
      if(yard){let off=Infinity;for(let s=at-10;s<=at+10;s+=1){const q=line.at(s);off=Math.min(off,Math.hypot(q.x-p.x,q.z-p.z))}if(off>1.5)return -1}
      else for(const u of [-LONG,0,LONG])for(const side of [-1,1])while(k<ROOM.length&&!onRoad(p.x+f.x*u+r.x*side*(HALF+ROOM[k]!),p.z+f.z*u+r.z*side*(HALF+ROOM[k]!)))k++;
      if(k===ROOM.length||overMiddle(place,p,f)>was+LINE)return -1;
    }
    return ROOM[k]!;
  };
}

/** A curve for the corner at `at`: the shortest that turns no more than the car goes round and fits the road, with as much room as
 * there is; or where none does, the gentlest that stays on the road, if gentler than the corner by a good deal. */
function ease(place:Location,line:Line,at:number,clear:Standing):Curve|null{
  const room=fitting(place,line,at,clear);
  let best:Curve|null=null,most=-1;const tighter:Curve[]=[];
  for(const [a,b] of WINDOWS){
    const from=at-a,to=at+b;
    if(from<.5||to>line.length-.5)continue;
    const p=line.at(from),q=line.at(to),u=line.dir(from),v=line.dir(to);
    for(const full of FULL){
      const curve=bend(p,u,q,v,full);
      // (With the way before it and after it, whose own turning counts too.)
      const all=new Line([...[-6,-5,-4,-3,-2,-1].map(k=>line.at(from+k)),...curve,...[1,2,3,4,5,6].map(k=>line.at(to+k))]);
      let turn=0;for(let s=4;s<=all.length-4;s+=.5)turn=Math.max(turn,all.turn(s));
      const c={from,to,curve,turn,long:all.length-12};
      if(turn>MOST){tighter.push(c);continue}
      const has=room(curve);
      if(has>most){most=has;best=c}
      if(most===ROOM[0])return best;
    }
  }
  if(best)return best;
  const now=line.turn(at);
  return tighter.filter(c=>c.turn<now-.2).sort((a,b)=>a.turn-b.turn).find(c=>room(c.curve)>=0)??null;
}
