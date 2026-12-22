import {describe,expect,it} from 'vitest';
// (A tool's module, without types.)
const {metresToWay,notGoneBy,notPast}=await import(/* @vite-ignore */ '../../tools/centres/roadUsers.mjs' as string);

/** A learner at the end of a side road, waiting at (0, 6), turning right or left into a road along z = 0 whose
 * traffic from the right comes along z = 1.8 (x east, z south). */
const p=(...a:number[][])=>a.map(([x,z])=>({x:x!,z:z!}));
const RIGHT=p([0,6],[0,0],[3,-1.8],[40,-1.8]),LEFT=p([0,6],[-3,1.8],[-40,1.8]);
const PAST=p([60,1.8],[-60,1.8]),INTO_SIDE_ROAD=p([60,1.8],[6,1.8],[3.2,4],[3.2,60]),STOPS_SHORT=p([60,1.8],[12,1.8]);

describe('the road user waited for',()=>{
  it('meets the way it crosses, and not one it only passes beside',()=>{
    expect(metresToWay(RIGHT,PAST,{x:40,z:1.8})).toBeCloseTo(39,-1);
    expect(metresToWay(RIGHT,INTO_SIDE_ROAD,{x:40,z:1.8})).toBeNull();
    expect(metresToWay(RIGHT,INTO_SIDE_ROAD,{x:40,z:1.8},4)).not.toBeNull();
  });
  it('has gone by only once it is past the way crossed',()=>{
    expect(notGoneBy(RIGHT,PAST,{x:14,z:1.8})).toMatch(/still 1\d m short/);
    expect(notGoneBy(RIGHT,PAST,{x:0,z:1.8})).toMatch(/still in the car's way/);
    expect(notGoneBy(RIGHT,PAST,{x:-8,z:1.8})).toBeNull();
  });
  it('has not gone by where its path stops short or turns off before',()=>{
    expect(notGoneBy(RIGHT,STOPS_SHORT,{x:12,z:1.8})).toMatch(/never/);
    expect(notGoneBy(RIGHT,INTO_SIDE_ROAD,{x:3.2,z:40})).toMatch(/never/);
  });
  it('still has the crossing to come where its path came near the way further up the road first',()=>{
    const up=p([0,6],[0,0],[3,-1.8],[36,-1.8],[40,0],[48,0]);
    expect(metresToWay(up,PAST,{x:60,z:1.8})).toBeLessThan(25);
    expect(notGoneBy(up,PAST,{x:20,z:1.8})).toMatch(/still 1\d m short/);
  });
  it('has come past the car at the kerb only once ahead of it',()=>{
    const cyclist=p([-40,-2.2],[40,-2.2]);
    expect(notPast({x:0,z:0},cyclist,{x:-12,z:-2.2})).toMatch(/still 12 m behind/);
    expect(notPast({x:0,z:0},cyclist,{x:2,z:-2.2})).toMatch(/beside/);
    expect(notPast({x:0,z:0},cyclist,{x:20,z:-2.2})).toBeNull();
  });
  it('has gone by going on ahead in the lane joined',()=>{
    expect(notGoneBy(LEFT,PAST,{x:-20,z:1.8})).toBeNull();
    expect(notGoneBy(LEFT,PAST,{x:-3,z:1.8})).toMatch(/still in the car's way/);
  });
});
