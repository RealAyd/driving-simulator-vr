import {describe,expect,it} from 'vitest';
import {SEEN_FROM,eyeOf,hiddenShare} from '../../src/decision/hiddenBy';

describe('how much of a road user stands behind the everyday traffic',()=>{
  // (Pembroke Dock 3, turning right out of Treowen Road, traffic pattern 4: a bus across the junction, the oncoming car behind it.)
  const car={x:-89.4,z:509.4,heading:3.165},oncoming={x:-109.3,z:534.5,heading:.17,halfWidth:.9,halfLength:2.15};
  const at=(halfWidth:number,halfLength:number)=>({x:-98.9,z:521,heading:4.424,halfWidth,halfLength});
  const from=(k:keyof typeof SEEN_FROM,by:Parameters<typeof hiddenShare>[2])=>hiddenShare(eyeOf(car,SEEN_FROM[k]),oncoming,by);
  it('a bus between them hides all of it, from the seat and from behind the car',()=>{
    expect(from('seat',[at(1.275,5.75)])).toBe(1);
    expect(from('behind',[at(1.275,5.75)])).toBeGreaterThan(.9);
  });
  it('a car there hides less of it from behind the learner\'s car, which looks over it',()=>expect(from('behind',[at(.95,2.2)])).toBeLessThan(from('seat',[at(.95,2.2)])));
  it('one beside the line to it, or nobody, hides nothing',()=>{
    expect(from('seat',[{...at(1.275,5.75),x:-80}])).toBe(0);
    expect(from('behind',[])).toBe(0);
  });
});
