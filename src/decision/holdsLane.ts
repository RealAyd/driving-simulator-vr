import type {Location,Vec2} from '../contracts';
import {overMiddle} from '../test/drivable';
import type {KerbFootprint} from '../world/townscape';
import {placeRoutePoints} from './routePoints';
import type {DecisionRoute} from './route';
import {Way} from './stopLines';
import type {Steps} from '../world/steps';

/**
 * Where a question has the car stop by something parked, it stands in its lane, as a driver does: behind it, it goes out round it from there;
 * just past it, it is back in by there, as it is by a question on the move. Moving over gently from 35 m before, it stood 10 cm from the middle line, along which it had come for
 * the last 10 m (the owner: "Learner Car on the divider line"); 14 m past a parked car, it was still half a metre over it.
 */

/** What is parked this far on from the stop is what the car goes out for (metres, from its middle; its own side of the way: to its left, or
 * hardly to its right), the way still going much as it did at the stop; and this far back, what it comes in from. */
const NEXT=4,ON=60,BACK=40,LEFT=5.5,RIGHT=1.5,SAME=.8;
/** Already over by this much at the stop, it is held back (metres). */
const OVER=.1;
/** Past something parked it is brought in where it would stand nearer than this to the middle line, or over it (metres). */
const CLEAR=.4;
/** Fully out this far before the two are side by side, and until this far past it (metres); half the car's length. */
const BEFORE=2.5,AFTER=.5,LONG=2.05;
/** Going out or coming in it turns off its way by no more than this (metres across for one along), else it is left as it was. */
const STEEPEST=.27;
/** Straight up to the stop and on from it for so far, that it stands straight (metres). */
const STRAIGHT=1;

type Parked=ReadonlyArray<Vec2&Partial<KerbFootprint>>;
/** The way with those stops held in lane. `plan`: the way as planned past the given parked vehicles. */
export function*holdsLane(place:Location,route:DecisionRoute,way:Vec2[],vehicles:Parked,plan:(vehicles:Parked)=>Steps<Vec2[]>):Steps<Vec2[]>{
  // (The stops first; on the move it goes out round what is ahead as planned, and is only brought in from what it has gone by.)
  const asked=route.challenges.flatMap(c=>c.stages.map(st=>c.place[st.id]!.pause)),stops=[...asked.filter(p=>p.kind==='stop'),...asked.filter(p=>p.kind==='moving')];
  if(!vehicles.length||!stops.length)return way;
  let now=way;const done:number[]=[],points=placeRoutePoints(route,way),all=new Way(way);
  const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
  for(const {at,kind} of stops){
    const s0=points.get(at);if(s0===undefined||done.some(d=>Math.abs(d-s0)<1))continue;done.push(s0);
    const p=all.at(s0),f=all.dir(s0);
    // (What the way itself goes past, the same way on: across the junction where it turns off, it is another road's.)
    const passes=(v:Vec2,on:number)=>{const s=Math.max(0,Math.min(all.length,s0+on)),q=all.at(s),d=all.dir(s);return Math.hypot(v.x-q.x,v.z-q.z)<LEFT&&d.x*f.x+d.z*f.z>SAME};
    const near=vehicles.flatMap(v=>{
      const dx=v.x-p.x,dz=v.z-p.z,on=dx*f.x+dz*f.z,left=dx*f.z-dz*f.x,far=Math.abs(on)-(v.halfLength??2.2)-LONG;
      return far>NEXT&&on<ON&&on>-BACK&&left<LEFT&&left>-RIGHT&&passes(v,on)?[{v,far,ahead:on>0}]:[];
    });
    const next=kind==='stop'?near.filter(q=>q.ahead):[],last=overMiddle(place,p,f,-9)>-CLEAR?near.filter(q=>!q.ahead):[];
    const base=now;
    const holdsAt=function*(some:typeof near):Steps<Vec2[]|null>{
      const without=new Way(yield*plan(vehicles.filter(v=>!some.some(q=>q.v===v))));
      /** The point of the way without them beside a point of the way with them. */
      const beside=(q:Vec2,d:Vec2,s:number)=>{
        let best:Vec2|null=null,least=6;
        for(let k=Math.max(0,s-12);k<=Math.min(without.length,s+12);k+=.5){const w=without.at(k),on=Math.abs((w.x-q.x)*d.x+(w.z-q.z)*d.z),far=Math.hypot(w.x-q.x,w.z-q.z);if(on<.6&&far<least){least=far;best=w}}
        return best;
      };
      const lane=beside(p,f,s0);if(!lane||(p.x-lane.x)*-f.z+(p.z-lane.z)*f.x<OVER)return null;
      const over=Math.hypot(p.x-lane.x,p.z-lane.z);
      /** How far the way is over at a place of it (metres). */
      const across=(s:number)=>{const q=all.at(s),w=beside(q,all.dir(s),s);return w?Math.hypot(q.x-w.x,q.z-w.z):over};
      /** The same, square to it alone (the points are half a metre apart). */
      const aside=(s:number)=>{const q=all.at(s),d=all.dir(s),w=beside(q,d,s);return w?Math.abs((q.x-w.x)*-d.z+(q.z-w.z)*d.x):over};
      /** From the stop, one way or the other, to where the two ways are one. */
      const joins=(by:1|-1)=>{let s=s0;while(s>0&&s<all.length&&Math.abs(s-s0)<=ON&&across(s)>=.02)s+=by;return s};
      const out=some.filter(q=>q.ahead).map(q=>q.far),back=some.filter(q=>!q.ahead).map(q=>q.far);
      const from=s0+STRAIGHT,to=out.length?Math.min(all.length,s0+Math.min(...out)-BEFORE):0,off=back.length?s0-Math.min(...back)+AFTER:0,by=s0-STRAIGHT;
      if(out.length&&(to-from<1||1.5*across(to)/(to-from)>STEEPEST)||back.length&&(by-off<1||1.5*across(off)/(by-off)>STEEPEST))return null;
      const start=back.length?off:joins(-1),end=out.length?to:joins(1),on=all.dir(end);
      // (One again, and before it turns off: round the corner nothing is another.)
      if(!back.length&&aside(start)>=.05||!out.length&&(aside(end)>=.05||on.x*f.x+on.z*f.z<SAME))return null;
      const line=new Way(base),made:Vec2[]=[];let s=0;
      for(const [i,q] of base.entries()){
        const a=base[i-1],long=a?Math.hypot(q.x-a.x,q.z-a.z):0,n=a&&s+long>start&&s<end?Math.max(1,Math.ceil(long)):1;
        for(let k=1;k<=n;k++){
          const u=s+long*k/n,m=k===n?q:line.at(u);
          if(u<=start||u>=end){made.push(m);continue}
          const w=beside(m,line.dir(u),u);if(!w)return null;
          const t=u<s0?back.length?1-smooth((u-off)/(by-off)):0:out.length?smooth((u-from)/(to-from)):0;
          made.push({x:w.x+(m.x-w.x)*t,z:w.z+(m.z-w.z)*t});
        }
        s+=long;
      }
      return made;
    };
    // What is ahead alone; what is behind only if it does not yet stand clear.
    for(const some of !last.length?[next]:!next.length?[last]:[next,[...next,...last],last]){
      const held=some.length?yield*holdsAt(some):null;if(!held)continue;
      now=held;if(overMiddle(place,new Way(held).at(s0),f,-9)<=-CLEAR)break;
    }
  }
  return now;
}
