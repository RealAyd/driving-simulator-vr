import type {Location,Vec2} from '../contracts';
import {roundMinis} from '../world/miniRoundabout';
import {sampleRoad,surfaceAt} from '../world/roadGeometry';
import {drivingView} from '../world/roundabouts';
import {nearBuildings} from '../world/townscape';

/** Going by a car parked at the kerb, a cyclist's middle is no further than this over the middle of a road with traffic both ways
 * (metres): a door's width clear of the car, not on the other side of the road. */
const OVER_MIDDLE=.5;

/** Someone on foot comes no nearer a wall than this (metres). */
const WALL=.35;

/**
 * A scenario's road users with the ways they go in this place, from the paths given them: cars round a mini-roundabout's
 * disc, not over it, where theirs was planned through the middle; people only in the open, where theirs, straight across
 * a narrow street, begins or ends inside a shop.
 */
export function ownWays<T extends {body:string;path:Vec2[]}>(place:Location,users:readonly T[]):T[]{
  const minis=drivingView(place).junctions;
  let near:ReturnType<typeof nearBuildings>|null=null;
  return users.map(u=>u.body==='car'?{...u,path:roundMinis(u.path,minis)}
    :u.body==='cyclist'?{...u,path:onOwnSide(place,u.path)}
    :u.body==='pedestrian'?{...u,path:inTheOpen(u.path,p=>(near??=nearBuildings(place.buildings))(p,WALL))}:u);
}

/** A cyclist's path brought back towards its own side of the road where it is further over the middle than it need be. */
export function onOwnSide(place:Location,path:readonly Vec2[]):Vec2[]{
  return path.map((p,i)=>{
    const a=path[Math.max(0,i-1)]!,b=path[Math.min(path.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;
    const id=surfaceAt(place,p.x,p.z)?.roadId,road=place.roads.find(r=>r.id===id);
    if(!road||road.oneway||road.lanes.count!==2)return p;
    const s=sampleRoad(road,p.x,p.z),same=s.direction.x*ux+s.direction.z*uz,over=Math.sign(same)*s.lateral;
    // (Along the road, not turning on or off it.)
    if(Math.abs(same)<.95||over<=OVER_MIDDLE)return p;
    const back=(over-OVER_MIDDLE)*Math.sign(same);
    return {x:p.x+s.direction.z*back,z:p.z-s.direction.x*back};
  });
}

/** The longest part of a path that no wall is in the way of. */
export function inTheOpen(path:readonly Vec2[],walled:(p:Vec2)=>boolean):Vec2[]{
  const points=path.flatMap((q,i)=>{
    const p=path[i-1];
    if(!p)return [q];
    const n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.2));
    return Array.from({length:n},(_,k)=>k===n-1?q:{x:p.x+(q.x-p.x)*(k+1)/n,z:p.z+(q.z-p.z)*(k+1)/n});
  }),open=points.map(p=>!walled(p));
  let best=[0,-1] as [number,number];
  for(let i=0;i<open.length;i++){
    if(!open[i])continue;
    const from=i;while(open[i+1])i++;
    if(i-from>best[1]-best[0])best=[from,i];
  }
  // (None to speak of, or nothing in the way: as it was given.)
  if(best[1]-best[0]<10||best[1]-best[0]===points.length-1)return [...path];
  return points.slice(best[0],best[1]+1).filter((p,i,all)=>!i||i===all.length-1||path.includes(p));
}
