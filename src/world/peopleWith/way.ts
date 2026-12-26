import type {Vec2} from '../../contracts';
import type {FigurePose,Person,Walker} from '../crowd';
import {CANE,DOG,GOES,PRAM,THINGS,dogSide,hash,type Thing} from './things';

/**
 * How someone with a pram, a dog, a wheelchair or a cane walks their stretch of pavement, there and back. As everybody else
 * (crowd.ts), but they slow to a stop and set off gently, and turn round as one does with it: about the pram's back wheels, the
 * dog led round. A pure function of simulated time, so that every place they can be is known before they are put there.
 */
export interface WithThing extends Walker{with:Thing}

/** Slowing and setting off (m/s²); standing before turning round, and after (seconds). */
const GENTLY=.9,BEFORE=.7,AFTER=.35;
/** Turning right round (seconds). */
const ROUND:Readonly<Record<Thing,number>>={pram:3.6,dog:3,wheelchair:3,cane:2.6};
/** They come back to their line within so many metres of setting off (after going round the dog, they are beside it). */
const LINE=5;

const ease=(f:number)=>{const k=Math.max(0,Math.min(1,f));return k*k*(3-2*k)};
/** Metres gone `t` seconds after setting off on a leg of `d` metres at `v`, slowing to stop at its end; and how long it takes. */
function gone(t:number,d:number,v:number):number{
  const top=Math.min(v,Math.sqrt(d*GENTLY)),ramp=top/GENTLY,all=d/top+ramp;
  if(t<=0)return 0;
  if(t>=all)return d;
  if(t<ramp)return GENTLY*t*t/2;
  if(t>all-ramp)return d-GENTLY*(all-t)**2/2;
  return top*(t-ramp/2);
}
const legTime=(d:number,v:number)=>{const top=Math.min(v,Math.sqrt(d*GENTLY));return d/top+top/GENTLY};

/** What they turn about, from where they stand: to their right, and ahead (metres). `way`: 1 turning right. */
function about(p:WithThing,way:1|-1):[number,number]{
  if(p.with==='pram')return [0,PRAM.behind];
  // (Towards the dog, they walk round it; away from it, it walks round them.)
  if(p.with==='dog'){const side=dogSide(p.id);return side===way?[side*DOG.aside,DOG.ahead]:[0,0]}
  return [0,0];
}

export function poseWith(p:WithThing,t:number):FigurePose{
  const dx=p.b.x-p.a.x,dz=p.b.z-p.a.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;
  const walk=legTime(L,p.speed),round=ROUND[p.with],leg=walk+BEFORE+round+AFTER,cycle=2*leg;
  const time=p.offset/p.speed+t,c=((time%cycle)+cycle)%cycle,laps=Math.floor(time/cycle),back=c>=leg,inLeg=back?c-leg:c;
  // Going this way: along the stretch, or back. Their right is (−uz, ux) of the way they face.
  const s=back?-1:1,fx=ux*s,fz=uz*s,rx=-fz,rz=fx,forward=Math.atan2(fx,-fz);
  // They turn by way of the wall, never of the road.
  const turn:1|-1=rx*p.out.x+rz*p.out.z>=0?1:-1,start=about(p,(-turn) as 1|-1),end=about(p,turn);
  // (Setting off: the last turn left them the other side of what they turned about.)
  const from={right:-start[0],ahead:-start[1]},to={right:-end[0],ahead:-end[1]};
  const o=back?p.b:p.a,e=back?p.a:p.b,D=L+to.ahead-from.ahead,k=gone(inLeg*(legTime(D,p.speed)/walk),D,p.speed);
  const before=(laps*2+(back?1:0))*L+k;
  if(inLeg<walk+BEFORE){
    const near=Math.min(LINE,D/2),a=1-ease(k/near),b=ease((k-D+near)/near),side=from.right*a+to.right*b;
    // (Facing the way they go, as they come to their line and leave it.)
    const slope=(from.right*-dease(k/near)+to.right*dease((k-D+near)/near))/near;
    return {x:o.x+fx*(from.ahead+k)+rx*side,y:p.y,z:o.z+fz*(from.ahead+k)+rz*side,heading:forward+Math.atan(slope),stride:before,walking:inLeg<walk};
  }
  const h=forward+turn*Math.PI*ease((inLeg-walk-BEFORE)/round);
  const [r,f]=end,sin=Math.sin(h),cos=Math.cos(h);
  return {x:e.x-(cos*r+sin*f),y:p.y,z:e.z-(sin*r-cos*f),heading:h,stride:before,walking:false};
}
/** How steep `ease` is there. */
const dease=(f:number)=>f<=0||f>=1?0:6*f*(1-f);

/** The ground they and what they have with them stand on at a pose: each a ball, x, z and its radius (metres). */
export function ground(p:{id:string;with:Thing},q:{x:number;z:number;heading:number;walking:boolean}):Array<{x:number;z:number;r:number}>{
  const sin=Math.sin(q.heading),cos=Math.cos(q.heading),at=(right:number,ahead:number,r:number)=>({x:q.x+cos*right+sin*ahead,z:q.z+sin*right-cos*ahead,r});
  if(p.with==='pram')return [at(0,0,.28),at(0,.5,.3),at(0,PRAM.behind+.05,.32),at(0,PRAM.behind+.42,.26)];
  if(p.with==='wheelchair')return [at(0,-.08,.38),at(0,.3,.3)];
  if(p.with==='dog'){const side=dogSide(p.id);return [at(0,0,.28),at(side*DOG.aside,DOG.ahead+.25,.17),at(side*DOG.aside,DOG.ahead-.2,.17)]}
  // (Brought in as they stand and turn.)
  return q.walking?[at(0,0,.28),at(0,.6,.1),at(0,CANE.long-.2,.1)]:[at(0,0,.28),at(0,.45,.1)];
}

