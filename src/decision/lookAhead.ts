import type {Location,Vec2} from '../contracts';
import {pointAtAlong} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {junctionDiscs,pathDirections} from './plan';

/**
 * Coming up: the next road feature on a decision route's way ahead (a roundabout, traffic lights, a crossing, a
 * junction where a direction is given) and how far off it is, for the chip on the drive's screen. Everything is
 * taken from what the place and the route already have: the junctions (mini-roundabouts, and the rings found as
 * roundabouts), the traffic lights' stop lines, the crossings and the route's directions. Nothing is made up.
 * Pure: the app hands in the place's things and the car's path metres.
 */

export type FeatureKind='mini-roundabout'|'roundabout'|'lights'|'signal-crossing'|'zebra'|'junction';

export interface RouteFeature{
  kind:FeatureKind;
  /** Path metres at which the car reaches it (the give way line of a roundabout, a stop line, a crossing's edge). */
  s:number;
  /** The live stop line whose lights to show (traffic lights and signal crossings). */
  stop?:string;
}

/** What the features are found from (scene metres). */
export interface FeatureSources{
  /** Roundabouts as discs: `ring` for a roundabout bigger than a mini (found from the map's ring of one-way roads). */
  junctions:ReadonlyArray<{x:number;z:number;radius:number;ring:boolean}>;
  /** Traffic lights' stop lines: where traffic stops (lane middle), the heading of the traffic stopped, and whether
   * the set is a signal crossing rather than a junction's. */
  stops:ReadonlyArray<{id:string;x:number;z:number;heading:number;crossing:boolean}>;
  /** Crossings: zebras, and signal crossings (whose lights may not run: then shown without a light). */
  crossings:ReadonlyArray<{kind:'zebra'|'signal';x:number;z:number;width:number}>;
  /** Junctions where the route gives a direction (not a roundabout or lights: those are found above). */
  turns:ReadonlyArray<Vec2>;
}

/** Shown from this far ahead (metres); "now" within NOW. */
export const LOOK_AHEAD=150,NOW=10;
/** A feature stays shown until the car is this far past where it is reached (metres). */
const PASSED=4;
/** How near the path (metres) a stop line, a crossing or a direction's junction must be to be on the way. */
const STOP_NEAR=3.5,CROSSING_NEAR=6,TURN_NEAR=14;
/** A stop line faces the car when its traffic heads within this of the path's way (radians). */
const FACING=.8;
/** Two features of one kind closer than this along the path (metres) are one (a set's stop lines, a crossing mapped twice). */
const SAME=15;
/** A direction's junction this close (metres) to a roundabout or lights is that roundabout or those lights. */
const COVERED=30;

const LABELS:Record<FeatureKind,string>={
  'mini-roundabout':'Mini roundabout',roundabout:'Roundabout',lights:'Traffic lights',
  'signal-crossing':'Pedestrian crossing',zebra:'Zebra crossing',junction:'Junction'
};
export function featureLabel(kind:FeatureKind):string{return LABELS[kind]}

/** The distance shown: "now" within NOW, else up to the next 10 m (it counts down in tens, never short of the truth). */
export function distanceText(metres:number):string{
  return metres<=NOW?'now':`${Math.ceil(metres/10)*10} m`;
}

