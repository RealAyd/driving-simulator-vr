import type {Location,Vec2} from '../contracts';
import type {KerbFootprint} from '../world/townscape';
import {forwardFromHeading,rightFromHeading} from '../contracts';
import {surfaceAt} from '../world/roadGeometry';
import {drivable,Line,MOST} from '../test/drivable';
import {placeRoutePoints} from './routePoints';
import type {ChallengeDef,DecisionRoute,RouteActor} from './route';
import {AT_END,openingAfter,shortOf,waitAt,Way,type Opening} from './stopLines';

/**
 * Right turns the learner waits for, driven as they are taught: straight on along the car's own side, with room for whoever comes the
 * other way, until its front is about level with the side road, then round. As planned, some ways drifted over the middle from 7 m
 * before the opening, or left the oncoming car no room, so the car waited that far back (stopLines.ts). Only those are redrawn.
 */

/** A turn waited for nearer the opening than this is left as it is (metres short of level). */
const NEAR=3;
/** Half the car across and its length (metres); kept from the middle of the road, from a kerb, from something parked, and from the
 * road user it waits for. */
const HALF=.875,LONG=2.05,MIDDLE=.15,KERB=.25,PARKED=.45,ROOM=.55;
/** The curve's radius (metres; the tightest the car is planned round is 4.7), and the shorter ones tried after it. */
const RADII=[5.6,5.2,4.8];
/** Back on itself by more than this (radians, 100 degrees), a turn begins the sooner the wider it is: a shorter one first there. */
const SHARP=1.745,SHARP_RADII=[5.1,5.6,4.8];
/** Moved across to its line at this much for each metre, over this much of the way before the turn at most (metres). */
const EASE=1/14,APPROACH=34;
const STEP=.5;

const cross=(a:Vec2,b:Vec2)=>a.x*b.z-a.z*b.x,dot=(a:Vec2,b:Vec2)=>a.x*b.x+a.z*b.z;

/** How far right of the middle of the car's road (`o.at`, along `o.dir`) the nearest side of a road user coming the other way is. */
function oncoming(o:Opening,users:readonly RouteActor[]):number{
  let least=Infinity;const right={x:-o.dir.z,z:o.dir.x};
  for(const u of users){
    if(u.kind==='pedestrian'||u.kind==='bus')continue;
    const way=new Way(u.path),half=u.kind==='cyclist'?.35:.9;
    for(let s=0;s<=way.length;s+=.7){
      const p=way.at(s),d={x:p.x-o.at.x,z:p.z-o.at.z},on=dot(d,o.dir);
      if(on>-14&&on<-.5&&dot(way.dir(s),o.dir)<-.9)least=Math.min(least,dot(d,right)-half);
    }
  }
  return least;
}

