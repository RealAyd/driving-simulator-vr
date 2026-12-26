import type {Location,Road,Vec2} from '../contracts';
import {roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {dividerOf,laneMiddle,lanesOn} from '../world/roadLanes';
import type {KerbFootprint} from '../world/townscape';
import {Line,overMiddle,withBollards} from '../test/drivable';
import {linesOn,Way,type LineOnWay} from './stopLines';

/**
 * Where the car stands in its lane at the lines on its way, on roads with two lanes or more its way. Where the road widens to its lanes
 * only just before the line, moving over gently it was still astride two of them there: it goes over a little quicker, and is in its lane.
 */

/** Half the car across and its length; how far its front stands before the line (metres). */
export const HALF=.875,LONG=2.03,BEHIND=.6;
export interface Standing{road:Road;dir:1|-1;s:number;at:Vec2;lanes:number;/** Metres left of the road's middle, as driven. */left:number;/** Radians. */askew:number}
/** The nearest corner of the car nearer the middle line than this (metres) is by it. The way is kept .1 clear of that line beside the car
 * (inLane.ts), and standing a few degrees askew a corner was over it. But turning right the car keeps to the middle: by more than this
 * (radians) within so far past the line (metres). */
const BY_MIDDLE=.05,TO_RIGHT=.4,TURNS_BY=24;
const turnsRight=(way:Way,from:number,line:number)=>{const f=way.dir(from),g=way.dir(line+TURNS_BY);return Math.atan2(f.x*g.z-f.z*g.x,f.x*g.x+f.z*g.z)>TO_RIGHT};
/** How the car stands at a line on its way; null on a road of one lane its way, but (`near`) where it stands by the middle line and does not turn right. */
export function standsAtLine(place:Location,way:Way,l:LineOnWay,near=false):Standing|null{
  const s=Math.max(1,l.s-LONG-BEHIND),at=way.at(s),f=way.dir(s);let on:{road:Road;k:ReturnType<typeof sampleRoad>;dir:1|-1}|null=null;
  for(const road of roadsNear(place.roads,at.x,at.z)){
    const k=sampleRoad(road,at.x,at.z),c=k.direction.x*l.line.dir.x+k.direction.z*l.line.dir.z;
    if(k.distance<roadHalfWidth(road)+.5&&Math.abs(c)>.9&&(!on||k.distance<on.k.distance))on={road,k,dir:c>0?1:-1};
  }
  if(!on)return null;
  const {road,k,dir}=on,lanes=lanesOn(road,dir),d={x:k.direction.x*dir,z:k.direction.z*dir};
  const askew=Math.atan2(f.x*d.z-f.z*d.x,f.x*d.x+f.z*d.z),corner=-(k.lateral+dividerOf(road))*dir-HALF*Math.cos(askew)-LONG*Math.abs(Math.sin(askew));
  if(lanes<2&&!(near&&lanes===1&&!road.oneway&&corner<BY_MIDDLE&&!turnsRight(way,s,l.s)))return null;
  return {road,dir,s,at,lanes,left:-k.lateral*dir,askew};
}

/** Off its lane's middle by more than this it is put right, up to so much (metres); over how much of the way before the line and after it, the gentlest that fits. */
const OFF=.3,MOST=2.4,EASES=[[20,20],[15,15],[20,9],[15,9],[11,9],[11,5],[8,5]] as const;
/** A lane's line is this near where the car comes to it (metres); a turn within 4 m no tighter than this can be driven (radians, drivable.ts);
 * this is kept from something parked, and from a bollard (metres); and it goes over the middle line, or the hatching of an island, no more than
 * this beyond what it did. */
const NEAR=20,TIGHT=.8,PARKED=.45,POST=.32,OVER=.03;
/** The way moved `by` metres to the left from `a` to `b` along it, eased in before and out after. */
function moved(way:Way,a:number,b:number,by:number,before:number,after:number):Vec2[]{
  const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)},out:Vec2[]=[];let s=0;
  // (With points enough for the ease: a straight road has few.)
  way.path.forEach((p,i)=>{
    const q=way.path[i-1],long=q?Math.hypot(p.x-q.x,p.z-q.z):0,n=q&&s+long>a-before&&s<b+after?Math.max(1,Math.ceil(long/1.5)):1;
    for(let k=1;k<=n;k++){
      const at=s+long*k/n,left=by*Math.min(smooth((at-a+before)/before),smooth((b+after-at)/after)),m=k===n?p:way.at(at),d=way.dir(at);
      out.push(left?{x:m.x+d.z*left,z:m.z-d.x*left}:m);
    }
    s+=long;
  });
  return out;
}
export function inLaneAtLines(place:Location,path:Vec2[],gates:ReadonlyArray<{x:number;z:number;road:Road;dir:1|-1;lane:number;lanes:number}>,parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>):Vec2[]{
  let now=path;const standing=withBollards(place,parked);
  // (The lines on the way are looked for again only once it has moved: for each of them, it was two fifths of planning a long route.)
  let on=new Way(now),onIt=linesOn(place,on);
  const lines=onIt.filter(l=>l.line.kind==='lights'||l.line.kind==='give-way'||l.line.kind==='stop');
  for(const l0 of lines){
    if(on.path!==now){on=new Way(now);onIt=linesOn(place,on)}
    const way=on,l=onIt.filter(q=>q.line===l0.line||q.line.id===l0.line.id).sort((a,b)=>Math.abs(a.s-l0.s)-Math.abs(b.s-l0.s))[0];
    const st=l&&standsAtLine(place,way,l,true);if(!st)continue;
    const far=(g:Vec2)=>Math.hypot(g.x-st.at.x,g.z-st.at.z),gate=gates.filter(g=>g.lanes>1&&g.dir===st.dir&&g.road===st.road&&far(g)<NEAR).sort((a,b)=>far(a)-far(b))[0];
    // (None known on this piece of road, as where the line is just past its beginning: in the lane it is nearest.)
    const middle=(n:number)=>laneMiddle(st.road,st.dir,n),nearest=Array.from({length:st.lanes},(_,i)=>i+1).reduce((a,b)=>Math.abs(st.left-middle(b))<Math.abs(st.left-middle(a))?b:a);
    const by=middle(gate?.lane??nearest)-st.left;
    if(Math.abs(by)<=OFF||Math.abs(by)>MOST)continue;
    const fits=(next:Vec2[],before:number,after:number)=>{
      const w=new Way(next),line=new Line(next),was=new Line(now);
      for(let s=Math.max(1,st.s-before-6);s<Math.min(w.length-1,l.s+after+4);s+=1){
        const p=w.at(s),f=w.dir(s);
        if(line.turn(s)>Math.max(TIGHT,was.turn(s)+.02))return false;
        for(const u of [-1,1])for(const v of [-1,1])if(surfaceAt(place,p.x+f.x*LONG*u+f.z*(HALF+.1)*v,p.z+f.z*LONG*u-f.x*(HALF+.1)*v)?.kind!=='carriageway'){
          const q=way.at(s),g=way.dir(s);
          if(surfaceAt(place,q.x+g.x*LONG*u+g.z*(HALF+.1)*v,q.z+g.z*LONG*u-g.x*(HALF+.1)*v)?.kind==='carriageway')return false;
        }
        if(overMiddle(place,p,f)>Math.max(0,overMiddle(place,way.at(s),way.dir(s)))+OVER)return false;
        for(const c of standing){
          const dx=c.x-p.x,dz=c.z-p.z,long=c.halfLength??2.2,beside=Math.abs(dx*f.z-dz*f.x)-HALF-(c.halfWidth??.9);
          if(Math.abs(dx*f.x+dz*f.z)>=LONG+long)continue;
          if(long>=1.2){if(beside<PARKED)return false}
          // (A post the way already went by nearer than that: no nearer.)
          else if(beside<POST){const q=way.at(s),g=way.dir(s),x=c.x-q.x,z=c.z-q.z;if(beside<Math.abs(x*g.z-z*g.x)-HALF-(c.halfWidth??.9)-.01)return false}
        }
      }
      return true;
    };
    for(const [before,after] of EASES){
      const next=moved(way,Math.max(0,st.s-LONG),l.s,by,before,after);
      if(fits(next,before,after)){now=next;break}
    }
  }
  return now;
}
