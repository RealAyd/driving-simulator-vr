import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {ownWays} from '../../src/actors/ownWays';
import {decisionPath} from '../../src/decision/plan';
import {loadScene} from './decisionDrive';

/**
 * Nothing solid (a building, wall, tree, lamp post, sign) stands where the learner's car or one of a route's own road
 * users goes. `SOLID=<route ids or all> [PART=1/4] [OUT=<file>] npx vitest run tests/unit/solidWays.test.ts` tries those
 * and lists what is too near, how near (metres from the middle of its way) and how far along it.
 */
type P={x:number;z:number};
type Solid={id?:string;kind?:string;position:P;size?:{width?:number;depth?:number};headingDeg?:number};
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['SOLID']?.split(',').map(s=>s.trim()),[part,of]=(env['PART']??'0/1').split('/').map(Number) as [number,number];
const routes=wanted?ALL_ROUTES.filter(r=>wanted.includes('all')||wanted.includes(r.id)).filter((_,i)=>i%of===part):ALL_ROUTES.filter(r=>r.id==='lanark-1');
/** From the middle of each to its side (the learner's with a little to spare; metres). */
const HALF={learner:1,car:.9,cyclist:.35,pedestrian:.25};
/** The things are looked up by squares this big, along the way every STEP; the last END of a way is not looked at: road
 * users drive out of the map there, through its edge (metres). */
const SQUARE=12,STEP=.8,END=5;

/** The things near each place. */
function squares(solids:readonly Solid[]){
  const grid=new Map<string,Solid[]>(),key=(x:number,z:number)=>`${Math.floor(x/SQUARE)},${Math.floor(z/SQUARE)}`;
  for(const s of solids){
    const r=Math.hypot(s.size?.width??.5,s.size?.depth??.5)/2+HALF.learner;
    for(let x=Math.floor((s.position.x-r)/SQUARE);x<=Math.floor((s.position.x+r)/SQUARE);x++)for(let z=Math.floor((s.position.z-r)/SQUARE);z<=Math.floor((s.position.z+r)/SQUARE);z++){
      const k=`${x},${z}`,has=grid.get(k);
      if(has)has.push(s);else grid.set(k,[s]);
    }
  }
  return (p:P)=>grid.get(key(p.x,p.z))??[];
}
/** How far a point is outside a thing (0: inside it). */
function outside(p:P,s:Solid):number{
  const h=(s.headingDeg??0)*Math.PI/180,dx=p.x-s.position.x,dz=p.z-s.position.z,fx=Math.sin(h),fz=-Math.cos(h);
  return Math.hypot(Math.max(0,Math.abs(dx*fx+dz*fz)-(s.size?.depth??.3)/2),Math.max(0,Math.abs(-dx*fz+dz*fx)-(s.size?.width??.3)/2));
}
/** What is nearer to a way than `half`, how near, and where along it. */
function touched(way:readonly P[],half:number,near:(p:P)=>readonly Solid[]):string[]{
  const hits=new Map<string,{gap:number;from:number;to:number}>();
  const long=way.reduce((l,p,i)=>i?l+Math.hypot(p.x-way[i-1]!.x,p.z-way[i-1]!.z):0,0);
  let gone=0;
  for(let i=1;i<way.length;i++){
    const a=way[i-1]!,b=way[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);
    for(let s=0;s<l&&gone+s<long-END;s+=STEP){
      const p={x:a.x+(b.x-a.x)*s/l,z:a.z+(b.z-a.z)*s/l};
      for(const q of near(p)){
        const gap=outside(p,q);
        if(gap>=half)continue;
        const k=`${q.kind??'thing'} ${q.id??''}`,h=hits.get(k),at=Math.round(gone+s);
        if(h){h.gap=Math.min(h.gap,gap);h.to=at}else hits.set(k,{gap,from:at,to:at});
      }
    }
    gone+=l;
  }
  return [...hits].map(([k,h])=>`${k}: ${h.gap.toFixed(2)} m, ${h.from} to ${h.to} m along`);
}

describe('nothing solid is in anyone’s way',()=>{
  for(const route of routes)it(route.id,async()=>{
    const {place,layout,keepClear,signs}=await loadScene(route),way=decisionPath(place,route,keepClear);
    const near=squares([...place.blocks,...(layout?.colliders??[]),...signs.colliders] as Solid[]);
    const own=ownWays(place,route.actors.map(a=>({id:a.id,body:a.kind??'car',path:a.path.map(p=>({x:p.x,z:p.z}))})));
    const found=[...(way?touched(way,HALF.learner,near).map(t=>`the learner: ${t}`):['the learner has no way']),
      ...route.actors.flatMap((a,i)=>touched(own[i]!.path,HALF[a.kind??'car'],near).map(t=>`${a.id}: ${t}`))];
    if(env['OUT']){const {appendFileSync}=await node('node:fs');appendFileSync(env['OUT'],JSON.stringify({route:route.id,found})+'\n');return}
    expect(found).toEqual([]);
  },600_000);
});
