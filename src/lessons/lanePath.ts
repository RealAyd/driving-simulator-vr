import type {LanePlace,Vec2} from '../contracts';
import {inPlace,pulledIn,type LaneWay} from '../world/lanes/way';

/** The learner's car, half its width (metres). */
const HALF=.9;
/** A little left of the middle, as the lane has it; over to the right past someone at the side. */
const OWN=-.2,AWAY=.35;
/** So far either side of them (metres). */
const ROUND=14;

/**
 * The line the assisted car drives along a country lane, from where its drive begins, into the lay-by it is to end in and on: into `into`, the
 * passing place on its left for a car coming the other way, and out of it again.
 */
export function lanePath(way:LaneWay,into:LanePlace|null=null):Vec2[]{
  const lane=way.location.lane!,start=lane.places.find(p=>p.kind==='start')!,end=lane.places.find(p=>p.kind==='end')!;
  const places=[start,end,...(into&&into.side==='left'?[into]:[])];
  // (Those on foot step off the road, and cyclists pull in, where the lane says.)
  const aside=lane.users.flatMap(u=>u.kind==='walker'||u.kind==='ahead'&&u.body==='cyclist'?[u.to]:[]);
  const lat=(s:number)=>{
    const by=Math.max(0,...aside.map(a=>1-Math.abs(s-a)/ROUND)),base=OWN+(AWAY-OWN)*Math.min(1,by*2);
    return places.reduce((l,p)=>{const k=p.kind==='start'&&s<p.at?1:pulledIn(p,s);return l+(-inPlace(way,p,HALF)-l)*k},base);
  };
  return way.path(start.at,way.length-3,lat);
}
/** Back along the lane to beside or into a place behind: in the order the car goes over it. */
export function backPath(way:LaneWay,from:number,to:LanePlace):Vec2[]{
  return way.path(from+2,to.at-6,s=>to.side==='left'?OWN+(-inPlace(way,to,HALF)-OWN)*pulledIn(to,s):OWN-.15);
}
