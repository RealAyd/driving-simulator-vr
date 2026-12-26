import type {Location,Vec2} from '../contracts';
import {pointAtAlong,surfaceAt} from '../world/roadGeometry';

/** Where someone on foot steps off the pavement into the road on their way: how far along it (metres), and from there over to the
 * far side, or to an island. */
export interface StepOut{
  at:number;line:readonly Vec2[];zebra:boolean;
  /** A fast road (40 mph or more): no one stops there to let them over. */
  fast:boolean;
  /** At a crossing with lights: where, and which way the road runs there. */
  lights:{x:number;z:number;dir:Vec2}|null;
}
/** A vehicle as someone at the kerb sees it. */
export interface Coming{x:number;z:number;speed:number;halfLength:number;learner?:boolean;
  /** The way it is about to go, from where it is. */
  way():readonly Vec2[]}
/** A traffic light's line, as they see it. */
interface Light{lane:Vec2;heading:number;state:string}

/** How far apart the way is looked at (metres). */
const STEP=.1;
/** This near a crossing's middle is on it; a stop line this near it is its own (metres). */
const ON_CROSSING=5,OWN_LINE=16;
/** People step out in front of what can stop for them braking this gently (m/s²): the learner's car, ordinarily. */
const GENTLE=2.5,ORDINARY=3;
/** Its front stops at least this far short of their way (metres). */
export const SHORT_OF_WAY=1;
/** Looked at this far off (metres). */
const LOOKS=80;
/** A fast road (mph). */
const FAST=40;

/** Each place someone steps into the road on their way. */
export function stepsOut(place:Location,path:readonly Vec2[]):StepOut[]{
  const pts:Vec2[]=[];
  for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.round(l/STEP));for(let k=0;k<n;k++)pts.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n})}
  pts.push(path.at(-1)!);
  const road=pts.map(p=>surfaceAt(place,p.x,p.z)?.kind==='carriageway'),out:StepOut[]=[];
  let s=0;
  for(let i=1;i<pts.length;i++){
    s+=Math.hypot(pts[i]!.x-pts[i-1]!.x,pts[i]!.z-pts[i-1]!.z);
    if(!road[i]||road[i-1])continue;
    let j=i;while(j<pts.length-1&&road[j])j++;
    const line=pts.slice(i-1,j+1),crossing=place.crossings.map(c=>{const r=place.roads.find(q=>q.id===c.roadId);return r?{kind:c.kind,...pointAtAlong(r,c.along)}:null}).find(c=>c&&line.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<ON_CROSSING));
    const id=surfaceAt(place,line[line.length>>1]!.x,line[line.length>>1]!.z)?.roadId;
    out.push({at:s,line,fast:(place.roads.find(r=>r.id===id)?.speedLimitMph??30)>=FAST,zebra:crossing?.kind==='zebra',lights:crossing?.kind==='signal'?{x:crossing.x,z:crossing.z,dir:crossing.direction}:null});
  }
  return out;
}

/** How far along `way` it first comes to `line` (metres), or null. */
export function wayMeets(way:readonly Vec2[],line:readonly Vec2[],reach=LOOKS):number|null{
  const a0=line[0]!,b0=line.at(-1)!,mid={x:(a0.x+b0.x)/2,z:(a0.z+b0.z)/2},wide=Math.hypot(a0.x-b0.x,a0.z-b0.z)/2+5;
  let s=0;
  for(let i=1;i<way.length&&s<reach;i++){
    const a=way[i-1]!,b=way[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
    if(Math.hypot(a.x-mid.x,a.z-mid.z)<wide+l)for(let k=1;k<line.length;k++){
      const c=line[k-1]!,d=line[k]!,ex=d.x-c.x,ez=d.z-c.z,det=dx*ez-dz*ex;
      if(Math.abs(det)<1e-9)continue;
      const t=((c.x-a.x)*ez-(c.z-a.z)*ex)/det,u=((c.x-a.x)*dz-(c.z-a.z)*dx)/det;
      if(t>=0&&t<=1&&u>=0&&u<=1)return s+t*l;
    }
    s+=l;
  }
  return null;
}

/** Whether the lights at their crossing have the traffic at red (or there are none). */
export function redForTraffic(step:StepOut,lights:readonly Light[]):boolean{
  const c=step.lights;
  return !c||!lights.some(l=>l.state!=='red'&&Math.hypot(l.lane.x-c.x,l.lane.z-c.z)<OWN_LINE&&Math.abs(Math.sin(l.heading)*c.dir.x-Math.cos(l.heading)*c.dir.z)>.7
    &&(c.x-l.lane.x)*Math.sin(l.heading)-(c.z-l.lane.z)*Math.cos(l.heading)>-2);
}

/** Whether someone at the kerb steps out now: the lights red for the traffic, and all that is coming standing, or far enough off to stop. */
export function mayStepOut(step:StepOut,coming:Iterable<Coming>,lights:readonly Light[]):boolean{
  if(!redForTraffic(step,lights))return false;
  const from=step.line[0]!;
  for(const v of coming){
    if(v.speed<.3||Math.hypot(v.x-from.x,v.z-from.z)>LOOKS)continue;
    const s=wayMeets(v.way(),step.line);
    if(s!==null&&s>=v.halfLength&&v.speed**2/(2*(v.learner?ORDINARY:GENTLE))>s-v.halfLength-SHORT_OF_WAY)return false;
  }
  return true;
}

/** What someone at the kerb can see: the learner's car and its way, the traffic and the lights. */
export interface InSight{
  learner():{pose:{position:{x:number;z:number}};halfLength:number;speed?:number};
  learnerWay():{path:readonly Vec2[];s:number}|null;
  traffic():{cars:ReadonlyArray<{id:string;visible:boolean;pose:{position:{x:number;z:number}};speed:number;halfLength:number}>;way(id:string):readonly Vec2[]}|null;
  lights():readonly Light[];
}
/** Has someone on foot look before they step into the road on their way. */
export function lookFirst(walker:{path:readonly Vec2[];stepsOut:readonly StepOut[];looks:((step:StepOut)=>boolean)|null},place:Location,see:InSight):void{
  walker.stepsOut=stepsOut(place,walker.path);
  const coming=():Coming[]=>{
    const l=see.learner(),t=see.traffic(),p=l.pose.position;
    return [{x:p.x,z:p.z,speed:l.speed??0,halfLength:l.halfLength,learner:true,way:()=>{const w=see.learnerWay();return w?[p,...onFrom(w.path,w.s,LOOKS)]:[]}},
      ...(t?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,speed:c.speed,halfLength:c.halfLength,way:()=>[c.pose.position,...t!.way(c.id)]}))];
  };
  walker.looks=step=>mayStepOut(step,coming(),see.lights());
}
/** The points of a way from `s` metres along it, for `reach` metres. */
function onFrom(path:readonly Vec2[],s:number,reach:number):Vec2[]{
  const out:Vec2[]=[];
  for(let i=1,at=0;i<path.length&&at<=s+reach;i++){at+=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);if(at>s)out.push(path[i]!)}
  return out;
}
