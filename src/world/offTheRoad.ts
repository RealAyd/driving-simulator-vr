import type {Location,Vec2} from '../contracts';
import {cutToSide} from './polygons';
import {areaOf,surfaceAt} from './roadGeometry';

/** How far apart an outline is looked at, how far round a point clear ground is looked for, and in how many directions (metres). */
const EVERY=.25,ROUND=6,STEP=.1,WAYS=24;
/** No more of a building than this is cut away; none is that reaches further over the road; and how far back from a kerb with no pavement
 * its wall goes (metres). */
const MOST=.4,OVER=1.5,KERB=.5;

/** The places on an outline, its corners first, that `on` holds for. */
function* reaching(ring:readonly Vec2[],on:(p:Vec2)=>boolean):Generator<Vec2>{
  for(const p of ring)if(on(p))yield p;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length]!,n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/EVERY);
    for(let k=1;k<n;k++){const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};if(on(p))yield p}
  }
}

const round=(p:Vec2,d:number,f:(q:Vec2)=>boolean)=>{for(let k=0;k<WAYS;k++){const a=k*2*Math.PI/WAYS;if(f({x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d}))return true}return false};
/**
 * A building's outline kept off the road: one the map has a little over the kerb goes back to the back of the pavement there, or
 * half a metre from the kerb where there is no pavement. One of its walls is moved in, so a house stays a house with its roof. The
 * outline itself where it is clear; null where it reaches too far over, or too much of the building would go.
 */
export function offTheRoad(location:Location,ring:readonly Vec2[]):readonly Vec2[]|null{
  const road=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind==='carriageway',over=[...reaching(ring,road)];
  if(!over.length)return ring;
  if(over.some(p=>!round(p,OVER,q=>!road(q))))return null;
  return cutBack(ring,road,p=>!!surfaceAt(location,p.x,p.z)||round(p,KERB,road),areaOf(ring));
}
/** The same for one with no more than a corner over: to the kerb itself, where there is no room for that. */
export const cornerOff=(location:Location,ring:readonly Vec2[]):readonly Vec2[]=>{
  const road=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind==='carriageway';
  return offTheRoad(location,ring)??cutBack(ring,road,road,areaOf(ring))??ring;
};
function cutBack(from:readonly Vec2[],road:(p:Vec2)=>boolean,taken:(p:Vec2)=>boolean,whole:number):Vec2[]|null{
  let ring=[...from];
  for(let round=0;round<8;round++){
    const p=reaching(ring,road).next().value as Vec2|undefined;
    if(!p)return ring;
    // Which way clear ground is nearest.
    let way:Vec2|null=null;
    for(let d=STEP;d<=ROUND&&!way;d+=STEP)for(let k=0;k<WAYS&&!way;k++){
      const a=k*2*Math.PI/WAYS,u={x:Math.cos(a),z:Math.sin(a)};
      if(!taken({x:p.x+u.x*d,z:p.z+u.z*d}))way=u;
    }
    if(!way)return null;
    // The wall that most faces the road there is moved straight in until the place is clear; the next, where that takes too much.
    const {x,z}=way,walls=ring.flatMap((a,i)=>{
      const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      if(l<.3)return [];
      const u={x:(b.x-a.x)/l,z:(b.z-a.z)/l},faces=x*-u.z+z*u.x;
      return [{u,inward:faces>0?1 as const:-1 as const,faces:Math.abs(faces)}];
    }).sort((a,b)=>b.faces-a.faces);
    let best:Vec2[]|null=null;
    for(const {u,inward,faces} of walls){
      if(faces<.1)break;
      let to:Vec2|null=null;
      for(let d=STEP;d<=ROUND&&!to;d+=STEP){const q={x:p.x-u.z*inward*d,z:p.z+u.x*inward*d};if(!taken(q))to=q}
      if(!to)continue;
      const cut=cutToSide(ring,to,{x:to.x+u.x,z:to.z+u.z},inward).filter((q,k,all)=>{const n=all[(k+1)%all.length]!;return Math.hypot(q.x-n.x,q.z-n.z)>.05});
      if(cut.length>2&&areaOf(cut)>=whole*(1-MOST)){best=cut;break}
    }
    if(!best)return null;
    ring=best;
  }
  return null;
}
