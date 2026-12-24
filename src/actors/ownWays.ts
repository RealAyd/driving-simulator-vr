import type {Location,Vec2} from '../contracts';
import {roundMinis} from '../world/miniRoundabout';
import {drivingView} from '../world/roundabouts';
import {nearBuildings} from '../world/townscape';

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
    :u.body==='pedestrian'?{...u,path:inTheOpen(u.path,p=>(near??=nearBuildings(place.buildings))(p,WALL))}:u);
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
