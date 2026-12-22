import {describe,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {surfaceAt} from '../../src/world/roadGeometry';
import {loadScene} from './decisionDrive';

/**
 * A quick sweep, not a check: `SWEEP=<route ids> OUT=<file> npx vitest run tests/unit/routeSweep.test.ts` moves the car
 * along each route's planned line and writes what fixed thing it touches (`w`, the half-width that does: .9 is the car's
 * own, 1 only just misses) and where its middle leaves the carriageway. The drives are the check; this finds where to look.
 */
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
describe('route sweep',()=>{
it.skipIf(!!env['SWEEP'])('runs only when asked',()=>{});
for(const r of DECISION_ROUTES.filter(r=>env['SWEEP']?.split(',').includes(r.id)))it(r.id,async()=>{
 const {place,keepClear,obstacles}=await loadScene(r);const path=decisionPath(place,r,keepClear)!;
 // resample at .5 m
 const pts:{x:number;z:number}[]=[];let carry=0;for(let i=1;i<path.length;i++){const a=path[i-1]!,b=path[i]!,l=Math.hypot(b.x-a.x,b.z-a.z);for(let s=carry;s<l;s+=.5)pts.push({x:a.x+(b.x-a.x)*s/l,z:a.z+(b.z-a.z)*s/l});carry=((carry-l)%.5+.5)%.5}
 const hits:Record<string,{w:number;at:number[]}>={};let off:number[][]=[];
 for(let i=4;i<pts.length-4;i++){const a=pts[i-3]!,b=pts[i+3]!,p=pts[i]!,heading=Math.atan2(b.x-a.x,-(b.z-a.z));
  if(!obstacles.firstCollision({position:{x:p.x,y:0,z:p.z},heading},1.0,2.2)){}else for(const w of [.8,.9,1.0]){const h=obstacles.firstCollision({position:{x:p.x,y:0,z:p.z},heading},w,2.15);if(h&&!h.startsWith('edge-barrier')){const o=hits[h];if(!o||w<o.w)hits[h]={w,at:[+p.x.toFixed(1),+p.z.toFixed(1)]};break}}
  if(surfaceAt(place,p.x,p.z)?.kind!=='carriageway'&&(!off.length||Math.hypot(off.at(-1)![0]!-p.x,off.at(-1)![1]!-p.z)>8))off.push([+p.x.toFixed(1),+p.z.toFixed(1)])}
 const {appendFileSync}=await import(/* @vite-ignore */ 'node:fs' as string);
 appendFileSync(env['OUT']??'routeSweep.jsonl',JSON.stringify({r:r.id,hits,off})+'\n');
},300000);
});