/** Cumulative path metres at each point. */
function lengths(path:readonly Vec2[]):number[]{
  const out=[0];
  for(let i=1;i<path.length;i++)out.push(out[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
  return out;
}

/**
 * Each time the path passes within `radius` of a point: the path metres where it first comes that near (`enter`),
 * where it is nearest (`at`) and the path's way there (radians, as a heading: 0 north, clockwise). A route that comes
 * back the same way passes twice.
 */
export function passes(path:readonly Vec2[],point:Vec2,radius:number,cum=lengths(path)):Array<{enter:number;at:number;heading:number;distance:number}>{
  const out:Array<{enter:number;at:number;heading:number;distance:number}>=[];
  let run:{enter:number;at:number;heading:number;distance:number}|null=null;
  for(let i=0;i<path.length-1;i++){
    const a=path[i]!,b=path[i+1]!,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    if(len<1e-6)continue;
    const t0=((point.x-a.x)*dx+(point.z-a.z)*dz)/len,t=Math.max(0,Math.min(len,t0));
    const d=Math.hypot(a.x+dx/len*t-point.x,a.z+dz/len*t-point.z);
    if(d<=radius){
      // (Where the segment first comes within `radius`: back from the line's nearest point by the chord's half-length.)
      const line=Math.abs((point.x-a.x)*dz-(point.z-a.z)*dx)/len;
      const enter=cum[i]!+Math.max(0,Math.min(len,t0-Math.sqrt(Math.max(0,radius*radius-line*line))));
      const heading=Math.atan2(dx,-dz);
      if(!run)run={enter,at:cum[i]!+t,heading,distance:d};
      else if(d<run.distance){run.at=cum[i]!+t;run.heading=heading;run.distance=d}
    }else if(run){out.push(run);run=null}
  }
  if(run)out.push(run);
  return out;
}

const turnApart=(a:number,b:number)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

/** The features on the path, in the order the car comes to them. */
export function routeFeatures(path:readonly Vec2[],src:FeatureSources):RouteFeature[]{
  if(path.length<2)return [];
  const cum=lengths(path),found:RouteFeature[]=[];
  for(const j of src.junctions)
    for(const p of passes(path,j,j.radius,cum))found.push({kind:j.ring?'roundabout':'mini-roundabout',s:p.enter});
  for(const st of src.stops)
    for(const p of passes(path,st,STOP_NEAR,cum))
      if(turnApart(p.heading,st.heading)<FACING)found.push({kind:st.crossing?'signal-crossing':'lights',s:p.at,stop:st.id});
  const lit=found.filter(f=>f.kind==='lights'||f.kind==='signal-crossing');
  for(const c of src.crossings)
    for(const p of passes(path,c,CROSSING_NEAR,cum)){
      const s=Math.max(0,p.at-c.width/2);
      // (A signal crossing whose lights run is found from its stop line, with its light.)
      if(c.kind==='signal'&&lit.some(f=>Math.abs(f.s-s)<SAME))continue;
      found.push({kind:c.kind==='zebra'?'zebra':'signal-crossing',s});
    }
  const covers=found.filter(f=>f.kind==='roundabout'||f.kind==='mini-roundabout'||f.kind==='lights');
  for(const t of src.turns)
    for(const p of passes(path,t,TURN_NEAR,cum))
      if(!covers.some(f=>Math.abs(f.s-p.at)<COVERED))found.push({kind:'junction',s:p.enter});
  found.sort((a,b)=>a.s-b.s);
  return found.filter((f,i)=>!found.slice(0,i).some(g=>g.kind===f.kind&&f.s-g.s<SAME));
}

/** The next feature from path metres `s` within `reach`, and how far off it is (0 once reached, until passed). */
export function featureAhead(features:readonly RouteFeature[],s:number,reach=LOOK_AHEAD):{feature:RouteFeature;metres:number}|null{
  for(const f of features){
    if(f.s<s-PASSED)continue;
    return f.s-s<=reach?{feature:f,metres:Math.max(0,f.s-s)}:null;
  }
  return null;
}

/** How far through the drive (whole percent, 0 to 100), from path metres done between where it started and its end. */
export function percentDone(s:number,from:number,to:number):number{
  if(!(to>from))return 0;
  return Math.round(Math.max(0,Math.min(1,(s-from)/(to-from)))*100);
}

/** The place's things the features are found from: its junctions as discs (as the runner has them; the rings found as
 * roundabouts named `ring-…`), its lights (`stops`, the live stop lines) and crossings, and the junctions where the
 * route gives a direction (as decisionPath planned `path`). */
export function featureSources(place:Location,path:Vec2[],
  stops:ReadonlyArray<{id:string;group:string;lane:{x:number;z:number};heading:number}>):FeatureSources{
  const view=drivingView(place).junctions;
  const crossingSets=new Set(place.signals.filter(g=>g.kind==='crossing').map(g=>g.id));
  const crossings=place.crossings.flatMap(c=>{
    const road=place.roads.find(r=>r.id===c.roadId);
    if(!road)return [];
    const p=pointAtAlong(road,c.along);
    return [{kind:c.kind,x:p.x,z:p.z,width:c.width}];
  });
  return {
    junctions:junctionDiscs(place).map((d,i)=>({...d,ring:!!view[i]?.id.startsWith('ring-')})),
    stops:stops.map(st=>({id:st.id,x:st.lane.x,z:st.lane.z,heading:st.heading,crossing:crossingSets.has(st.group)})),
    crossings,
    turns:pathDirections(path).filter(st=>st.kind==='side'||st.kind==='end').map(st=>({x:st.at.x,z:st.at.z}))
  };
}
