import {WORK} from '../actors/vehicleKinds';
import type {CarModelId} from '../assets/carSpecs';
import type {Location,Vec2} from '../contracts';
import {pointAtAlong} from './roadGeometry';
import type {SignPlan} from './signage';
import type {StreetLayout} from './streetscape';

/**
 * Vans among the cars parked at the kerb: some of the long cars there are drawn as a van that fits where the car stood. Nothing
 * moves and nothing is wider or longer, so a street planned round its parked cars is as it was; the van is only taller,
 * so there is none near anything it could hide.
 */
export interface ParkedVan{as:'van-small'|'van-medium';look:number}
/** What gives way to which van, and how many in a hundred of them. */
const FITS:Partial<Record<CarModelId,{as:ParkedVan['as'];of:number}>>={'tc-pickup':{as:'van-medium',of:70},'tc-saloon':{as:'van-small',of:50}};
/** Kept this far from a crossing or traffic lights, from a road sign, and from where roads meet (metres). */
const CLEAR=30,SIGN=20,CORNER=22;
/** And its sides this far from the line between the car and what a question is about (metres): a car there is seen over, a van is not. */
export const SEEN=3;
const TELLS=/^(give-way|stop|speed-limit|mini-roundabout|roundabout-ahead|keep-left|chevrons|school)$/;
const LOOKS=10;
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);return (h^h>>>13)>>>0};

/** How near a van standing here comes to the straight line from one point to another (metres; 0: across it). */
export function vanToLine(c:{x:number;z:number;heading:number},as:ParkedVan['as'],a:Vec2,b:Vec2):number{
  const {halfLength,halfWidth}=WORK[as],fx=Math.sin(c.heading),fz=-Math.cos(c.heading),n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.25));
  let least=Infinity;
  for(let k=0;k<=n;k++){
    const x=a.x+(b.x-a.x)*k/n-c.x,z=a.z+(b.z-a.z)*k/n-c.z;
    least=Math.min(least,Math.hypot(Math.max(0,Math.abs(x*fx+z*fz)-halfLength),Math.max(0,Math.abs(x*fz-z*fx)-halfWidth)));
  }
  return least;
}

export function parkVans(place:Location,layout:Pick<StreetLayout,'cars'|'colliders'>,signs:Pick<SignPlan,'panels'>):void{
  const roads=new Map(place.roads.map(r=>[r.id,r])),on=(q:{roadId:string;along:number})=>{const r=roads.get(q.roadId);return r?[pointAtAlong(r,q.along)]:[]};
  const clear:readonly Vec2[]=[...place.crossings.flatMap(on),...place.signals.flatMap(g=>g.stops.flatMap(on))];
  const told=signs.panels.filter(p=>TELLS.test(p.face.kind));
  const ends=new Map<string,Vec2&{roads:number}>();
  for(const r of place.roads)for(const p of [r.centreline[0]!,r.centreline.at(-1)!]){const k=`${Math.round(p.x/3)},${Math.round(p.z/3)}`,e=ends.get(k);if(e)e.roads++;else ends.set(k,{x:p.x,z:p.z,roads:1})}
  // (An end shared by two is one road drawn in two pieces, or two streets that meet: kept clear of either way.)
  const corners=[...ends.values()].filter(e=>e.roads>1);
  const near=(list:readonly Vec2[],p:Vec2,d:number)=>list.some(q=>Math.abs(q.x-p.x)<d&&Math.abs(q.z-p.z)<d&&Math.hypot(q.x-p.x,q.z-p.z)<d);
  const FAR=SEEN+WORK['van-medium'].halfLength+WORK['van-medium'].halfWidth;
  const hides=(c:{x:number;z:number;heading:number},as:ParkedVan['as'])=>(place.gather?.seen??[]).some(([a,b])=>
    c.x>Math.min(a.x,b.x)-FAR&&c.x<Math.max(a.x,b.x)+FAR&&c.z>Math.min(a.z,b.z)-FAR&&c.z<Math.max(a.z,b.z)+FAR&&vanToLine(c,as,a,b)<SEEN);
  for(const c of layout.cars){
    const fit=c.id.startsWith('kerb-car')?FITS[c.model]:undefined;
    if(!fit)continue;
    const h=hash(`${c.x.toFixed(1)},${c.z.toFixed(1)}`);
    if(h%100>=fit.of||near(clear,c,CLEAR)||near(told,c,SIGN)||near(corners,c,CORNER)||hides(c,fit.as))continue;
    c.van={as:fit.as,look:(h>>>8)%LOOKS};
    const box=layout.colliders.find(k=>k.id===c.id);
    if(box)box.size={...box.size,height:WORK[fit.as].height};
  }
}
