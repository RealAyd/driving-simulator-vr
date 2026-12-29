import {expect,it} from 'vitest';
import {BUS_BODY,BUS_MODELS} from '../../src/assets/carSpecs';
import {BUS_SIZE} from '../../src/actors/bus';

// Drawn .13 m a side wider than the body it has in traffic, a bus that went by the learner's car looked as if it touched it.
it('a bus is drawn as wide as its body in traffic is',()=>{
  for(const m of Object.values(BUS_MODELS)){
    const drawn=BUS_BODY*(BUS_SIZE.halfLength*2/m.length)*m.across;
    expect(drawn).toBeLessThanOrEqual(BUS_SIZE.halfWidth*2);expect(drawn).toBeGreaterThan(BUS_SIZE.halfWidth*2-.05);
  }
});
