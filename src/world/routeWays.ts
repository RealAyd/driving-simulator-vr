import type {Location,Vec2} from '../contracts';

/**
 * Where a route's own people walk and its cars drive (location.gather): nothing solid stands there. Their ways follow the
 * map's roads; what stands beside those is measured or typical (lamps, bollards, hedges, trees), and some of it stood in
 * the way of a car close by a splitter island, or of someone walking straight across a street.
 */

/** Whether a point is nearer than `walk` metres to where the route's people walk, or `drive` to the middle of where its
 * cars drive (neither over CELL). */
export type InTheWay=(p:Vec2,walk:number,drive:number)=>boolean;
const EVERY=.5,CELL=2;

export function inTheWay({gather}:Pick<Location,'gather'>):InTheWay{
  const cells=new Map<number,Array<Vec2&{car:boolean}>>(),key=(i:number,j:number)=>i*100003+j;
  const add=(way:readonly Vec2[],car:boolean)=>way.forEach((q,i)=>{
    const p=way[Math.max(0,i-1)]!,n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/EVERY));
    for(let k=1;k<=n;k++){
      const at={x:p.x+(q.x-p.x)*k/n,z:p.z+(q.z-p.z)*k/n,car},c=key(Math.floor(at.x/CELL),Math.floor(at.z/CELL));
      (cells.get(c)??cells.set(c,[]).get(c)!).push(at);
    }
  });
  gather?.clear.forEach(w=>add(w,false));
  gather?.driven.forEach(w=>add(w,true));
  if(!cells.size)return ()=>false;
  return (p,walk,drive)=>{
    const i=Math.floor(p.x/CELL),j=Math.floor(p.z/CELL);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells.get(key(i+a,j+b))??[])if(Math.hypot(q.x-p.x,q.z-p.z)<(q.car?drive:walk))return true;
    return false;
  };
}

/** Half a gateway, for someone on foot and for a car (metres), and the shortest piece of hedge or wall left beside one. */
const GATE=.65,GATES=1.3,PIECE=.5;
/** A hedge, wall or fence from `a` to `b`, with a gateway wherever a route's people or cars go through it. */
export function withGateways(a:Vec2,b:Vec2,inWay:InTheWay):Array<[Vec2,Vec2]>{
  const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(l/.2)),at=(k:number)=>({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});
  const open=Array.from({length:n+1},(_,k)=>inWay(at(k),GATE,GATES));
  if(!open.includes(true))return [[a,b]];
  const out:Array<[Vec2,Vec2]>=[];
  for(let k=0;k<=n;k++){
    if(open[k])continue;
    const from=k;while(k<n&&!open[k+1])k++;
    if((k-from)/n*l>=PIECE)out.push([at(from),at(k)]);
  }
  return out;
}

/** A post, lamp or sign this near one of the places kept clear (`kerbClear`: src/decision/kerbClear.ts) is the one meant; a
 * bus stop's pole there goes this far back (metres). */
export const CLEARED=.5;

/**
 * Whether a sign's post or a splitter island's bollard is left out at a place: it would stand where a route's own people
 * walk or its cars drive, or it is one named in `kerbClear`.
 */
export function takenAway(location:Pick<Location,'gather'|'kerbClear'>):(p:Vec2)=>boolean{
  const inWay=inTheWay(location);
  return p=>inWay(p,.35,1.15)||!!location.kerbClear?.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<CLEARED);
}

/** Whether a place is by a scenario of a set that is to look busier (gather.busy). */
export function busyRound({gather}:Pick<Location,'gather'>):(p:Vec2)=>boolean{
  const at=gather?.busy?gather.at:[];
  return p=>at.some(q=>Math.abs(q.x-p.x)<BUSY_ROUND&&Math.abs(q.z-p.z)<BUSY_ROUND);
}
/** How near (metres, each way). */
const BUSY_ROUND=85;

/** Whether a place is ahead at one of a busy set's questions, near enough to be seen well: within `far` metres of where the car is then, to that side of it. */
export function aheadAtQuestions({gather}:Pick<Location,'gather'>,far:number):(p:Vec2)=>boolean{
  const looks=gather?.busy?gather.seen??[]:[];
  return p=>looks.some(([car,at])=>{
    const dx=p.x-car.x,dz=p.z-car.z,d=Math.hypot(dx,dz);if(d>far||d<1)return false;
    const ax=at.x-car.x,az=at.z-car.z,l=Math.hypot(ax,az);
    return l<1||(dx*ax+dz*az)/d/l>.35;
  });
}
/** Whether a road is one the learner drives on at a question (gather.seen: from where the car is then to what it is about or where it ends). */
export function drivenAtQuestions({gather}:Pick<Location,'gather'>):(on:(p:Vec2)=>boolean)=>boolean{
  const at=[...(gather?.seen??[]).flat(),...(gather?.at??[])];
  return on=>at.some(on);
}
