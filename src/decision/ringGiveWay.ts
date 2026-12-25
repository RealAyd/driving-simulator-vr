import type {Vec2} from '../contracts';
import {ahead as round,onRing,pointAt,project,type RingLanes} from '../world/roundaboutLanes';

/** The car waits for one that would be at its way in within GAP seconds (it takes about 3 to be on and moving), and ROOM
 * metres; one still coming on to the roundabout counts from COMING metres out, unless by the car's own way in (within OWN
 * metres round of it). */
const GAP=3.5,ROOM=5,COMING=14,OWN=6;
/** The way in is looked for this far ahead (metres), in steps of this. */
const REACH=40,STEP=1.5;

/**
 * Coming to a roundabout bigger than a mini: who the car gives way to, and how far off the edge of its carriageway is
 * (metres ahead of the car's middle); null when there is nobody, or the car is not coming to it, or is on it.
 *
 * Its own edge, not a circle round it: a ring is seldom quite round, and at a quarter of the ways on to one the car, still
 * at its line, was inside the circle, taken to be on the roundabout already, and pulled out on whoever came round (Oban,
 * Argyll Square). Given way to: anyone on it, or coming on to it further round to the right, who would be at the car's way
 * in before the car is on and moving with them; not one going away from there, still far round, or standing (`waits`).
 */
export function ringGiveWay(ring:RingLanes,ahead:(d:number)=>Vec2,car:{x:number;z:number;halfLength:number},
  traffic:ReadonlyArray<{id:string;x:number;z:number;heading:number;speed:number;goingBy?:boolean}>,waits:(id:string)=>boolean=()=>false):{by:string;at:number}|null{
  if(onRing(ring,car))return null;
  let at=-1;
  for(let d=0;d<=REACH;d+=STEP)if(onRing(ring,ahead(d),.5)){at=d;break}
  // (Not coming to it; or with its nose over the edge: on it goes.)
  if(at<car.halfLength-.5)return null;
  const enter=project(ring,ahead(at)).along;
  for(const q of traffic){
    if(q.goingBy)continue;
    const {along,left}=project(ring,q),far=round(ring,along,enter),soon=ROOM+q.speed*GAP;
    if(onRing(ring,q,.5)){if(far<soon&&!waits(q.id))return {by:q.id,at};continue}
    // (On its way in: from the outside, heading for it, by another way in than the car's own.)
    if(left<=0||left>COMING||q.speed<.5||far<OWN||far+left>soon)continue;
    const p=pointAt(ring,along,0),dx=p.x-q.x,dz=p.z-q.z;
    if((Math.sin(q.heading)*dx-Math.cos(q.heading)*dz)/(Math.hypot(dx,dz)||1)>.5)return {by:q.id,at};
  }
  return null;
}
