import type {Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {placeRoutePoints} from './routePoints';
import type {DecisionRoute} from './route';
import {Way} from './stopLines';

/**
 * Where a question has the car stop behind something parked, it stays in its lane as far as there and goes out round it from there, as a
 * driver does. Moving over gently from 35 m before, it stood 10 cm from the middle line, along which it had come for the last 10 m (the owner:
 * "Learner Car on the divider line").
 */

/** What is parked this far on from the stop is what the car goes out for (metres, from its middle; its own side of the way: to its left, or
 * hardly to its right), the way still going much as it did at the stop. */
const NEXT=4,ON=60,LEFT=5.5,RIGHT=1.5,SAME=.8;
/** Already over by this much at the stop, it is held back (metres). */
const OVER=.1;
/** Fully out this far before the two are side by side (metres); half the car's length. */
const BEFORE=2.5,LONG=2.05;
/** Going out from the stop it turns off its lane by no more than this (metres across for one along), else it is left as it was. */
const STEEPEST=.27;
/** Straight on from the stop for so far, that it stands straight (metres). */
const STRAIGHT=1;

type Parked=ReadonlyArray<Vec2&Partial<KerbFootprint>>;
/** The way with those stops held in lane. `plan`: the way as planned past the given parked vehicles. */
export function holdsLane(route:DecisionRoute,way:Vec2[],vehicles:Parked,plan:(vehicles:Parked)=>Vec2[]):Vec2[]{
  const stops=route.challenges.flatMap(c=>c.stages.map(st=>c.place[st.id]!.pause).filter(p=>p.kind==='stop').map(p=>p.at));
  if(!vehicles.length||!stops.length)return way;
  let now=way;const done:number[]=[],points=placeRoutePoints(route,way);
  for(const at of stops){
    const s0=points.get(at);if(s0===undefined||done.some(d=>Math.abs(d-s0)<1))continue;done.push(s0);
    const all=new Way(way),p=all.at(s0),f=all.dir(s0);
    // (What the way itself goes past, the same way on: across the junction where it turns off, it is another road's.)
    const passes=(v:Vec2,on:number)=>{const s=Math.min(all.length,s0+on),q=all.at(s),d=all.dir(s);return Math.hypot(v.x-q.x,v.z-q.z)<LEFT&&d.x*f.x+d.z*f.z>SAME};
    const next=vehicles.flatMap(v=>{const dx=v.x-p.x,dz=v.z-p.z,on=dx*f.x+dz*f.z,left=dx*f.z-dz*f.x,far=on-(v.halfLength??2.2)-LONG;return far>NEXT&&on<ON&&left<LEFT&&left>-RIGHT&&passes(v,on)?[{v,far}]:[]});
    if(!next.length)continue;
    const plain=plan(vehicles.filter(v=>!next.some(q=>q.v===v))),without=new Way(plain);
    /** The point of the way without them beside a point of the way with them. */
    const beside=(q:Vec2,d:Vec2,s:number)=>{
      let best:Vec2|null=null,least=6;
      for(let k=Math.max(0,s-12);k<=Math.min(without.length,s+12);k+=.5){const w=without.at(k),on=Math.abs((w.x-q.x)*d.x+(w.z-q.z)*d.z),far=Math.hypot(w.x-q.x,w.z-q.z);if(on<.6&&far<least){least=far;best=w}}
      return best;
    };
    const lane=beside(p,f,s0);if(!lane)continue;
    const over=(p.x-lane.x)*-f.z+(p.z-lane.z)*f.x;
    if(over<OVER)continue;
    const from=s0+STRAIGHT,to=s0+Math.min(...next.map(q=>q.far))-BEFORE,wide=new Way(way).at(Math.min(all.length,to)),d=all.dir(to),then=beside(wide,d,to);
    const across=then?Math.hypot(wide.x-then.x,wide.z-then.z):over;
    if(to-from<1||1.5*across/(to-from)>STEEPEST)continue;
    const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)},line=new Way(now),out:Vec2[]=[];let s=0,off=false;
    // (Back as far as the two ways are one.)
    let start=s0;while(start>0){const q=all.at(start),w=beside(q,all.dir(start),start);if(!w||Math.hypot(w.x-q.x,w.z-q.z)<.02)break;start-=1;if(s0-start>ON)break}
    now.forEach((q,i)=>{
      const a=now[i-1],long=a?Math.hypot(q.x-a.x,q.z-a.z):0,n=a&&s+long>start&&s<to?Math.max(1,Math.ceil(long/1)):1;
      for(let k=1;k<=n;k++){
        const u=s+long*k/n,m=k===n?q:line.at(u);
        if(u<=start||u>=to){out.push(m);continue}
        const w=beside(m,line.dir(u),u);if(!w){off=true;out.push(m);continue}
        const t=smooth((u-from)/(to-from));out.push({x:w.x+(m.x-w.x)*t,z:w.z+(m.z-w.z)*t});
      }
      s+=long;
    });
    if(!off)now=out;
  }
  return now;
}
