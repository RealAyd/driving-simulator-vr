import type {Location,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../world/roadGeometry';

/** Where traffic going one way along a road stops for people on a zebra. */
export interface ZebraLine{
  /** Middle of the lane at the line, and the heading of the traffic it stops. */
  lane:Vec2;heading:number;
  /** Whether someone there is on the crossing: the whole of it, or this traffic's half where there is an island in the middle. */
  taken(p:Vec2):boolean;
}

/** Someone walking this far beside the stripes is on the crossing too (metres). */
const BESIDE=.6;

/** The lines at a place's zebras, each way along the road; `all`: at every crossing, those with lights too. */
export function zebraLines(location:Location,all=false):ZebraLine[]{
  return location.crossings.flatMap(c=>{
    const road=location.roads.find(r=>r.id===c.roadId);
    if(!all&&c.kind!=='zebra'||!road)return [];
    const middle=pointAtAlong(road,c.along),half=roadHalfWidth(road),reach=half+c.width/2+BESIDE;
    const island=surfaceAt(location,middle.x,middle.z)?.kind==='island';
    return ([1,-1] as const).filter(dir=>dir>0||!road.oneway).map(dir=>{
      const at=pointAtAlong(road,c.along-dir*(c.width/2+c.giveWayOffset)),hx=at.direction.x*dir,hz=at.direction.z*dir,left=road.oneway?0:road.lanes.width/2;
      return {lane:{x:at.x+hz*left,z:at.z-hx*left},heading:Math.atan2(hx,-hz),taken:p=>{
        if(Math.hypot(p.x-middle.x,p.z-middle.z)>reach)return false;
        const m=sampleRoad(road,p.x,p.z);
        return m.distance<=half&&Math.abs(m.along-c.along)<=c.width/2+BESIDE&&(!island||m.lateral*dir<=0);
      }};
    });
  });
}
