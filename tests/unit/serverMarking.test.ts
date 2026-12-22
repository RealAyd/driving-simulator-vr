import {describe,expect,it} from 'vitest';
import {DVSA_MAX_DRIVING_FAULTS,impossiblePass} from '../../server/src/marking';
import {DVSA} from '../../src/examiner/marking';
import {MAX_DRIVING_FAULTS} from '../../src/examiner/rules';

describe('the server\'s copy of the pass rule',()=>{
  it('matches the app\'s DVSA scheme',()=>{
    expect(DVSA_MAX_DRIVING_FAULTS).toBe(MAX_DRIVING_FAULTS);
    for(let driving=0;driving<=20;driving++)for(const serious of [0,1])for(const dangerous of [0,1]){
      const marks=[
        ...Array.from({length:driving},()=>({heading:'h',severity:'minor' as const})),
        ...Array.from({length:serious},()=>({heading:'h',severity:'serious' as const})),
        ...Array.from({length:dangerous},()=>({heading:'h',severity:'dangerous' as const}))
      ];
      const passes=DVSA.verdict(marks).passed;
      expect(impossiblePass({passed:true,driving,serious,dangerous})).toBe(!passes);
      expect(impossiblePass({passed:false,driving,serious,dangerous})).toBe(false);
    }
  });
});
