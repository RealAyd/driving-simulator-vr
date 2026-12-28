import {describe,expect,it} from 'vitest';
import {decisionPath,decisionPathSteps} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

// Worked out in one go it held a slow phone for seconds, Start already in sight: the app does it a piece at a time under the loading bar.
describe("a set's way worked out a piece at a time",()=>{
  it.each(['brentwood-1','halifax-1'])('%s: has places to pause, and is the same way',async id=>{
    const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route),steps=decisionPathSteps(place,route,keepClear);
    let pauses=0,s=steps.next();for(;!s.done;s=steps.next())pauses++;
    expect(pauses).toBeGreaterThanOrEqual(8);
    expect(s.value!.length).toBeGreaterThan(100);
    expect(s.value).toEqual(decisionPath(place,route,keepClear));
  },120_000);
});
