import {expect,it} from 'vitest';
import {inMirrors,type Standing} from '../../src/cockpit/watched';

// Who in a queue behind the learner shows in the driver's mirrors: only one that does not may be taken off the road there.
const learner={position:{x:0,y:0,z:0},heading:0};
/** One so far back and to the right, heading as the learner. */
const car=(back:number,right=0,halfLength=2.15,halfWidth=.9):Standing=>({x:right,z:back,heading:0,halfWidth,halfLength});

it('the car right behind shows; one hidden wholly by it does not',()=>{
  expect(inMirrors(learner,car(7),[])).toBe(true);
  expect(inMirrors(learner,car(14),[])).toBe(true);
  // (Behind a wide one close up.)
  expect(inMirrors(learner,car(14),[car(5.5,0,2.4,1.25)])).toBe(false);
});
it('one that shows past the side of the one before it is seen, and so is one that stands over it',()=>{
  expect(inMirrors(learner,car(14,1.2),[car(7)])).toBe(true);
  expect(inMirrors(learner,car(17,0,5.5,1.25),[car(5.5,0,2.4,1.25)])).toBe(true);
});
it('one beside the learner or ahead shows in none',()=>{
  expect(inMirrors(learner,car(-14),[])).toBe(false);
});
