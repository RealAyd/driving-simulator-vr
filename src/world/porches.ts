import type {Vec2} from '../contracts';
import type {TownLayout} from './townscape';

/** The flat roof over a building's way in (metres): its underside above the ground, how thick it is, how far out of the wall it stands,
 * and how far past the doors it goes each way. */
export interface Porch{low:number;thick:number;out:number}
/** Over the doors of offices, a school or a hall. */
export const DOOR_PORCH={low:2.55,thick:.22,out:1.25,half:1.45} as const;
/** Over the way into a store, or into a block with a business at its foot. */
export const STORE_PORCH={low:3.35,thick:.28,out:1.8,past:.5} as const;
/** How wide a store's way in is along a wall of `len` metres. */
export const entranceWidth=(len:number)=>Math.min(len-1,Math.max(5,Math.min(18,len*.45)));
/** A building lower than this has no porch over its doors. */
export const PORCH_FROM=3;

/** Every porch of a town, where it is drawn (streetscapeMesh.ts): its middle, which way the wall runs, and its top and underside. */
export function porches(town:Pick<TownLayout,'buildings'>):Array<Vec2&{halfWidth:number;halfDepth:number;heading:number;height:number;from:number}>{
  return town.buildings.filter(t=>!t.church&&!t.structure&&t.use!=='utility').flatMap(t=>t.walls.flatMap(w=>{
    const dx=w.b.x-w.a.x,dz=w.b.z-w.a.z,len=Math.hypot(dx,dz);
    const store=(t.store||t.entrance)&&w.front,doors=!t.store&&w.wayIn&&t.height>=PORCH_FROM&&len>=1.6&&(t.detail==='full'||w.facesRoad);
    if(!store&&!doors)return [];
    const p:Porch=store?STORE_PORCH:DOOR_PORCH;
    return [{x:(w.a.x+w.b.x)/2+w.out.x*p.out/2,z:(w.a.z+w.b.z)/2+w.out.z*p.out/2,halfWidth:store?entranceWidth(len)/2+STORE_PORCH.past:DOOR_PORCH.half,halfDepth:p.out/2,
      heading:Math.atan2(dz,dx),height:t.y+p.low+p.thick,from:t.y+p.low}];
  }));
}
