import type {Location,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth} from '../world/roadGeometry';
import type {Route,RouteStep} from '../test/route';
import type {RingWay} from './plan';
import {signalOffAt} from './signalOff';

/** A turn the car makes at a junction on its way, and where its signal can be on for it (path metres). */
export interface WayTurn{
  side:'left'|'right';
  /** The junction. */
  at:number;
  /** How far round it goes (radians). */
  by:number;
  /** A turn off the straighter way, where the directions say to go straight on. */
  unsaid?:boolean;
  /** On from here, in good time and past whatever is in the way of it; off here, the turn done. */
  from:number;to:number;
}

/** The signal is on this long before the turn, and no nearer than this where there is room (seconds at the road's limit; metres). */
const GOOD_TIME=4,GOOD_ROOM=50;
/** The way before and after a junction is compared this far each side of it (metres); a road that goes on less far round than this is not
 * a turn, nor the same street, or a way on past another at a mini-roundabout, bending no further than this (radians). */
const EACH_SIDE=20,TURNS=.7,SAME_STREET=1.2;
/** One that turns this far within so many metres is a turn, though the way bent the other way just before or after it (radians, metres). */
const SHARP=1.2,WITHIN=20;
/** Where the directions say to go straight on (or nothing), a way this far round, with another this much straighter that the car leaves, is
 * a turn (radians); the ways out are those this near the junction, looked at this far along them (metres). */
const LEAVES=.9,STRAIGHTER=.35,AT_JUNCTION=9,ALONG=15;
/** Shortly before a roundabout, only one that turns further than this has a signal of its own, and the roundabout's comes after it (radians). */
const BEFORE_RING=.78;
/** At a roundabout the car's signal is its way round it (runner.ts): the planner's turns this near it are part of that (metres). */
const BY_RING=15;
/** A side road opens on to the way where its end is this near it (metres), at more than this to it (radians); one this near the turn
 * is the turn's own junction (metres). */
const OPENS=4.5,ACROSS=.6,OWN_JUNCTION=10;
/** The way comes by a turn's junction this near it (metres). */
const NEAR=25;
/** Leaving a junction out costs as much as being this far astray (metres). */
const LEFT_OUT=1000;
/** A junction no further past the end of the bend before it than this is part of that turn (metres). */
const ONE_BEND=2;
/** A signal that would last past the next turn, the other way, is off this far before it (metres). */
const JUST_BEFORE=6;
/** Off by here past the junction where the way has no plain end of a bend (metres). */
const OFF_BY=15;

/** The turns of a way: wherever it goes from one road into another by a turn (`planned`: its roads and the directions said), but for
 * roundabouts, bends that nobody would signal for and junctions in two halves, where the car ends up going the same way. */
