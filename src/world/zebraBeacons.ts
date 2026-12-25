import type {Crossing,Location,Vec2} from '../contracts';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from './roadGeometry';

/** Whether a place is on a crossing: on it, or on the dropped kerb and the paving at its ends, where people walk on to it. */
export function onCrossing(location:Pick<Location,'crossings'|'roads'>):(x:number,z:number)=>boolean{
  const all=location.crossings.flatMap(c=>{const road=location.roads.find(r=>r.id===c.roadId);return road?[{c,road,p:pointAtAlong(road,c.along),reach:roadHalfWidth(road)+2.5}]:[]});
  return (x,z)=>all.some(({c,road,p,reach})=>{
    if(Math.hypot(p.x-x,p.z-z)>reach+c.width)return false;
    const s=sampleRoad(road,x,z);
    return Math.abs(s.along-c.along)<c.width/2&&s.distance<reach;
  });
}
/** Whether the road is nearer than `room` to a place, on any side of it: at a bend or a corner the kerb is nearer than the road's width says. */
export const roadWithin=(location:Location,p:Vec2,room:number)=>
  [0,1,2,3,4,5,6,7].some(k=>surfaceAt(location,p.x+Math.cos(k*Math.PI/4)*room,p.z+Math.sin(k*Math.PI/4)*room)?.kind==='carriageway');

/** How near a kerb a post stands (metres), a hair under what is asked of it on a straight road (.45). */
export const KERB_ROOM=.42;
export interface Beacon extends Vec2{crossing:Crossing;side:1|-1;id:string}
/**
 * A zebra's Belisha beacons, one at each end: by its edge and just behind the kerb. Where that is in another road's mouth, on the next
 * crossing or right at a kerb that bends (one in seven was), the nearest place along or back from there that is not.
 */
export function zebraBeacons(location:Location):Beacon[]{
  const crossed=onCrossing(location);
  return location.crossings.filter(c=>c.kind==='zebra').flatMap(crossing=>{
    const road=location.roads.find(r=>r.id===crossing.roadId);
    if(!road)return [];
    const half=roadHalfWidth(road),at=pointAtAlong(road,crossing.along),d=at.direction,by=crossing.width/2+.3;
    return ([-1,1] as const).flatMap(side=>{
      const place=(along:number,back:number)=>({x:at.x-d.z*side*(half+back)+d.x*along,z:at.z+d.x*side*(half+back)+d.z*along});
      const tries=[0,.5,1,1.6,2.4,3.4].flatMap(k=>[-by-k,by+k]).flatMap(along=>[.5,.8,1.2].map(back=>({p:place(along,back),far:Math.abs(along)-by+(back-.5)+(along>0?.2:0)}))).sort((a,b)=>a.far-b.far).map(t=>t.p);
      const off=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind!=='carriageway';
      const p=tries.find(q=>off(q)&&!roadWithin(location,q,KERB_ROOM)&&!crossed(q.x,q.z))??tries.find(q=>off(q)&&!crossed(q.x,q.z))??tries.find(off);
      // (Between two halves of a road with nothing between them there is nowhere: none, not one in the road.)
      return p?[{crossing,side,id:`${crossing.id}-beacon-${side}`,x:p.x,z:p.z}]:[];
    });
  });
}