function redrawn(place:Location,way:Way,o:Opening,users:readonly RouteActor[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>):Vec2[]|null{
  const right={x:-o.dir.z,z:o.dir.x},line=(on:number,across:number):Vec2=>({x:o.at.x+o.dir.x*on+right.x*across,z:o.at.z+o.dir.z*on+right.z*across});
  // The way out of the turn: from where it is straight on along the side road.
  let out=o.s+5;while(out<o.s+16&&Math.abs(Math.asin(Math.max(-1,Math.min(1,cross(way.dir(out),way.dir(out+4))))))>.06)out+=STEP;
  const into=way.dir(out),end=way.at(out),turn=Math.atan2(cross(o.dir,into),dot(o.dir,into));
  if(turn<.8||turn>2.4)return null;
  const fits=(p:Vec2,f:Vec2)=>{
    const r={x:-f.z,z:f.x};
    for(const u of [-LONG*.8,0,LONG*.8])for(const v of [-HALF-KERB,0,HALF])if(surfaceAt(place,p.x+f.x*u+r.x*v,p.z+f.z*u+r.z*v)?.kind!=='carriageway')return false;
    return parked.every(c=>{
      const dx=c.x-p.x,dz=c.z-p.z;if(Math.hypot(dx,dz)>9)return true;
      const h=c.heading===undefined?f:forwardFromHeading(c.heading),s=c.heading===undefined?r:rightFromHeading(c.heading),hw=c.halfWidth??.9,hl=c.halfLength??2.2;
      const wide=hl*Math.abs(dot(h,r))+hw*Math.abs(dot(s,r)),long=hl*Math.abs(dot(h,f))+hw*Math.abs(dot(s,f));
      return Math.abs(dx*f.x+dz*f.z)>long+LONG||Math.abs(dx*r.x+dz*r.z)>wide+HALF+PARKED;
    });
  };
  const wanted=Math.min(o.side-MIDDLE,oncoming(o,users)-ROOM)-HALF;
  const now=way.at(o.s-10),had=dot({x:now.x-o.at.x,z:now.z-o.at.z},right);
  for(let across=Math.min(wanted,had);across<=wanted+.75;across+=.15)for(const radius of turn>SHARP?SHARP_RADII:RADII){
    // Where the car's line and the way out meet, and the curve between them.
    const p=line(0,across),den=cross(o.dir,into),u=cross({x:end.x-p.x,z:end.z-p.z},into)/den,meet=line(u,across),t=radius*Math.tan(turn/2);
    const rest=dot({x:end.x-meet.x,z:end.z-meet.z},into);
    let join=out;
    if(rest<t){join=out+(t-rest)+.5;const q=way.at(join),off=Math.abs(cross({x:q.x-meet.x,z:q.z-meet.z},into));if(off>.35)continue}
    const from=line(u-t,across),curve:Vec2[]=[],n=Math.ceil(radius*turn/1.2),centre={x:from.x+right.x*radius,z:from.z+right.z*radius};
    for(let k=0;k<=n;k++){const a=turn*k/n,c=Math.cos(a),s=Math.sin(a);curve.push({x:centre.x-right.x*radius*c+o.dir.x*radius*s,z:centre.z-right.z*radius*c+o.dir.z*radius*s})}
    // The approach: from the way as it was, over to that line.
    let first=o.s-9;const straight:Vec2[]=[];
    const on=(s:number)=>{const q=way.at(s);return dot({x:q.x-o.at.x,z:q.z-o.at.z},o.dir)},lateral=(s:number)=>{const q=way.at(s);return dot({x:q.x-o.at.x,z:q.z-o.at.z},right)};
    while(first>o.s-APPROACH&&Math.abs(lateral(first)-across)>Math.max(0,u-t-on(first)-3)*EASE)first-=STEP;
    if(first<=o.s-APPROACH||first<1||dot(way.dir(first),o.dir)<.985)continue;
    const start=on(first),was=lateral(first),reach=Math.max(1,u-t-3-start);
    for(let d=2;start+d<u-t-.5;d+=2){const k=Math.min(1,d/reach),e=k*k*(3-2*k);straight.push(line(start+d,was+(across-was)*e))}
    const pts=[...straight,...curve];
    if(!pts.every((q,i)=>{const a=pts[Math.max(0,i-1)]!,b=pts[Math.min(pts.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return fits(q,{x:(b.x-a.x)/l,z:(b.z-a.z)/l})}))continue;
    const before:Vec2[]=[],after:Vec2[]=[];let s=0;
    way.path.forEach((q,i)=>{if(i)s+=Math.hypot(q.x-way.path[i-1]!.x,q.z-way.path[i-1]!.z);if(s<first-.3)before.push(q);else if(s>Math.max(join,out)+.6)after.push(q)});
    return [...before,way.at(first),...pts,way.at(Math.max(join,out)),...after];
  }
  return null;
}

/** So far either side of a turn, and so far before it where its opening is looked for (metres). */
const BESIDE=30,BEFORE=12;
/** The way round a turn at `s` as it will be driven: one too tight for the car is widened later (drivable.ts), and began its turn up to 2.7 m
 * further back than it looked here. (Bredbury 1, Ashton Road; Bradford Thornbury 1, Nottingham Street.) */
function asDriven(place:Location,way:Way,o:Opening,parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>):[Way,Opening]{
  const from=Math.max(0,o.s-BESIDE),to=Math.min(way.length,o.s+BESIDE);let s=0;
  const cut=[way.at(from),...way.path.filter((p,i)=>{if(i)s+=Math.hypot(p.x-way.path[i-1]!.x,p.z-way.path[i-1]!.z);return s>from+.05&&s<to-.05}),way.at(to)],line=new Line(cut);
  let bent=false;for(let k=o.s-from-10;k<=o.s-from+10&&!bent;k+=.5)bent=line.turn(k)>MOST;
  if(!bent)return [way,o];
  const next=new Way(drivable(place,cut,parked));
  return [next,openingAfter(place,next,Math.max(0,o.s-from-BEFORE))??{...o,s:o.s-from}];
}

/** The way with the right turns of a route's challenges squared up, where the car would otherwise wait well short of the opening. */
export function squareTurns(place:Location,path:Vec2[],route:DecisionRoute,parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]{
  let now=path;
  for(const c of route.challenges){
    if(c.turn!=='right'||/-move-off$/.test(c.id))continue;
    const stage=c.stages.find(st=>{const p=c.place[st.id];return p?.pause.kind==='stop'&&!AT_END.test(p.state)&&!(c.lights&&!p.when)});
    if(!stage)continue;
    const way=new Way(now),s=placeRoutePoints(route,now).get(c.place[stage.id]!.pause.at)!,o=openingAfter(place,way,s);
    if(!o||s>o.s)continue;
    const users=waitsFor(route,c),room=(w0:Way,x0:Opening)=>{const [w,x]=asDriven(place,w0,x0,parked),at=waitAt(w,[],x);return at===null?Infinity:Math.max(shortOf(w,at,x),0)};
    const tight=oncoming(o,users)-ROOM-HALF<lateralAt(way,o);
    if(room(way,o)<=NEAR&&!tight)continue;
    // (Where the road bends at the opening, the new way meets it at another angle: drawn once more, from there.)
    let from=way,at=o,least=room(way,o)+(tight?1:-.3);
    for(let k=0;k<2;k++){
      const next=redrawn(place,from,at,users,parked);
      if(!next)break;
      from=new Way(next);
      const again=openingAfter(place,from,s);
      if(!again)break;
      at=again;
      const short=room(from,at);
      if(short<least){least=short-.3;now=next}
      if(short<=NEAR)break;
    }
  }
  return now;
}
const waitsFor=(route:DecisionRoute,c:ChallengeDef)=>route.actors.filter(a=>!a.yields&&c.starts.some(q=>q.actor===a.id));
/** How far right of the middle of its road the car's middle is as it comes to an opening. */
const lateralAt=(way:Way,o:Opening)=>{const q=way.at(o.s-9);return (q.x-o.at.x)*-o.dir.z+(q.z-o.at.z)*o.dir.x};
