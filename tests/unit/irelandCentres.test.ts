import {describe,expect,it} from 'vitest';
import {COUNTRY_CONFIGS,countryOf} from '../../src/contracts';
import {LIVE_CENTRE_COUNTRIES,TEST_CENTRES,centresOf} from '../../src/ui/areaSearch';
import {isPostcode} from '../../src/generator/area';
import gbCentres from '../../content/centres/test-centres.json';
import ieCentres from '../../content/centres/ie-test-centres.json';

describe('Irish test centres',()=>{
  const ie=centresOf('ie');

  it('are listed with their country, place and address, and no pass rates or test counts',()=>{
    expect(ie.length).toBe(ieCentres.length);
    expect(ie.length).toBeGreaterThanOrEqual(50);
    expect(new Set(ie.map(c=>c.name)).size).toBe(ie.length);
    for(const c of ie){
      expect(c.country,c.name).toBe('ie');
      expect('passRate' in c,c.name).toBe(false);
      expect('tests' in c,c.name).toBe(false);
      // On the island, south of the border's northern tip.
      expect(c.lat,c.name).toBeGreaterThan(51.3);expect(c.lat,c.name).toBeLessThan(55.5);
      expect(c.lon,c.name).toBeGreaterThan(-10.7);expect(c.lon,c.name).toBeLessThan(-5.9);
      expect(['centre','street','town'],c.name).toContain(c.located);
      expect((c as {address?:string}).address,c.name).toBeTruthy();
      if(c.postcode)expect(isPostcode(c.postcode,'ie'),`${c.name}: ${c.postcode}`).toBe(true);
    }
    for(const n of ['Tallaght','Finglas','Cork (Wilton)','Galway (Carnmore)','Letterkenny'])expect(ie.some(c=>c.name===n),n).toBe(true);
  });

  it('are not offered by the app: the UK list is as it was',()=>{
    expect(LIVE_CENTRE_COUNTRIES).toEqual(['gb']);
    expect(TEST_CENTRES).toEqual(gbCentres);
    for(const c of TEST_CENTRES)expect(countryOf(c),c.name).toBe('gb');
    expect(centresOf('gb')).toEqual(gbCentres);
    const irish=new Set(ie.map(c=>`${c.name}|${c.lat}|${c.lon}`));
    expect(TEST_CENTRES.some(c=>irish.has(`${c.name}|${c.lat}|${c.lon}`))).toBe(false);
  });

  it('search has no Irish geocoder wired in',()=>{
    expect(COUNTRY_CONFIGS.ie.geocoder).toBeNull();
  });
});
