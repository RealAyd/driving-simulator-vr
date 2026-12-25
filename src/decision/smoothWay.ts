import {forwardFromHeading,rightFromHeading,type Location,type Vec2} from '../contracts';
import {Line,bend,fitting,withBollards,type Standing} from '../test/drivable';
import {surfaceAt} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {placeRoutePoints} from './routePoints';
import type {DecisionRoute} from './route';
import {linesOn,Way} from './stopLines';

/**
 * Where mapped roads join with a kink the way followed it, so the car swung out and straight back, 30 degrees each way at Morden 1's
 * traffic lights. Where the road has the room, it goes by there in one easy curve.
 */

/** The way swings out by this much and back by as much, each over REACH metres (radians, 18 degrees), and goes on within half of
 * that of the way it was going. */
const SWING=.314,REACH=7;
/** A roundabout is gone round, out and back: nothing within this of one is touched (metres, from its edge). */
const ROUNDABOUT=22;
/** Before a line nothing is changed (metres), nor where the car stands for a question, this far behind its middle to this far on. */
const LINE=8,BEHIND=8,ONWARD=2.5;
/** How far before the middle of the swing the curve may begin, and how far after it end (metres). */
const ENDS=[5,7,9,12,15,18];
/** It must take this much of the turning away (radians), and be no sharper anywhere than the way was. */
const LESS=.3;
/** Kept from something parked, from a bollard and from a post (metres; or as much as the way kept, where that is less). */
const PARKED=.5,BOLLARD=.46,POST=.34;
/** Turning more than this over 4 m (radians, 30 degrees) the car cuts the corner by up to a metre: this much road on the inside of
 * the way there, or as much as it had (metres). */
const SHARP=.524,INSIDE=1.1;
/** Half the car across, and half its length (metres). */
const HALF=.875,LONG=2.05;
const EVERY=.5;

const turned=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);
/** All the turning a way does from one place on it to another, either way (radians). */
const turning=(way:Line,from:number,to:number)=>{let sum=0;for(let s=from;s<to;s+=1)sum+=Math.abs(turned(way.dir(s),way.dir(Math.min(to,s+1))));return sum};
const sharpest=(way:Line,from:number,to:number)=>{let most=0;for(let s=from;s<=to;s+=EVERY)most=Math.max(most,way.turn(s));return most};

/** The room between the car and something standing by the way from `from` to `to` (metres). */
function gap(way:Line,from:number,to:number,c:Standing[number]):number{
  let least=Infinity;const hw=c.halfWidth??.9,hl=c.halfLength??2.2;
  for(let s=from;s<=to;s+=EVERY){
    const p=way.at(s),dx=c.x-p.x,dz=c.z-p.z;
    if(Math.hypot(dx,dz)>10)continue;
    const f=way.dir(s),r={x:-f.z,z:f.x},h=c.heading===undefined?f:forwardFromHeading(c.heading),e=c.heading===undefined?r:rightFromHeading(c.heading);
    const wide=hl*Math.abs(h.x*r.x+h.z*r.z)+hw*Math.abs(e.x*r.x+e.z*r.z),long=hl*Math.abs(h.x*f.x+h.z*f.z)+hw*Math.abs(e.x*f.x+e.z*f.z);
    least=Math.min(least,Math.hypot(Math.max(0,Math.abs(dx*f.x+dz*f.z)-long-LONG),Math.max(0,Math.abs(dx*r.x+dz*r.z)-wide-HALF)));
  }
  return least;
}

/** The road there is on the inside of the way where it turns sharply from `from` to `to`, looked at no further than INSIDE (metres). */
export function insideRoom(place:Location,way:Line,from:number,to:number):number{
  let least=INSIDE;
  for(let s=from;s<=to;s+=EVERY){
    const by=turned(way.dir(s-2),way.dir(s+2));
    if(Math.abs(by)<=SHARP)continue;
    const p=way.at(s),f=way.dir(s),k=Math.sign(by);
    for(let v=0;v<least;v+=.1)if(surfaceAt(place,p.x-f.z*k*v,p.z+f.x*k*v)?.kind!=='carriageway'){least=v;break}
  }
  return least;
}

