import {describe,expect,it} from 'vitest';
import {parseMaxspeed} from '../../src/generator/buildCentre.js';
import {COUNTRY_CONFIGS,kmhToMps,mphToMps,roadLimitIn,roadLimitMps} from '../../src/contracts';

describe('OSM maxspeed by country',()=>{
  it('keeps the GB rule: only a limit marked mph, 5 to 70',()=>{
    expect(parseMaxspeed('30 mph')).toEqual({speedLimitMph:30});
    expect(parseMaxspeed('20 mph;30 mph')).toEqual({speedLimitMph:20});
    expect(parseMaxspeed('30')).toEqual({});
    expect(parseMaxspeed('80 mph')).toEqual({});
    expect(parseMaxspeed('GB:nsl_single')).toEqual({});
    expect(parseMaxspeed(undefined)).toEqual({});
  });

  it('reads a plain number as km/h in a km/h country',()=>{
    const u=COUNTRY_CONFIGS.ie.units;
    expect(parseMaxspeed('50',u)).toEqual({speedLimitKmh:50});
    expect(parseMaxspeed('100 km/h',u)).toEqual({speedLimitKmh:100});
    expect(parseMaxspeed('80;60',u)).toEqual({speedLimitKmh:80});
    expect(parseMaxspeed('30 mph',u)).toEqual({speedLimitMph:30});
    expect(parseMaxspeed('200',u)).toEqual({});
    expect(parseMaxspeed('IE:rural',u)).toEqual({});
  });
});

describe('unit-free road limits',()=>{
  it('read either unit and show the mapped number in its own unit',()=>{
    expect(roadLimitMps({speedLimitMph:30})).toBeCloseTo(mphToMps(30),9);
    expect(roadLimitMps({speedLimitKmh:50})).toBeCloseTo(kmhToMps(50),9);
    expect(roadLimitMps({})).toBeNull();
    expect(roadLimitIn({speedLimitMph:30},'mph')).toBe(30);
    expect(roadLimitIn({speedLimitKmh:50},'kmh')).toBe(50);
    expect(roadLimitIn({speedLimitMph:30},'kmh')).toBe(48);
    expect(roadLimitIn({},'kmh')).toBeNull();
  });
});