/** About one group in so many has something with them. */
export const ONE_IN=6;
/** Kept between them, all they have with them, and anybody else (metres). */
const CLEAR=.12;

const EIGHTH=8;
const far=(p:Vec2,a:Vec2,b:Vec2)=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)};
const line=(p:Person):[Vec2,Vec2]=>p.kind==='walker'?[p.a,p.b]:[p,p];

/**
 * Gives about one group in six something, of those walking on their own where there is room for it: all of it, the whole way and as
 * they turn round, on ground that is `free` (a place, and how much room round it), and clear of everybody else's way. Their stretch
 * is made a little shorter at its ends where that is what it takes.
 */
export function giveThings(people:Person[],free:(p:Vec2,room:number)=>boolean):void{
  const near=new Map<string,Person[]>(),cell=(v:number)=>Math.floor(v/40);
  for(const p of people){const [a,b]=line(p);for(let i=cell(Math.min(a.x,b.x)-2);i<=cell(Math.max(a.x,b.x)+2);i++)for(let j=cell(Math.min(a.z,b.z)-2);j<=cell(Math.max(a.z,b.z)+2);j++){const k=`${i},${j}`;(near.get(k)??near.set(k,[]).get(k)!).push(p)}}
  // (Two abreast walk the same stretch side by side: one group. Whoever is with a child, or talking, is left as they are.)
  const alone=(p:Walker)=>!p.child&&!people.some(o=>o!==p&&o.kind==='walker'&&o.offset===p.offset&&o.speed===p.speed);
  const walkers=people.filter((p):p is Walker=>p.kind==='walker'),single=walkers.filter(alone);
  const groups=single.length+(walkers.length-single.length)/2+people.filter(p=>p.kind==='stander').length*.75;
  let left=Math.round(groups/ONE_IN);
  const count:Record<Thing,number>={pram:0,dog:0,wheelchair:0,cane:0};
  // (Prams and dogs are seen most, then wheelchairs; a cane least.)
  const SHARE:Record<Thing,number>={pram:3,dog:3,wheelchair:2,cane:1};
  for(const p of [...single].sort((a,b)=>hash(a.id+a.offset)-hash(b.id+b.offset))){
    if(left<=0)break;
    const kinds=[...THINGS].sort((a,b)=>count[a]/SHARE[a]-count[b]/SHARE[b]);
    const mind=[...new Set([p.a,p.b].flatMap(q=>near.get(`${cell(q.x)},${cell(q.z)}`)??[]))].filter(o=>o!==p);
    let found:WithThing|null=null;
    for(const kind of kinds)if((found=fits(p,kind,mind,free)))break;
    if(!found)continue;
    people[people.indexOf(p)]=found;for(const l of near.values()){const i=l.indexOf(p);if(i>=0)l[i]=found}
    count[found.with]++;left--;
  }
}

/** Someone with `kind`, where there is room for it on their stretch, or most of it. */
function fits(p:Walker,kind:Thing,others:readonly Person[],free:(p:Vec2,room:number)=>boolean):WithThing|null{
  const L=Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z),u={x:(p.b.x-p.a.x)/L,z:(p.b.z-p.a.z)/L};
  // (Or a little nearer the wall, or the kerb.)
  for(const off of [0,1.5,3])for(const over of [0,.3,-.3,.6]){
    if(L-2*off<10)return null;
    const ox=p.out.x*over,oz=p.out.z*over,q:WithThing={...p,with:kind,a:{x:p.a.x+u.x*off+ox,z:p.a.z+u.z*off+oz},b:{x:p.b.x-u.x*off+ox,z:p.b.z-u.z*off+oz},speed:GOES[kind].speed*(.94+hash(p.id)%13/100)};
    const l=L-2*off,cycle=2*(legTime(l,q.speed)+BEFORE+ROUND[kind]+AFTER);
    const times:number[]=[];
    for(let t=0;t<cycle;t+=.3)times.push(t);
    // (All of it has to be clear, so the order is free: every eighth moment first, as what is in the way is mostly there for a few in
    // a row; and the other people before the ground, which takes the longest to look at.)
    let ok=true;
    for(let from=0;from<EIGHTH&&ok;from++)for(let k=from;k<times.length&&ok;k+=EIGHTH)ok=ground(q,poseWith(q,times[k]!-q.offset/q.speed)).every(g=>others.every(o=>{
      if(isWith(o))return clearOf(g,o);
      const [a,b]=line(o);return far(g,a,b)>g.r+.28+CLEAR;
    })&&free(g,g.r));
    if(ok)return q;
  }
  return null;
}
/** Clear of all the ground somebody else with something covers: their line, and as wide as they are to either side and beyond its ends. */
const clearOf=(g:Vec2&{r:number},o:WithThing)=>far(g,o.a,o.b)>g.r+CLEAR+(o.with==='pram'?1.3:o.with==='cane'?1.2:o.with==='dog'?1.1:.6);
export const isWith=(p:Person):p is WithThing=>p.kind==='walker'&&!!(p as Partial<WithThing>).with;
