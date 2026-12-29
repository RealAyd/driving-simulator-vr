import type {Location,Vec2} from '../contracts';
import {bend,fitting,Line,MOST,overMiddle,withBollards} from '../test/drivable';
import type {KerbFootprint} from '../world/townscape';
import {roadsNear,sampleRoad} from '../world/roadGeometry';
import type {Steps} from '../world/steps';
import {placeRoutePoints} from './routePoints';
import type {DecisionRoute} from './route';
import {withStops} from './stopLines';

/**
 * Where a question has the car stop before it turns left, it stands in its lane and turns from there, as it is taught: it had moved out
 * for the turn in the last 15 m, to 10 cm from the middle line. Only where the turn from its lane fits the road, no nearer the kerb and
 * no tighter than any the car is planned round.
 */

/** Standing nearer than this to the middle line it is brought in, to at least so far from it (metres). */
const CLEAR=.4;
/** As far from the middle line as it goes before the turn, within these (metres); and less by this much where that does not fit. */
const MOST_IN=.8,LEAST_IN=.6,LESS=.1;
/** Turning left by more than this (radians) within so far of the stop (metres). */
const TURNS=.8,WITHIN=24;
/** Brought in over so much of the way before the stop, the longest that has room beside what is parked (metres); this much across for
 * one along at most. */
const OVER=[30,24,18,14,10,8],STEEPEST=.27;
/** Straight up to the stop and on from it (metres). */
const STRAIGHT=1,FROM=[.5,1,1.5,2,3,4];
/** As near its ends as it goes on along its road (cosine). */
const SAME=.8;

type Parked=ReadonlyArray<Vec2&Partial<KerbFootprint>>;
/** The way with those turns taken from its lane. */
export function*leftsFromLane(place:Location,route:DecisionRoute,way:Vec2[],parked:Parked):Steps<Vec2[]>{
  // (Where the car does stop: at its line, wherever the question's own point is.)
  const app=withStops(place,route,way),stops=app.challenges.flatMap(c=>c.stages.map(st=>c.place[st.id]!.pause)).filter(p=>p.kind==='stop');
  let now=way,standing:Parked|null=null;
  if(!stops.length)return way;
  const points=placeRoutePoints(app,way),all=Line.of(way),from=(l:Line,s:number)=>-overMiddle(place,l.at(s),l.dir(s),-9);
  for(const {at} of stops){
    const s0=points.get(at);if(s0===undefined)continue;
    const p=all.at(s0),d=all.dir(s0);
    if(from(all,s0)>=CLEAR)continue;
    const road=roadsNear(place.roads,p.x,p.z).map(r=>sampleRoad(r,p.x,p.z)).filter(k=>Math.abs(k.direction.x*d.x+k.direction.z*d.z)>.9).sort((a,b)=>a.distance-b.distance)[0];
    if(!road)continue;
    const by=Math.sign(road.direction.x*d.x+road.direction.z*d.z),f={x:road.direction.x*by,z:road.direction.z*by},left={x:f.z,z:-f.x};
    const turned=(s:number)=>{const v=all.dir(s);return Math.atan2(f.z*v.x-f.x*v.z,f.x*v.x+f.z*v.z)};
    let turns=false;for(let on=2;on<=WITHIN&&!turns;on++)turns=turned(s0+on)>TURNS;
    if(!turns)continue;
    // Its place in the lane, as it came along the road.
    let lane=0;for(let s=s0-40;s<=s0;s+=2){const v=all.dir(s),m=from(all,s);if(m<9&&v.x*f.x+v.z*f.z>SAME)lane=Math.max(lane,m)}
    const stood=-overMiddle(place,p,f,-9),clear=standing??=withBollards(place,parked),room=fitting(place,all,s0+6,clear),beside=fitting(place,all,s0-10,clear);
    let made:{before:Vec2[];first:number;curve:Vec2[];last:number}|null=null;
    for(let in_=Math.max(LEAST_IN,Math.min(MOST_IN,lane));in_>=CLEAR-.001&&!made;in_-=LESS){
      yield;
      const across=in_-stood,line=(on:number):Vec2=>({x:p.x+f.x*on+left.x*across,z:p.z+f.z*on+left.z*across});
      // Up to the stop: over to there, and straight for the last of it.
      let up:{before:Vec2[];first:number}|null=null;
      for(const over of OVER){
        const first=s0-STRAIGHT-over;if(first<1)continue;
        const smooth=(t:number)=>t*t*(3-2*t),before:Vec2[]=[];let steep=0,was=0;
        for(let s=first+.5;s<s0-STRAIGHT;s+=.5){
          const q=all.at(s),v=all.dir(s),m=from(all,s),w=smooth((s-first)/over),move=Math.max(0,m<9?in_-m:across)*w;
          steep=Math.max(steep,Math.abs(move-was)/.5);was=move;before.push({x:q.x+v.z*move,z:q.z-v.x*move});
        }
        const end=line(-STRAIGHT);if(steep>STEEPEST||Math.hypot(before.at(-1)!.x-end.x,before.at(-1)!.z-end.z)>.9)continue;
        // (With as much room beside what is parked as any way has: 0.3 m and more.)
        if(beside([...before,end,line(0)])<.3)continue;
        up={before:[...before,end,line(0)],first};break;
      }
      if(!up)continue;
      let best=-1,gentle=Infinity;
      for(const on of FROM)for(let to=on+3;to<=WITHIN;to+=.5){
        if(turned(s0+to)<TURNS)continue;
        for(const full of [1,.87,1.15]){
          const curve=bend(line(on),f,all.at(s0+to),all.dir(s0+to),full),after:Vec2[]=[];for(let k=.6;k<9;k+=.6)after.push(all.at(s0+to+k));
          const whole=new Line([line(-6),line(-3),line(0),...curve,...after]);let turn=0;for(let s=3;s<whole.length-3&&turn<=MOST;s+=.5)turn=Math.max(turn,whole.turn(s));
          if(turn>MOST)continue;
          const wide=room(curve);if(wide<0||wide<best-.001||wide<best+.001&&turn>=gentle)continue;
          best=wide;gentle=turn;made={...up,curve,last:s0+to};
        }
      }
    }
    if(!made)continue;
    const line=new Line(now),shift=nearest(line,all.at(made.first),made.first),end=nearest(line,all.at(made.last),made.last),head:Vec2[]=[],tail:Vec2[]=[];
    now.forEach((q,i)=>{const c=line.cum[i]!;if(c<=shift+.05)head.push(q);else if(c>end+.3)tail.push(q)});
    now=[...head,...made.before,...made.curve,...tail];
  }
  return now;
}
/** Where on a line a point of the way it was made from is, near `s`. */
function nearest(line:Line,p:Vec2,s:number):number{
  let best=s,least=Infinity;for(let k=s-15;k<=s+15;k+=.1){const q=line.at(k),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<least){least=d;best=k}}
  return best;
}
