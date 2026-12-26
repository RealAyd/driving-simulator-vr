import {expect,it} from 'vitest';
import {warmUp} from '../../src/engine/warm';

const mesh=(after:number,over:{on?:boolean;bare?:boolean}={})=>{const m={asked:0,material:over.bare?null:{} as never,isEnabled:()=>over.on??true,getTotalVertices:()=>4,isReady:()=>++m.asked>after};return m};

it('asks each mesh that is drawn until it is ready, and no other',async()=>{
  const now=mesh(0),later=mesh(3),off=mesh(0,{on:false}),bare=mesh(0,{bare:true});
  await warmUp([now,later,off,bare]);
  expect([now.asked,later.asked,off.asked,bare.asked]).toEqual([1,4,0,0]);
});
it('does not wait for ever for one that never is, and lets the page have its turn',async()=>{
  let turns=0;const tick=setInterval(()=>turns++,5),t=performance.now();
  await warmUp([mesh(Infinity)],120);
  clearInterval(tick);
  expect(performance.now()-t).toBeLessThan(600);expect(turns).toBeGreaterThan(3);
});
it('says how many of them it has come to, never more than all',async()=>{
  const said:number[]=[],slow=(m:ReturnType<typeof mesh>)=>({...m,isReady:()=>{for(const t=performance.now();performance.now()-t<9;);return m.isReady()}});
  await warmUp([0,0,2,0,0,0].map(after=>slow(mesh(after))),undefined,share=>said.push(share));
  expect(said.length).toBeGreaterThan(1);expect(said).toEqual([...said].sort((a,b)=>a-b));
  expect(said[0]).toBeGreaterThan(0);expect(said.at(-1)).toBeLessThanOrEqual(1);
});
