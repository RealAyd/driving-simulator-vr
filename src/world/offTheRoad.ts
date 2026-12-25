import type {Location,Vec2} from '../contracts';
import {cutToSide} from './polygons';
import {areaOf,surfaceAt} from './roadGeometry';

/** How far apart an outline is looked at, how far round a point clear ground is looked for, and in how many directions (metres). */
const EVERY=.25,ROUND=6,STEP=.1,WAYS=24;
/** No more of a building than this is cut away. */
const MOST=.4;

/** The places on an outline, its corners first, that `on` holds for. */
function* reaching(ring:readonly Vec2[],on:(p:Vec2)=>boolean):Generator<Vec2>{
  for(const p of ring)if(on(p))yield p;
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length]!,n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/EVERY);
    for(let k=1;k<n;k++){const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n};if(on(p))yield p}
  }
}

/**
 * A building's outline kept off the road: one the map has a little over the kerb (a corner, mostly) goes back to the back of the
 * pavement there, or to the kerb where there is no pavement, or no room for that. One of its walls is moved in, so a house
 * stays a house with its roof. The outline itself where it is clear, or where too much of the building would go.
 */
export function offTheRoad(location:Location,ring:readonly Vec2[]):readonly Vec2[]{
  const road=(p:Vec2)=>surfaceAt(location,p.x,p.z)?.kind==='carriageway';
  if(reaching(ring,road).next().done)return ring;
  const whole=areaOf(ring);
  return cutBack(ring,road,p=>!!surfaceAt(location,p.x,p.z),whole)??cutBack(ring,road,road,whole)??ring;
}
function cutBack(from:readonly Vec2[],road:(p:Vec2)=>boolean,taken:(p:Vec2)=>boolean,whole:number):Vec2[]|null{
  let ring=[...from];
  for(let round=0;round<8;round++){
    const p=reaching(ring,road).next().value as Vec2|undefined;
    if(!p)return ring;
    // The nearest clear ground.
    let clear:Vec2|null=null;
    for(let d=STEP;d<=ROUND&&!clear;d+=STEP)for(let k=0;k<WAYS&&!clear;k++){
      const a=k*2*Math.PI/WAYS,q={x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d};
      if(!taken(q))clear=q;
    }
    if(!clear)return null;
    // The wall that most faces the road there, moved in as far as that; the next, where that takes too much.
    const n={x:clear.x-p.x,z:clear.z-p.z},walls=ring.flatMap((a,i)=>{
      const b=ring[(i+1)%ring.length]!,l=Math.hypot(b.x-a.x,b.z-a.z);
      return l<.3?[]:[{x:(b.x-a.x)/l,z:(b.z-a.z)/l}];
    }).map(u=>({u,faces:Math.abs(n.x*-u.z+n.z*u.x)})).sort((a,b)=>b.faces-a.faces);
    let best:Vec2[]|null=null;
    for(const {u,faces} of walls){
      if(faces<.02)break;
      const cut=cutToSide(ring,clear,{x:clear.x+u.x,z:clear.z+u.z},n.x*-u.z+n.z*u.x>0?1:-1).filter((q,k,all)=>{const n=all[(k+1)%all.length]!;return Math.hypot(q.x-n.x,q.z-n.z)>.05});
      if(cut.length>2&&areaOf(cut)>=whole*(1-MOST)){best=cut;break}
    }
    if(!best)return null;
    ring=best;
  }
  return null;
}
