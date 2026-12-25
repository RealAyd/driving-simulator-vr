import type {Location} from '../contracts';
import {insidePolygon,surfaceAt} from './roadGeometry';

/** What lies on the ground: a road, its pavement, other paving (a car park, a yard, a square), or bare grass, earth and water. */
export type GroundKind='road'|'pavement'|'paved'|'bare';
const PAVED:ReadonlySet<Location['areas'][number]['kind']>=new Set(['yard','parking','access','street','paved']);
const boxes=new WeakMap<Location['areas'],Array<{area:Location['areas'][number];x0:number;x1:number;z0:number;z1:number}>>();

export function groundKindAt(place:Location,x:number,z:number):GroundKind{
  const s=surfaceAt(place,x,z);
  if(s)return s.kind==='carriageway'?'road':'pavement';
  let known=boxes.get(place.areas);
  if(!known)boxes.set(place.areas,known=place.areas.map(area=>{const xs=area.polygon.map(p=>p.x),zs=area.polygon.map(p=>p.z);return {area,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}}));
  let on=false;
  for(const b of known)if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&insidePolygon({x,z},b.area.polygon)){if(PAVED.has(b.area.kind))return 'paved';on=true}
  return on||place.ground!=='paved'?'bare':'paved';
}