export function wayTurns(place:Location,path:readonly Vec2[],planned:Pick<Route,'steps'|'legs'>,rings:ReadonlyArray<Pick<RingWay,'on'|'off'|'approach'|'signal'>>=[]):WayTurn[]{
  if(path.length<2)return [];
  const s=[0];for(let i=1;i<path.length;i++)s.push(s[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  const index=(d:number)=>{let a=1,b=s.length-1;while(a<b){const m=(a+b)>>1;if(s[m]!<d)a=m+1;else b=m}return a};
  const at=(d:number):Vec2=>{const v=Math.max(0,Math.min(s.at(-1)!,d)),k=index(v),p=path[k-1]!,q=path[k]!,t=(v-s[k-1]!)/(s[k]!-s[k-1]!||1);return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t}};
  const heading=(d:number)=>{const a=at(d-1),b=at(d+1);return Math.atan2(b.x-a.x,a.z-b.z)},wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
  /** How far round it goes between the two, to the right (radians; all the way round a mini-roundabout is right, not left). */
  const round=(from:number,to:number)=>{const a=Math.max(1,from),b=Math.min(s.at(-1)!-1,to);let all=0,was=heading(a);for(let d=a+1;d<=b;d++){const now=heading(d);all+=wrap(now-was);was=now}return all};
  /** The last side road on that side passed between the two, and where the car is past its mouth. */
  const pastOpening=(from:number,to:number,side:'left'|'right')=>{
    let past=from;const a=index(Math.max(0,from)),b=index(Math.max(0,to));if(b<=a)return past;
    const some=path.slice(a,b+1),x0=Math.min(...some.map(p=>p.x))-OPENS,x1=Math.max(...some.map(p=>p.x))+OPENS,z0=Math.min(...some.map(p=>p.z))-OPENS,z1=Math.max(...some.map(p=>p.z))+OPENS;
    for(const o of place.roads)for(const [e,f] of [[o.centreline[0]!,o.centreline[1]!],[o.centreline.at(-1)!,o.centreline.at(-2)!]] as const){
      if(e.x<x0||e.x>x1||e.z<z0||e.z>z1)continue;
      let best=OPENS,k=-1;some.forEach((p,i)=>{const d=Math.hypot(p.x-e.x,p.z-e.z);if(d<best){best=d;k=a+i}});
      if(k<0||s[k]!>to)continue;
      const w=wrap(Math.atan2(f.x-e.x,e.z-f.z)-heading(s[k]!));
      if(Math.abs(w)>ACROSS&&Math.abs(w)<Math.PI-ACROSS&&(w>0?'right':'left')===side)past=Math.max(past,s[k]!+roadHalfWidth(o));
    }
    return past;
  };
  /** Whether another way out of a junction is straighter on than the car's, `by` round to that side. */
  const leavesStraighter=(j:Junction,here:number,by:number)=>{
    const came=heading(here-EACH_SIDE);
    return place.roads.some(o=>{
      // (A drive or a car park straight on is no reason to signal for the bend of a street.)
      if(o.level!==j.from.road.level||o.id.startsWith('service-')&&!j.from.road.id.startsWith('service-'))return false;
      const L=o.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-o.centreline[i]!.x,p.z-o.centreline[i]!.z),0);
      const along=o===j.from.road?j.along:nearestAlong(o.centreline,j.at,AT_JUNCTION);
      return along!==null&&([1,-1] as const).some(dir=>{
        if(o===j.from.road&&dir!==j.from.dir||o===j.to.road&&dir===j.to.dir||o.oneway&&dir<0||(dir>0?L-along:along)<ALONG/2)return false;
        const a=pointAtAlong(o,along),b=pointAtAlong(o,Math.max(0,Math.min(L,along+dir*ALONG)));
        return Math.abs(wrap(Math.atan2(b.x-a.x,a.z-b.z)-came))<by-STRAIGHTER;
      });
    });
  };
  const out:WayTurn[]=[],junctions=junctionsOf(planned),passed=placesOf(junctions,path,s);
  for(const [k,j] of junctions.entries()){
    const here=passed[k];
    if(here===undefined||rings.some(r=>here>r.on-BY_RING&&here<r.off+BY_RING))continue;
    const all=round(here-EACH_SIDE,here+EACH_SIDE),said=j.step&&j.step.turn!=='ahead'?j.step.turn:null,side=said??(all>0?'right':'left'),to1=side==='right'?1:-1;
    let sharp=0;if(said)for(let d=here-WITHIN*.75;d<=here-WITHIN*.25;d++)sharp=Math.max(sharp,round(d,d+WITHIN)*to1);
    const by=sharp>=SHARP?Math.max(sharp,all*to1):all*to1,st={kind:j.step?.kind,turn:side,exit:j.step?.exit},named=!!j.from.road.name&&j.from.road.name===j.to.road.name;
    if(said?by<TURNS||st.kind!=='lights'&&st.kind!=='roundabout'&&by<SAME_STREET&&named&&!leavesStraighter(j,here,by):by<LEAVES||named||st.kind==='roundabout'||!leavesStraighter(j,here,by))continue;
    // (A slight one with the signal for a roundabout on already.)
    if(by<BEFORE_RING&&rings.some(r=>r.approach&&here>=r.signal&&here<r.on))continue;
    // (Left at a mini-roundabout past another way out on the left: a signal on the way in would point into that one.)
    if(st.kind==='roundabout'&&st.turn==='left'&&(st.exit??1)>1&&by<SAME_STREET)continue;
    const to=Math.max(here,signalOffAt(at,here-5,here,st.turn)??here+OFF_BY),same=out.at(-1);
    // (Two junctions in one bend, as of a road in two halves: one turn.)
    if(same&&same.side===st.turn&&here<=same.to+ONE_BEND){same.to=Math.max(same.to,to);same.by=Math.max(same.by,by);continue}
    // (Straight into one the other way: where the last one's signal would outlast it, this one's comes on just before it, not after. Brentwood 6, round a mini-roundabout and left.)
    if(same&&same.side!==st.turn&&same.to>here)same.to=Math.max(same.at,here-JUST_BEFORE);
    const before=Math.max(0,...out.map(t=>t.to),...rings.filter(r=>r.off<here).map(r=>r.off));
    const good=here-Math.max(GOOD_ROOM,GOOD_TIME*(j.from.road.speedLimitMph??30)*.447);
    out.push({side:st.turn,at:here,by,...said?{}:{unsaid:true},from:Math.min(here,pastOpening(Math.max(before,good),here-OWN_JUNCTION,st.turn)),to});
  }
  return out;
}

