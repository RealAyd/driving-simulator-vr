import type {Building,Location,Vec2} from '../contracts';
import {insidePolygon,surfaceAt} from './roadGeometry';
import {distanceToOutline} from './polygons';

/** Where a petrol station's canopy stands: its middle, which way its length runs and where its road is, its size; whether that is
 * further from the mapped point than usual, and whether the map has hard ground there. */
export interface CanopyPlace{x:number;z:number;axis:Vec2;toRoad:Vec2;length:number;width:number;moved:boolean;hard:boolean}

const HARD:ReadonlySet<Location['areas'][number]['kind']>=new Set(['paved','yard','parking','street','access']);
/** How far from the point the first tries go, and the others (metres): back from the road and to a side. */
const SIZES=[[14,8],[10,7]] as const,FURTHER=[[10,7],[8,6]] as const,REACH={back:21,forward:9,side:16,step:1.5};

/** Finds each station's place: as near the mapped point as it fits (smaller on a tight forecourt), clear of the carriageway and of
 * buildings. Where the point itself is inside a building, further out, off the pavements too, on hard ground where there is any. */
export function canopyPlaces(location:Location,buildings:ReadonlyArray<Pick<Building,'footprint'>>):(f:Location['furniture'][number])=>CanopyPlace|null{
  const boxes=buildings.map(({footprint})=>{const xs=footprint.map(p=>p.x),zs=footprint.map(p=>p.z);return {footprint,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});
  const REACHED=REACH.back+REACH.side;
  return f=>{
    const t=f.facingDeg*Math.PI/180,toRoad={x:Math.sin(t),z:-Math.cos(t)},axis={x:-toRoad.z,z:toRoad.x},o=f.position;
    const round=boxes.filter(b=>o.x>b.x0-REACHED&&o.x<b.x1+REACHED&&o.z>b.z0-REACHED&&o.z<b.z1+REACHED);
    const ground=location.areas.filter(a=>HARD.has(a.kind)&&a.polygon.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<300)).map(a=>a.polygon);
    const at=(length:number,width:number,back:number,side:number,moved:boolean):CanopyPlace|null=>{
      const c={x:o.x-toRoad.x*back+axis.x*side,z:o.z-toRoad.z*back+axis.z*side};
      const on=(a:number,k:number):Vec2=>({x:c.x+axis.x*a*length/2+toRoad.x*k*width/2,z:c.z+axis.z*a*length/2+toRoad.z*k*width/2});
      // Every point of the canopy (a grid over it, not only its corners), and no building's corner under it.
      const grid=[-1,-.5,0,.5,1].flatMap(a=>[-1,0,1].map(k=>on(a,k))),corners=[on(-1,-1),on(-1,1),on(1,1),on(1,-1)];
      for(const p of grid){
        if(round.some(b=>p.x>b.x0-.5&&p.x<b.x1+.5&&p.z>b.z0-.5&&p.z<b.z1+.5&&(insidePolygon(p,b.footprint)||distanceToOutline(p,b.footprint)<.5)))return null;
        const s=surfaceAt(location,p.x,p.z);
        if(s&&(moved||s.kind==='carriageway'))return null;
      }
      if(round.some(b=>b.footprint.some(q=>insidePolygon(q,corners))))return null;
      return {...c,axis,toRoad,length,width,moved,hard:location.ground==='paved'||grid.filter(p=>ground.some(g=>insidePolygon(p,g))).length>grid.length/2};
    };
    for(const [l,w] of SIZES)for(const back of [0,-3,3,-6,6,9,12])for(const side of [0,-4,4,-8,8]){const c=at(l,w,back,side,false);if(c)return c}
    const spots:Array<{back:number;side:number;d:number}>=[];
    for(let back=-REACH.forward;back<=REACH.back;back+=REACH.step)for(let side=-REACH.side;side<=REACH.side;side+=REACH.step)spots.push({back,side,d:Math.hypot(back,side)});
    spots.sort((a,b)=>a.d-b.d);
    let lawn:CanopyPlace|null=null;
    for(const {back,side} of spots)for(const [l,w] of FURTHER){
      const c=at(l,w,back,side,true);
      if(c?.hard)return c;
      lawn??=c;
    }
    return lawn;
  };
}
