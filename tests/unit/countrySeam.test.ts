import {describe,expect,it} from 'vitest';
import {countryOf,LocationSchema} from '../../src/contracts';
import {LISTED_ROUTES} from '../../src/decision/listedRoutes';
import {TEST_CENTRES} from '../../src/ui/areaSearch';
import location from '../../content/locations/representative-residential-straight.json';
import {placeLabel} from '../../src/world/placeLabel';

describe('the country on centres, locations and routes',()=>{
  it('is Great Britain for everything made before countries existed',()=>{
    for(const c of TEST_CENTRES)expect(countryOf(c),c.name).toBe('gb');
    // (The routes the app offers: a route in a country not yet live, as ie-tallaght-1, is built and not listed.)
    for(const r of LISTED_ROUTES)expect(countryOf(r),r.id).toBe('gb');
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

describe('speed limits shown in the country\'s unit',()=>{
  const at=(country:'gb'|'ie'|undefined,limit:{speedLimitMph?:number;speedLimitKmh?:number})=>{
    const raw=structuredClone(location) as {roads:Record<string,unknown>[]}&Record<string,unknown>;
    raw.placeName='Testtown';
    if(country)raw.country=country;
    raw.roads=raw.roads.map((r,i)=>i===0?{...r,name:'Main Street',...limit}:r);
    const parsed=LocationSchema.parse(raw);
    const r=parsed.roads[0]!;
    return placeLabel(parsed,r.centreline[0]!.x,r.centreline[0]!.z);
  };
  it('GB in mph, as before',()=>{
    const l=at(undefined,{speedLimitMph:30});
    expect(l).toMatchObject({speedLimit:30,units:'mph'});
    expect(l.text).toBe('Main Street · Testtown · 30 mph');
  });
  it('Ireland in km/h',()=>{
    const l=at('ie',{speedLimitKmh:50});
    expect(l).toMatchObject({speedLimit:50,units:'kmh'});
    expect(l.text).toBe('Main Street · Testtown · 50 km/h');
  });
});
