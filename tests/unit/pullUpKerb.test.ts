import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {standsAt} from '../../src/decision/shifts';
import {loadScene} from './decisionDrive';

/**
 * A learner is taught to stop within about 30 cm of the kerb: the car in the picture does too, straight along it. A few kinds of place
 * here (a road of two lanes, no shift of its own, a road driven twice); every route:
 * `PULLUPS=<ids or all> [PART=1/3] npx vitest run tests/unit/pullUpKerb.test.ts --testTimeout=600000` (about 5 s a route).
 */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const wanted=env['PULLUPS']?.split(',').map(s=>s.trim())??['stafford-1','leeds-old-fire-station-2','huddersfield-1','leicester-wigston-1','pembroke-dock-2'];
const [part,of]=(env['PART']??'0/1').split('/').map(Number) as [number,number];
const LEAST=.2,MOST=.3;

describe('a pull-up leaves the car beside the kerb',()=>{
  const routes=ALL_ROUTES.filter(r=>(wanted.includes('all')||wanted.includes(r.id))&&r.challenges.some(c=>c.place.stopped)).filter((_,i)=>i%of===part%of);
  it.each(routes.map(r=>[r.id,r] as const))('%s',async(_id,route)=>{
    const {place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,wrong:string[]=[];
    for(const c of route.challenges){
      if(!c.place.stopped||!/pull(ing)? up/i.test(c.title))continue;
      const at=standsAt(place,path,c),gaps=at?[at.back,at.middle,at.front]:[];
      if(!gaps.length||gaps.some(g=>g===null||g<LEAST||g>MOST))wrong.push(`${c.id}: ${gaps.map(g=>g===null?'no kerb':g.toFixed(2)).join(', ')||'not on its way'} m from the kerb at its back, middle and front`);
    }
    expect(wrong).toEqual([]);
  },120_000);
});