/** The middles of the swings out and back on a way (path metres). */
export function swings(way:Line):number[]{
  const out:number[]=[],dirs:Vec2[]=[],k=REACH/EVERY;
  for(let s=0;s<=way.length;s+=EVERY)dirs.push(way.dir(s));
  const swing=(i:number)=>{
    const a=turned(dirs[i-k]!,dirs[i]!),b=turned(dirs[i]!,dirs[i+k]!),least=Math.min(Math.abs(a),Math.abs(b));
    return a*b<0&&least>=SWING&&Math.abs(a+b)<least/2?least:0;
  };
  for(let i=k;i+k<dirs.length;i++){
    if(!swing(i))continue;
    let best=i,j=i;for(;j+k<dirs.length&&j<=i+k&&swing(j);j++)if(swing(j)>swing(best))best=j;
    out.push(best*EVERY);i=j;
  }
  return out;
}

/** The way with its swings out and straight back taken out where the road has the room. `kept`: stretches left as they are (path metres). */
export function withoutSwings(place:Location,path:Vec2[],standing:Standing=[],kept:(way:Line)=>ReadonlyArray<readonly [number,number]>=()=>[]):Vec2[]{
  const first=new Line(path),found=swings(first);
  if(!found.length)return path;
  const rings=drivingView(place).junctions,open=found.filter(s=>{const p=first.at(s);return !rings.some(j=>Math.hypot(j.position.x-p.x,j.position.z-p.z)<j.radius+ROUNDABOUT)});
  if(!open.length)return path;
  const clear=withBollards(place,standing),still=kept(first);
  let now=path,done=Infinity;
  // (From the far end back, so that the path metres before it stay as they were.)
  for(const at of open.reverse()){
    const way=new Line(now),m=way.at(at),near=clear.filter(c=>Math.hypot(c.x-m.x,c.z-m.z)<30),room=fitting(place,way,at,clear);
    let best:Vec2[]|null=null,least=Infinity,from0=0;
    for(const a of ENDS)for(const b of ENDS){
      const from=at-a,to=at+b;
      if(from<8||to>way.length-8||to>done||still.some(([p,q])=>from<q&&to>p))continue;
      const curve=bend(way.at(from),way.dir(from),way.at(to),way.dir(to));
      const next=new Line([...[-7,-6,-5,-4,-3,-2,-1].map(k=>way.at(from+k)),...curve,...[1,2,3,4,5,6,7].map(k=>way.at(to+k))]);
      const turns=turning(next,4,next.length-4);
      if(turns>=least||turns>turning(way,from-3,to+3)-LESS||sharpest(next,3,next.length-3)>sharpest(way,from-4,to+4)+.01)continue;
      if(room(curve)<0||insideRoom(place,next,3,next.length-3)<insideRoom(place,way,from-4,to+4)-.01||near.some(c=>{
        const keep=(c.halfLength??2.2)>=1.2?PARKED:c.halfLength===.17?BOLLARD:POST,has=gap(next,7,next.length-7,c);
        return has<keep&&has<gap(way,from,to,c)-.01;
      }))continue;
      least=turns;from0=from;
      best=[...now.filter((_,i)=>way.cum[i]!<from-.05),...curve,...now.filter((_,i)=>way.cum[i]!>to+.05)];
    }
    if(best){now=best;done=from0}
  }
  return now;
}

/** The way of a route without its swings, as it was before each line and where the car stands for a question. */
export function smoothed(place:Location,path:Vec2[],route:DecisionRoute,standing:Standing=[]):Vec2[]{
  return withoutSwings(place,path,standing,()=>{
    const at=placeRoutePoints(route,path);
    return [...linesOn(place,new Way(path)).map(l=>[l.s-LINE,l.s] as const),
      ...route.challenges.flatMap(c=>Object.values(c.place)).filter(p=>p.pause.kind==='stop').map(p=>{const s=at.get(p.pause.at)!;return [s-BEHIND,s+ONWARD] as const})];
  });
}
