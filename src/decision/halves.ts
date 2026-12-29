import type {Location,Road,Vec2} from '../contracts';
import {Line,overMiddle} from '../test/drivable';
import {surfaceAt} from '../world/roadGeometry';
import type {KerbFootprint} from '../world/townscape';
import {VEHICLE} from './inLane';
import {Way} from './stopLines';

/**
 * Where a road parts into two one-way halves ahead, or two join: the halves' lines on the map meet on the middle line, so the way went over
 * to it before the one and came off it only after the other, .1 m from cars coming the other way. There the car goes further to the left,
 * gently, as far as leaves room to the kerb. Last of all, and to the left only: nothing else of the way is another.
 */

/** Room to the middle line there, to the car's side (metres); to the kerb on its left, or as much as it had. */
const APART=.4,KERB=.4;
/** Looked at this far before and after the point (metres); moved across by at most SLOPE for each metre driven, and evened out over EVEN
 * metres to either side, that nothing of it is a corner. */
const NEAR=16,SLOPE=1/9,EVEN=4,REACH=10;
/** Not where it turns by more than this (radians) within TURN of the point, or right within RIGHT_IN: there it waits by the middle. */
const TURNS=.5,TURN=12,RIGHT_IN=30;
/** Not worth moving for less (metres). */
const LEAST=.05;
/** Half the car across and its length, and the furthest it is moved (metres). */
const HALF=.875,LONG=2.05,MOST=1;
/** Turned no sharper by it than this within a car's length (radians; .85 is as tight as it goes round), or than it was. */
const TIGHT=.8;
/** Room to a post or a bollard on its left (metres). */
const POST=.35;
/** Something parked on its left this near is gone round as planned (metres along, and across). */
const PARKED={along:14,across:5};

const known=new WeakMap<readonly Road[],Vec2[]>();
/** The points where a two-way road parts into two one-way halves, or comes out of them. */
export function halvesOf(place:Location):Vec2[]{
  const had=known.get(place.roads);if(had)return had;
  const ends=new Map<string,{at:Vec2;to:number;from:number;whole:number}>();
  for(const road of place.roads){
    if(!road.oneway&&road.lanes.count<2)continue;
    for(const [at,last] of [[road.centreline[0]!,false],[road.centreline.at(-1)!,true]] as const){
      const key=`${at.x.toFixed(1)},${at.z.toFixed(1)}`,e=ends.get(key)??{at,to:0,from:0,whole:0};
      if(!road.oneway)e.whole++;else if(last)e.to++;else e.from++;
      ends.set(key,e);
    }
  }
  const out=[...ends.values()].filter(e=>e.to&&e.from&&e.whole).map(e=>e.at);
  known.set(place.roads,out);return out;
}

const bend=(a:Vec2,b:Vec2)=>Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);

