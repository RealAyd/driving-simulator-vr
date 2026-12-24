import type {Location,Road,Vec2} from '../contracts';
import {sampleRoad} from './roadGeometry';

/** Roads as lines: measured, cut into parts, and points along them (passingRoads.ts, roadBridges.ts). */

/** Two roads' ends this near are the same place, and a road ending this near another's centreline joins it (metres, as traffic.ts has it). */
export const MEET=3,JOINED=7;

export const gap=(a:Vec2,b:Vec2)=>Math.hypot(a.x-b.x,a.z-b.z);
export const ends=(r:Road):[Vec2,Vec2]=>[r.centreline[0]!,r.centreline.at(-1)!];

/** A road's length along its centreline (metres). */
export const roadLength=(r:Road)=>r.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-r.centreline[i]!.x,p.z-r.centreline[i]!.z),0);
/** How far a point is from a line (closed, unless `loop` is false). */
export const toLine=(p:Vec2,line:readonly Vec2[],loop=true)=>{
  let best=Infinity;
  for(let i=0;i<line.length-(loop?0:1);i++){
    const a=line[i]!,b=line[(i+1)%line.length]!,dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz;
    const t=l2?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l2)):0;
    best=Math.min(best,Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t));
  }
  return best;
};

/** The road between `from` and `to` (metres along it). */
function part(road:Road,from:number,to:number,id:string):Road{
  const line:Vec2[]=[];
  let along=0;
  const at=(a:Vec2,b:Vec2,t:number)=>({x:Math.round((a.x+(b.x-a.x)*t)*100)/100,z:Math.round((a.z+(b.z-a.z)*t)*100)/100});
  // (Cut a hair from one of its points: not the same place twice, which has no direction.)
  const add=(p:Vec2)=>{const l=line.at(-1);if(!l||gap(l,p)>.02)line.push(p)};
  for(let i=1;i<road.centreline.length;i++){
    const a=road.centreline[i-1]!,b=road.centreline[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(l&&along+l>from&&along<to){
      if(!line.length)add(from>along?at(a,b,(from-along)/l):a);
      add(to<along+l?at(a,b,(to-along)/l):b);
    }
    along+=l;
  }
  // (Pavement widths along it are for the whole road: the road's own width for what is left.)
  return {...road,id,centreline:line,pavementProfile:undefined};
}

/** `road` cut down to the stretches in `keep` (metres along it), with what stands on it. */
export function cutRoad(location:Location,road:Road,keep:ReadonlyArray<readonly [number,number]>):Road[]{
  const parts=keep.map(([a,b],i)=>part(road,a,b,i?`${road.id}-past-${i}`:road.id));
  location.roads=location.roads.flatMap(r=>r===road?parts:[r]);
  const moved=<T extends {roadId:string;along:number}>(list:T[])=>list.flatMap(o=>{
    if(o.roadId!==road.id)return [o];
    const i=keep.findIndex(([a,b])=>o.along>=a&&o.along<=b);
    return i<0?[]:[{...o,roadId:parts[i]!.id,along:o.along-keep[i]![0]}];
  });
  location.crossings=moved(location.crossings);
  location.signals=location.signals.map(g=>({...g,stops:moved(g.stops)})).filter(g=>g.stops.length>0);
  // (A mini-roundabout's way in, and the road the car starts on: the part that is there.)
  const nearest=(p:Vec2)=>parts.reduce<Road|null>((best,r)=>!best||toLine(p,r.centreline,false)<toLine(p,best.centreline,false)?r:best,null)?.id??road.id;
  for(const j of location.junctions)if(j.entries.includes(road.id))j.entries=j.entries.map(id=>id===road.id?nearest(j.position):id);
  if(location.spawn.roadId===road.id)location.spawn.roadId=nearest(location.spawn.position);
  return parts;
}

/** Every metre or so along a road, and its end. */
export function steps(road:Road):number[]{const total=roadLength(road),n=Math.max(8,Math.ceil(total));return Array.from({length:n+1},(_,i)=>total*i/n)}
export function pointOn(road:Road,s:number):Vec2{const p=along(road.centreline,s,false);return {x:p.x,z:p.z}}
export function heading(road:Road,s:number):Vec2{return along(road.centreline,s,false).dir}
/** Whether a point is nearer than `d` to a road's centreline. */
export const near=(r:Road,p:Vec2,d:number)=>{
  if(!r.centreline.some((a,i)=>{const b=r.centreline[i+1];return b?p.x>Math.min(a.x,b.x)-d&&p.x<Math.max(a.x,b.x)+d&&p.z>Math.min(a.z,b.z)-d&&p.z<Math.max(a.z,b.z)+d:false}))return false;
  return sampleRoad(r,p.x,p.z).distance<d;
};
/** The point `s` metres along a line (round again past the end of a closed one), and the line's direction there. */
export function along(line:readonly Vec2[],s:number,loop=true):Vec2&{dir:Vec2}{
  const total=line.reduce((n,p,i)=>i?n+Math.hypot(p.x-line[i-1]!.x,p.z-line[i-1]!.z):0,0);
  let left=loop?((s%total)+total)%total:Math.max(0,Math.min(total,s));
  for(let i=1;i<line.length;i++){
    const a=line[i-1]!,b=line[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    if(!l)continue;
    if(left<=l||i===line.length-1)return {x:a.x+(b.x-a.x)*Math.min(1,left/l),z:a.z+(b.z-a.z)*Math.min(1,left/l),dir:{x:(b.x-a.x)/l,z:(b.z-a.z)/l}};
    left-=l;
  }
  return {...line[0]!,dir:{x:1,z:0}};
}
/** The nearest place on a line to a point: how far along it, and its direction there. */
export function nearestOn(line:readonly Vec2[],p:Vec2):{along:number;dir:Vec2}{
  let best={d:Infinity,along:0,dir:{x:1,z:0}},before=0;
  for(let i=1;i<line.length;i++){
    const a=line[i-1]!,b=line[i]!,dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
    if(!l)continue;
    const t=Math.max(0,Math.min(l,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)),d=Math.hypot(p.x-a.x-dx/l*t,p.z-a.z-dz/l*t);
    if(d<best.d)best={d,along:before+t,dir:{x:dx/l,z:dz/l}};
    before+=l;
  }
  return best;
}
