import {describe,expect,it} from 'vitest';
import {FINISHES,reflectivity} from '../../src/assets/vehicleFinish';

describe('vehicle finish',()=>{
  it('reflects more at grazing angles than facing the eye, glass more than paint',()=>{
    for(const f of Object.values(FINISHES))expect(f.edge).toBeGreaterThan(f.facing);
    expect(FINISHES.glass.facing).toBeGreaterThan(FINISHES.paint.facing);
  });

  it('parked cars: glass reflects fully, paint most, tyres not at all',()=>{
    expect(reflectivity('glass')).toBe(1);
    expect(reflectivity('paint')).toBeGreaterThan(.5);
    expect(reflectivity(null)).toBe(0);
    expect(reflectivity('trim')).toBeLessThan(reflectivity('metal'));
  });
});