/** The way kept off the middle line where halves part and join (the same way where it is already). */
export function apartAtHalves(place:Location,path:Vec2[],parked:ReadonlyArray<Vec2&Partial<KerbFootprint>>=[]):Vec2[]{
  const points=halvesOf(place);
  if(!points.length||path.length<3)return path;
  const way=new Way(path),cars=parked.filter(c=>(c.halfLength??VEHICLE)>=VEHICLE),posts=parked.filter(c=>(c.halfLength??VEHICLE)<VEHICLE),moves:Array<{from:number;by:number[]}>=[];
  for(const s0 of passes(way,path,points)){
    const f=way.dir(s0),turns=(by:number,to:number)=>{for(let u=2;u<=to;u+=2)if(by*bend(f,way.dir(Math.max(0,Math.min(way.length,s0+by*u))))>TURNS||Math.abs(bend(f,way.dir(Math.max(0,Math.min(way.length,s0+by*u)))))>TURNS&&u<=TURN)return true;return false};
    if(turns(-1,TURN)||turns(1,RIGHT_IN))continue;
    const need=(s:number)=>{const m=overMiddle(place,way.at(s),way.dir(s),-9);return m<=-9?0:Math.min(MOST,APART+m)};
    // How far over each metre of it is to be, and may be.
    const from=Math.max(0,Math.ceil(s0-NEAR-REACH-EVEN)),n=Math.floor(Math.min(way.length,s0+NEAR+REACH+EVEN)-from)+1;
    const wants=Array.from({length:n},(_,i)=>Math.abs(from+i-s0)<=NEAR?need(from+i):0),far=Math.max(...wants);
    if(far<=LEAST)continue;
    // (Something parked there: the way round it is planned already.)
    if(cars.some(c=>beside(way,c,from-PARKED.along,from+n+PARKED.along)))continue;
    const may=wants.map((_,i)=>i&&i<n-1?room(place,way,from+i,posts):0);
    const by=wants.map((_,i)=>Math.max(0,Math.min(Math.max(...wants.map((w,j)=>w-Math.abs(i-j)*SLOPE)),Math.min(...may.map((m,j)=>m+Math.abs(i-j)*SLOPE)))));
    const even=by.map((_,i)=>{let sum=0,all=0;for(let k=-EVEN;k<=EVEN;k++){const w=EVEN+1-Math.abs(k);sum+=w*(by[i+k]??0);all+=w}return sum/all});
    if(Math.max(...even)>LEAST)moves.push({from,by:even});
  }
  if(!moves.length)return path;
  const moved=(moves:ReadonlyArray<{from:number;by:number[]}>)=>{
    const out:Vec2[]=[];let s=0;
    path.forEach((q,i)=>{
      const p=path[i-1],long=p?Math.hypot(q.x-p.x,q.z-p.z):0,n=p&&moves.some(m=>s+long>m.from&&s<m.from+m.by.length)?Math.max(1,Math.ceil(long)):1;
      for(let k=1;k<=n;k++){
        const u=s+long*k/n,at=k===n?q:way.at(u),by=Math.max(0,...moves.map(m=>{const i=Math.floor(u-m.from),k=u-m.from-i;return (m.by[i]??0)*(1-k)+(m.by[i+1]??0)*k}));
        if(!by){if(k===n)out.push(q);continue}
        const f=way.dir(u);out.push({x:at.x+f.z*by,z:at.z-f.x*by});
      }
      s+=long;
    });
    return out;
  };
  const line=Line.of(path),sharpest=(l:Line,from:number,to:number)=>{let most=0;for(let s=Math.max(0,from);s<Math.min(l.length,to);s+=.5)most=Math.max(most,l.turn(s));return most};
  // (Each looked at by itself: one that would have it turn too sharply is left out.)
  const gentle=moves.filter(m=>sharpest(new Line(moved([m])),m.from-2,m.from+m.by.length+2)<=Math.max(TIGHT,sharpest(line,m.from-2,m.from+m.by.length+2)));
  return gentle.length?moved(gentle):path;
}

/** Where along the way it goes by each point (metres), each time it does. */
function passes(way:Way,path:Vec2[],points:readonly Vec2[]):number[]{
  const out:number[]=[];let s=0;
  path.forEach((q,i)=>{
    const p=path[i-1];if(!p)return;
    const dx=q.x-p.x,dz=q.z-p.z,long=Math.hypot(dx,dz);
    if(long)for(const c of points){
      const on=((c.x-p.x)*dx+(c.z-p.z)*dz)/long;
      if(on<-.5||on>long+.5||Math.abs((c.x-p.x)*dz-(c.z-p.z)*dx)/long>5)continue;
      const at=Math.max(0,Math.min(way.length,s+on));if(!out.some(o=>Math.abs(o-at)<4))out.push(at);
    }
    s+=long;
  });
  return out;
}
/** Whether something parked is beside the way there, on its left. */
function beside(way:Way,c:Vec2,from:number,to:number):boolean{
  // (Further from the middle of that than the whole of it and more: nowhere beside it.)
  const m=way.at((from+to)/2);if(Math.hypot(c.x-m.x,c.z-m.z)>to-from+PARKED.across+3)return false;
  for(let s=Math.max(0,from);s<=Math.min(way.length,to);s+=2){const p=way.at(s),f=way.dir(s),on=(c.x-p.x)*f.x+(c.z-p.z)*f.z,left=(c.x-p.x)*f.z-(c.z-p.z)*f.x;if(Math.abs(on)<2&&left>-1&&left<PARKED.across)return true}
  return false;
}
/** How far to the left the car can go there with KERB beside it (metres). */
function room(place:Location,way:Way,s:number,posts:ReadonlyArray<Vec2&Partial<KerbFootprint>>):number{
  const p=way.at(s),f=way.dir(s);let least=MOST+KERB;
  for(const e of [-LONG,0,LONG]){
    let m=0;
    while(m<least&&surfaceAt(place,p.x+f.x*e+f.z*(HALF+m+.05),p.z+f.z*e-f.x*(HALF+m+.05))?.kind==='carriageway')m+=.05;
    least=Math.min(least,m);
  }
  for(const c of posts){
    const on=(c.x-p.x)*f.x+(c.z-p.z)*f.z,left=(c.x-p.x)*f.z-(c.z-p.z)*f.x;
    if(Math.abs(on)<LONG+1&&left>0)least=Math.min(least,left-HALF-Math.max(c.halfWidth??0,c.halfLength??0)-POST+KERB);
  }
  return Math.max(0,least-KERB);
}
