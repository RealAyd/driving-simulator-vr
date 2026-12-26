import type {Location,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth,surfaceAt} from './roadGeometry';
import {SEAT,planSignalPoles,type SignalPolePlan} from './signalLights';
import {onCrossing} from './zebraBeacons';
import {TrafficSignals,type LiveStop} from './trafficSignals';

/**
 * Whether drivers coming to traffic lights can read the near one, from 40 m to 5 m before their line, and stopped at it the one across
 * the junction: nothing we put up by rule (a sign, another light's head) stands between them and its lamps. Used where those are placed; tools/centres/light_view.mjs
 * counts what is still in the way.
 */
export interface LightView{stop:LiveStop;light:Vec2;eyes:Vec2[]}
/** Something upright: its middle, half as wide as it is (metres), its foot and top above the ground, and the way it faces. */
export interface Upright{x:number;z:number;half:number;from:number;to:number;normal:Vec2}
const EYE=1.2,FROM=5,TO=40,EVERY=2.5;
/** Its lamps' middles (signalLights.ts), and how wide they are. */
const LAMPS=[2.25,2.55,2.85],LAMP=.11;

const wayIn=(location:Location,stop:LiveStop):Vec2[]=>{
  const {road,along,dir}=stop,long=road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0),out:Vec2[]=[];
  const off=road.oneway?0:road.lanes.width/2,fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading);
  for(let d=FROM;d<=TO;d+=EVERY){
    const s=along-dir*d,on=s>=0&&s<=long,p=on?pointAtAlong(road,s):{x:stop.x-fx*d,z:stop.z-fz*d,direction:{x:fx*dir,z:fz*dir}};
    const e={x:p.x+p.direction.z*dir*off,z:p.z-p.direction.x*dir*off};
    // (Past the road's own beginning, straight back as far as there is a road.)
    if(!on&&surfaceAt(location,e.x,e.z)?.kind!=='carriageway')break;
    out.push(e);
  }
  return out;
};
export function lightViews(location:Location,plan:SignalPolePlan=polesOf(location)):LightView[]{
  // (At the line itself, in each lane, the near one is far to the side: there they look at the one across the junction. Aberdeen South 2, Charleston
  // Road North: a road's name stood before it.)
  const seats=({x,z,heading,road}:LiveStop):Vec2[]=>{
    const fx=Math.sin(heading),fz=-Math.cos(heading),half=roadHalfWidth(road),from=road.oneway?-half:0,lanes=Math.max(1,Math.round((half-from)/road.lanes.width)),wide=(half-from)/lanes;
    return Array.from({length:lanes},(_,k)=>{const left=from+wide*(k+.5)-SEAT.right;return {x:x-fx*SEAT.back+fz*left,z:z-fz*SEAT.back-fx*left}});
  };
  return [...plan.primaries.map(({stop,x,z})=>({stop,light:{x,z},eyes:wayIn(location,stop)})),...plan.secondaries.map(({stop,x,z})=>({stop,light:{x,z},eyes:seats(stop)}))];
}
const plans=new WeakMap<Location['roads'],SignalPolePlan>();
/** Where a place's lights stand (once a place: its signals are settled before it is built). */
export function polesOf(location:Location):SignalPolePlan{
  let p=plans.get(location.roads);
  if(!p)plans.set(location.roads,p=planSignalPoles(new TrafficSignals(location).stops,(x,z)=>surfaceAt(location,x,z)?.kind==='carriageway',onCrossing(location)));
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
