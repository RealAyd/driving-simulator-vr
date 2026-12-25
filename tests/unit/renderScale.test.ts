import {expect,it} from 'vitest';
import {AdaptiveScale,settleLevel} from '../../src/engine/renderScale';

const run=(s:AdaptiveScale,seconds:number,fps:number)=>{for(let t=0;t<seconds;t+=.5)s.update(.5,fps);return s.level};

it('sharper while the phone keeps up, coarser when it struggles, and no switching back and forth',()=>{
  const s=new AdaptiveScale(1.5);
  expect(s.level).toBe(1.5);
  expect(run(s,7,60)).toBe(1.25);
  expect(run(s,7,60)).toBe(1);
  // Struggles at 1: back to 1.25, and stays there for a minute even when fast again.
  expect(run(s,3.5,30)).toBe(1.25);
  expect(run(s,30,60)).toBe(1.25);
  expect(run(s,33,60)).toBe(1);
  // Never coarser than where it started.
  expect(run(new AdaptiveScale(1.5),10,20)).toBe(1.5);
  // A short dip does nothing.
  expect(run(s,2,30)).toBe(1);
});

it('in the headset: starts at full sharpness and steps back no further than a given level when the phone struggles',()=>{
  const s=new AdaptiveScale(1,1.5);
  expect(s.level).toBe(1);
  expect(run(s,3.5,30)).toBe(1.25);
  expect(run(s,3.5,30)).toBe(1.5);
  expect(run(s,10,20)).toBe(1.5);
});

it('a phone struggling where it starts steps one level coarser (not to a third), and each failed sharper try waits longer',()=>{
  const s=new AdaptiveScale(2,2.5);
  expect(run(s,3.5,30)).toBe(2.5);
  expect(run(s,10,20)).toBe(2.5);
  // Fast again: back to 2 once a minute has passed since 2 was given up on.
  expect(run(s,55,60)).toBe(2);
  // Fails again at 2: the next try waits two minutes, not one.
  expect(run(s,3.5,30)).toBe(2.5);
  expect(run(s,90,60)).toBe(2.5);
  expect(run(s,32,60)).toBe(2);
});

it('sharper than where it started, it steps back at a little under 60 frames a second, not only at a halved rate',()=>{
  const s=new AdaptiveScale(2,2.5);
  expect(run(s,7,60)).toBe(1.5);
  expect(run(s,3.5,48)).toBe(2);
  // At the start's level, 48 is kept (stepping coarser is for a halved frame rate).
  expect(run(s,10,48)).toBe(2);
});

it('capped at 30 frames a second, a phone keeping up at 30 is sharpened, and one well under it is not',()=>{
  const s=new AdaptiveScale(1.5,2.5,{cap:30});
  expect(run(s,7,30)).toBe(1.25);
  expect(run(s,3.5,20)).toBe(1.5);
  expect(run(new AdaptiveScale(1.5,2.5,{cap:30}),7,25)).toBe(1.5);
});

it('settled while loading: a drive opens at the sharpest level the phone draws in time, and asks a slow one for no more',async()=>{
  const asked:number[]=[],cost=(perPixel:number)=>async(level:number)=>{asked.push(level);return 4+perPixel/level**2};
  expect(await settleLevel(2,cost(10),22)).toBe(1);
  expect(await settleLevel(2,cost(30),22)).toBe(1.5);
  asked.length=0;
  expect(await settleLevel(2,cost(200),22)).toBe(2);
  expect(asked).toEqual([2]);
  // It goes on from there: still stepping back should the drive prove dearer.
  const s=new AdaptiveScale(2,2.5,{cap:30});
  s.settle(1);
  expect(s.level).toBe(1);
  expect(run(s,30,30)).toBe(1);
  expect(run(s,3.5,20)).toBe(1.25);
});
