import {describe,expect,test} from 'vitest';
import {sunElevation,timeOfDayAt} from '../../src/world/sun';

describe('sun',()=>{
  test('the sun is high at a London midsummer noon and low at midwinter noon',()=>{
    expect(sunElevation(51.5,-0.12,new Date('2026-06-21T12:00Z'))).toBeCloseTo(62,0);
    expect(sunElevation(51.5,-0.12,new Date('2026-12-21T12:00Z'))).toBeCloseTo(15,0);
  });
  test('a December afternoon in London goes from day to dusk to night',()=>{
    expect(timeOfDayAt(51.5,-0.12,new Date('2026-12-09T14:30Z'))).toBe('day');
    expect(timeOfDayAt(51.5,-0.12,new Date('2026-12-09T16:05Z'))).toBe('dusk');
    expect(timeOfDayAt(51.5,-0.12,new Date('2026-12-09T17:30Z'))).toBe('night');
  });
});
