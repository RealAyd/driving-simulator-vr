import {describe,expect,it} from 'vitest';
import {gapLabel,gapLine,gapSeconds,metresToMeet,samples} from '../../src/decision/gap';

// The car waits at a give way line at the origin, about to pull out north; a road runs east to west across its way.
const ahead=samples([{x:0,z:0},{x:0,z:-30}],0,30);
const crossing=[{x:60,z:-6},{x:-60,z:-6}];

describe('the gap at a decision',()=>{
  it('is the distance a road user has left before it meets the way ahead',()=>{
    expect(metresToMeet(ahead,crossing,0)).toBeGreaterThan(56);
    expect(metresToMeet(ahead,crossing,0)).toBeLessThan(60);
    expect(metresToMeet(ahead,crossing,30)).toBeGreaterThan(26);
    expect(metresToMeet(ahead,crossing,30)).toBeLessThan(30);
  });
  it('is none once the road user is past, or never comes near',()=>{
    expect(metresToMeet(ahead,crossing,70)).toBeNull();
    expect(metresToMeet(ahead,[{x:60,z:20},{x:-60,z:20}],0)).toBeNull();
  });
  it('of one coming along the narrow road the learner turns into is to where the learner first crosses its way',()=>{
    // Turning right out of a side road into the far lane, 1.7 m from the lane the car from the right comes along.
    const right=samples([{x:0,z:0},{x:0,z:-3},{x:2,z:-6.5},{x:5,z:-7.7},{x:45,z:-7.7}],0,50),from=[{x:60,z:-6},{x:-60,z:-6}];
    expect(metresToMeet(right,from,25)).toBeGreaterThan(28);
    expect(metresToMeet(right,from,25)).toBeLessThan(36);
    // There now; and gone by.
    expect(metresToMeet(right,from,60)).toBe(0);
    expect(metresToMeet(right,from,66)).toBeNull();
  });
  it('counts one that goes by side by side, a little further off, but not one on the other side of the road',()=>{
    // Into the left-hand lane of a roundabout, as someone goes round 3.3 m further in.
    const join=samples([{x:0,z:0},{x:0,z:-4},{x:-3,z:-8},{x:-30,z:-8}],0,35);
    expect(metresToMeet(join,[{x:30,z:-11.3},{x:-60,z:-11.3}],0)).toBeGreaterThan(24);
    expect(metresToMeet(join,[{x:30,z:-11.3},{x:-60,z:-11.3}],0)).toBeLessThan(32);
    expect(metresToMeet(join,[{x:30,z:-11.3},{x:-60,z:-11.3}],70)).toBeNull();
    expect(metresToMeet(join,[{x:-60,z:-11.3},{x:30,z:-11.3}],0)).toBeNull();
    // One whose way crossed the car's own, now just past it, is past.
    expect(metresToMeet(ahead,crossing,63)).toBeNull();
  });
  it('reads in seconds, and names who it was',()=>{
    expect(gapSeconds(33,11)).toBe(3);
    expect(gapSeconds(33,0)).toBe(Infinity);
    expect(gapLabel(3.14)).toBe('3.1 s');
    expect(gapLine({id:'a',name:'silver car',seconds:3.14})).toBe('The silver car was 3.1 s away.');
  });
});
