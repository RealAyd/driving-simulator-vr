import {describe,expect,it} from 'vitest';
import {
  COUNTRY_CONFIGS,COUNTRY_IDS,DEFAULT_COUNTRY,countryConfig,formatSpeed,hasRedAmber,kmhToMps,mphToMps,mpsToKmh,
  speedFrom,speedIn,unitLabel
} from '../../src/contracts';
// @ts-expect-error: plain JavaScript data module without types.
import {COUNTRIES} from '../../src/migration/countries.mjs';

describe('country configs',()=>{
  it('default to Great Britain for missing or unknown ids',()=>{
    expect(DEFAULT_COUNTRY).toBe('gb');
    expect(countryConfig().id).toBe('gb');
    expect(countryConfig(undefined).id).toBe('gb');
    expect(countryConfig(null).id).toBe('gb');
    expect(countryConfig('xx').id).toBe('gb');
    expect(countryConfig('ie').id).toBe('ie');
  });

  it('keep Great Britain as it is today',()=>{
    const gb=COUNTRY_CONFIGS.gb;
    expect(gb).toMatchObject({units:'mph',drivingSide:'left',voiceLocale:'en-GB',currency:'GBP',timeZone:'Europe/London',
      geocoder:'postcodes-io',markingScheme:'dvsa',signSet:'gb'});
    expect(gb.wording).toEqual({authority:'DVSA',ruleBook:'Highway Code',shortName:'UK'});
    expect(gb.lightSequence).toEqual(['red','red-amber','green','amber']);
    expect(hasRedAmber(gb)).toBe(true);
  });

  it('give Ireland km/h, no red and amber, en-IE, euro and Dublin time',()=>{
    const ie=COUNTRY_CONFIGS.ie;
    expect(ie).toMatchObject({units:'kmh',drivingSide:'left',voiceLocale:'en-IE',currency:'EUR',timeZone:'Europe/Dublin',
      markingScheme:'rsa',signSet:'ie'});
    expect(ie.wording.authority).toBe('RSA');
    expect(ie.wording.ruleBook).toBe('Rules of the Road');
    expect(hasRedAmber(ie)).toBe(false);
    expect(ie.lightSequence).toEqual(['red','green','amber']);
  });

  it('agree with countries.mjs on driving side and units',()=>{
    for(const id of COUNTRY_IDS){
      const c=COUNTRY_CONFIGS[id],seed=COUNTRIES[c.iso];
      expect(seed,c.iso).toBeTruthy();
      expect(c.drivingSide).toBe(seed.roadSide);
      expect(unitLabel(c.units)).toBe(seed.units);
    }
  });

  it('have valid time zones and locales',()=>{
    for(const id of COUNTRY_IDS){
      const c=COUNTRY_CONFIGS[id];
      expect(()=>new Intl.DateTimeFormat('en',{timeZone:c.timeZone})).not.toThrow();
      expect(Intl.getCanonicalLocales(c.voiceLocale)[0]).toBe(c.voiceLocale);
    }
  });
});

describe('speed units',()=>{
  it('convert km/h both ways',()=>{
    expect(kmhToMps(36)).toBeCloseTo(10,9);
    expect(mpsToKmh(kmhToMps(50))).toBeCloseTo(50,9);
    expect(speedIn('mph',mphToMps(30))).toBeCloseTo(30,9);
    expect(speedIn('kmh',kmhToMps(80))).toBeCloseTo(80,9);
    expect(speedFrom('kmh',100)).toBeCloseTo(kmhToMps(100),9);
    expect(speedFrom('mph',20)).toBeCloseTo(mphToMps(20),9);
  });

  it('format a speed in text in one way',()=>{
    expect(formatSpeed(mphToMps(30),'mph')).toBe('30 mph');
    expect(formatSpeed(kmhToMps(50),'kmh')).toBe('50 km/h');
    expect(formatSpeed(mphToMps(4.6),'mph')).toBe('5 mph');
    expect(formatSpeed(-.01,'mph')).toBe('0 mph');
    expect(formatSpeed(mphToMps(30),'kmh')).toBe('48 km/h');
  });
});
