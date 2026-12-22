import {describe,expect,it} from 'vitest';
import {countryOf,LocationSchema} from '../../src/contracts';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {TEST_CENTRES} from '../../src/ui/areaSearch';
import location from '../../content/locations/representative-residential-straight.json';

describe('the country on centres, locations and routes',()=>{
  it('is Great Britain for everything made before countries existed',()=>{
    for(const c of TEST_CENTRES)expect(countryOf(c),c.name).toBe('gb');
    for(const r of DECISION_ROUTES)expect(countryOf(r),r.id).toBe('gb');
    const parsed=LocationSchema.parse(location);
    expect(parsed.country).toBeUndefined();
    expect(countryOf(parsed)).toBe('gb');
    expect(countryOf(null)).toBe('gb');
  });

  it('is read from a location that names one, and only a known one',()=>{
    expect(countryOf(LocationSchema.parse({...location,country:'ie'}))).toBe('ie');
    expect(LocationSchema.safeParse({...location,country:'xx'}).success).toBe(false);
  });
});
