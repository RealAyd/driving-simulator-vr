import {describe,expect,test} from 'vitest';
import {compassDegrees,photoCredit} from '../../src/ui/streetPhoto';

describe('street photo',()=>{
  test('a car heading as a compass bearing',()=>{
    expect(compassDegrees(0)).toBe(0);
    expect(compassDegrees(Math.PI/2)).toBe(90);
    expect(compassDegrees(-Math.PI/2)).toBe(270);
    expect(compassDegrees(5*Math.PI)).toBe(180);
  });
  test('the credit names Mapillary, the photographer, the month and the licence',()=>{
    expect(photoCredit({creator:'someone',capturedAt:'2025-06-01'})).toBe('Mapillary · someone · 2025-06 · CC BY-SA');
    expect(photoCredit({creator:null,capturedAt:null})).toBe('Mapillary · CC BY-SA');
  });
});
