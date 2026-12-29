import {expect,it} from 'vitest';
import {nearness} from './decisionDrive';

// A drive's nearest pass read .28 m beside a bus that was .08 m off, and .2 m was a touch (Birmingham Cocks Moors Woods 2, Glasgow Baillieston 2).
it('a bus nearer than counted is said to be: the real distance beside the one the limit is held to',()=>{
  expect(nearness('bus',.08).counted).toBeCloseTo(.28);
  expect(nearness('bus',.08).words).toBe(' (0.28 m counted, 0.08 m real)');
  expect(nearness('bus',0).words).toContain('0.00 m real');
});
it('anything else is counted as it is, long or not',()=>{
  for(const kind of ['car','van','lorry','ambulance','fire-engine','cycle'])expect(nearness(kind,.28)).toEqual({counted:.28,words:''});
});
