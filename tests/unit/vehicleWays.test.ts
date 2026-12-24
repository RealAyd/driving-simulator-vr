import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {ownWays} from '../../src/actors/ownWays';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

/**
 * A route's own cars and cyclists keep to the road: no wheel off the carriageway, all along the way each one goes.
 * `WAYS=<route ids or all> [PART=1/4] [OUT=<file>] npx vitest run tests/unit/vehicleWays.test.ts` (about 2 s a route) tries
 * those, and writes a way moved over on to the road for each that leaves it: `python3 -I
 * tools/centres/finish/putways.py <file>` puts them in the route files. (Look at one that moves far: it may need planning again.)
 */
type P={x:number;z:number};
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['WAYS']?.split(',').map(s=>s.trim()),[part,of]=(env['PART']??'0/1').split('/').map(Number) as [number,number];
const routes=wanted?ALL_ROUTES.filter(r=>wanted.includes('all')||wanted.includes(r.id)).filter((_,i)=>i%of===part):ALL_ROUTES.filter(r=>r.id==='newtown-1');
/** From the middle to the wheels each side: a car's; a cyclist's are in line. */
const WHEELS={car:.8,cyclist:.1},SPARE=.15,STEP=1.3;
/** Known, and left: Atherton's car comes out of a yard; Lichfield's and Newport's cross a gap in the map's road, at a crossroads and under a bridge. */
const LEFT=['atherton-manchester-1@mini-car','lichfield-1@walsall-car','newport-isle-of-wight-1@river-mini-car'];

function everyStep(path:readonly P[]):P[]{
  const out=[path[0]!];let left=STEP;
  for(let i=1;i<path.length;i++){
    let a=path[i-1]!;const b=path[i]!;
    for(let l=Math.hypot(b.x-a.x,b.z-a.z);;l=Math.hypot(b.x-a.x,b.z-a.z)){
      if(l<left){left-=l;break}
      a={x:a.x+(b.x-a.x)*left/l,z:a.z+(b.z-a.z)*left/l};out.push(a);left=STEP;
    }
  }
  return out;
}
/** The way at each point, and a point so far to the right of it. */
const beside=(p:readonly P[])=>{
  const right=p.map((_,i)=>{const a=p[Math.max(0,i-1)]!,b=p[Math.min(p.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1;return {x:-(b.z-a.z)/l,z:(b.x-a.x)/l}});
  return (i:number,m:number):P=>({x:p[i]!.x+right[i]!.x*m,z:p[i]!.z+right[i]!.z*m});
};

/** Where a wheel is off the road, and the way moved over until none is (gently: 85 mm a metre), or null for one that never leaves it. */
function keptOn(way:readonly P[],wheels:number,on:(p:P)=>boolean):{off:P[];way:P[]}|null{
  let pts=everyStep(way);
  const offs=()=>{const at=beside(pts);return pts.filter((_,i)=>![-1,1].every(s=>on(at(i,s*wheels))||on(at(i,s*(wheels-.25)))))};
  const off=offs();
  if(off.length<2)return null;
  for(let pass=0;pass<4;pass++){
    const at=beside(pts),half=wheels+SPARE,fits=(i:number,m:number)=>on(at(i,m-half))&&on(at(i,m+half));
    const want=pts.map((_,i)=>{
      for(let m=0;m<=6;m+=.1)for(const k of [m,-m])if(fits(i,k))return k;
      // (Too narrow for that: the road's middle.)
      let l=0,r=0;while(l<3&&on(at(i,-l)))l+=.1;while(r<3&&on(at(i,r)))r+=.1;
      return l+r>1.6?(r-l)/2:0;
    });
    const move=want.map((_,i)=>{
      let best=0;
      for(let j=Math.max(0,i-60);j<Math.min(want.length,i+61);j++){const v=Math.sign(want[j]!)*Math.max(0,Math.abs(want[j]!)-.085*STEP*Math.abs(i-j));if(Math.abs(v)>Math.abs(best))best=v}
      return best;
    });
    if(!move.some(m=>Math.abs(m)>.02))break;
    pts=pts.map((_,i)=>at(i,move[i]!));
  }
  return {off,way:pts};
}

async function check(route:DecisionRoute){
  const {place}=await loadScene(route),on=(p:P)=>surfaceAt(place,p.x,p.z)?.kind==='carriageway',found:string[]=[],better:object[]=[];
  for(const a of route.actors){
    const kind=a.kind??'car';
    if(kind==='pedestrian'||LEFT.includes(`${route.id}@${a.id}`))continue;
    const r=keptOn(ownWays(place,[{body:kind,path:a.path.map(p=>({x:p.x,z:p.z}))}])[0]!.path,WHEELS[kind],on);
    if(!r)continue;
    found.push(`${a.id}: off the road for ${Math.round(r.off.length*STEP)} m, from ${r.off[0]!.x.toFixed(0)},${r.off[0]!.z.toFixed(0)}`);
    better.push({route:route.id,actor:a.id,path:r.way.map(p=>[+p.x.toFixed(1),+p.z.toFixed(1)])});
  }
  return {found,better};
}

describe('a route\'s own vehicles keep to the road',()=>{
  for(const route of routes)it(route.id,async()=>{
    const {found,better}=await check(route);
    if(env['OUT']&&better.length){
      const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string);
      appendFileSync(env['OUT'],better.map(b=>JSON.stringify(b)+'\n').join(''));
    }
    expect(found).toEqual([]);
  },120_000);
  it('moves a way that runs along the verge over on to the road, and leaves one on the road as it is',()=>{
    const road=(p:P)=>Math.abs(p.z)<3,line=(z:number)=>[{x:0,z},{x:60,z}];
    expect(keptOn(line(1.5),.8,road)).toBeNull();
    const {way,off}=keptOn([{x:0,z:1.5},{x:20,z:1.5},{x:40,z:4},{x:60,z:4}],.8,road)!;
    expect(off.length).toBeGreaterThan(10);
    expect(Math.max(...way.map(p=>p.z))).toBeLessThanOrEqual(2.25);
    expect(way[0]!.z).toBeCloseTo(1.5,1);
  });
});