/** Where the way goes from one road into another. */
interface Junction{at:Vec2;/** By the roads, from the start; on the first road (metres). */distance:number;along:number;from:Route['legs'][number];to:Route['legs'][number];step?:RouteStep|undefined}
function junctionsOf({steps,legs}:Pick<Route,'steps'|'legs'>):Junction[]{
  let distance=0;
  return legs.slice(0,-1).flatMap((from,i)=>{
    const to=legs[i+1]!;distance+=Math.abs(from.to-from.from);
    if(to.road===from.road)return [];
    const {x,z}=pointAtAlong(from.road,from.to);
    return [{at:{x,z},distance,along:from.to,from,to,step:steps.find(q=>Math.abs(q.distance-distance)<1&&q.from.road===from.road&&q.to.road===to.road)}];
  });
}

/** How far along a line it comes nearest a point; null: no nearer than `most` (metres). */
function nearestAlong(line:readonly Vec2[],p:Vec2,most:number):number|null{
  let best=most,at:number|null=null,run=0;
  for(let i=1;i<line.length;i++){
    const a=line[i-1]!,b=line[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l))):0,d=Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z);
    if(d<best){best=d;at=run+l*t}
    run+=l;
  }
  return at;
}

/**
 * Where on the way each junction is (path metres; undefined: the way does not come by it). A junction can be passed more than once,
 * so all of them are placed together: in order, and as far on from one another as by the roads. (Each by itself, the nearest place was at
 * times on a later pass, where the car cuts the corner closer, and every turn between was missed. Guildford 1, Old Farm Road.)
 */
function placesOf(steps:readonly Junction[],path:readonly Vec2[],s:readonly number[]):Array<number|undefined>{
  type Place={step:number;at:number;cost:number;from:Place|null};
  const places:Place[]=[],start:Place={step:-1,at:0,cost:0,from:null};
  for(const [step,st] of steps.entries()){
    const far=path.map(p=>Math.hypot(p.x-st.at.x,p.z-st.at.z)),here:Place[]=[];
    for(const [j,d] of far.entries()){
      if(d>=NEAR||d>(far[j-1]??Infinity)||d>=(far[j+1]??Infinity))continue;
      let best:Place|null=null;
      for(const p of [start,...places]){
        if(p.at>s[j]!+1)continue;
        const cost=p.cost+d+Math.abs(s[j]!-p.at-(st.distance-(steps[p.step]?.distance??0)))+LEFT_OUT*(step-p.step-1);
        if(!best||cost<best.cost)best={step,at:s[j]!,cost,from:p};
      }
      if(best)here.push(best);
    }
    places.push(...here);
  }
  const out=steps.map(():number|undefined=>undefined),whole=(p:Place)=>p.cost+LEFT_OUT*(steps.length-1-p.step);
  for(let p:Place|null=[start,...places].reduce((a,b)=>whole(b)<whole(a)?b:a);p&&p.step>=0;p=p.from)out[p.step]=p.at;
  return out;
}
