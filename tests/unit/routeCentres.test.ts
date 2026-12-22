import {describe,expect,it} from 'vitest';
import {LISTED_ROUTES} from '../../src/decision/listedRoutes';
import {routeCentre} from '../../src/decision/routeCentres';
import {TEST_CENTRES} from '../../src/ui/areaSearch';

describe('Scenarios routes by test centre',()=>{
  it('puts every route the app offers at a test centre in the list',()=>{
    const names=new Set(TEST_CENTRES.map(c=>c.name));
    for(const r of LISTED_ROUTES){
      const c=routeCentre(r.id);
      expect(c,r.id).not.toBeNull();
      expect(names.has(c!),`${r.id}: ${c}`).toBe(true);
    }
  });
});
