import {describe,expect,it} from 'vitest';
import {GLANCE,HELD,inView,sweepFor,sweepPlan,type SweepUser} from '../../src/cockpit/lookAround';
import type {Pose} from '../../src/contracts';

// Heading 0 faces -Z (north): ahead is -z, right is +x.
const at=(x:number,z:number):Pose=>({position:{x,y:0,z},heading:0});
const me=at(0,0);
const user=(kind:SweepUser['kind'],x:number,z:number):SweepUser=>({id:kind,name:kind,kind,pose:at(x,z),speed:5});

describe('360° observation',()=>{
  it('chooses the checks for the moment',()=>{
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'off'})).toEqual(['interior','left-door','left-shoulder','right-shoulder','right-door']);
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'left'})).toEqual(['interior','right-door','right-shoulder','left-shoulder','left-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'left'})).toEqual(['interior','left-door']);
    // Ending on the mirror on the side of the turn: the signal given, else the turn the examiner said.
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'right'})).toEqual(['interior','right-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'off',turn:'left'})).toEqual(['interior','left-door']);
    expect(sweepFor({speed:0,reversing:false,parked:true,indicator:'off',turn:'left'})).toEqual(['interior','right-door','right-shoulder','left-shoulder','left-door']);
    expect(sweepFor({speed:9,reversing:false,parked:true,indicator:'right',turn:'left'})).toEqual(['interior','right-door']);
    // Stopped in traffic, at a junction or at lights: the mirrors only, no blind spots.
    expect(sweepFor({speed:0,reversing:false,parked:false,indicator:'right'})).toEqual(['interior','right-door']);
    expect(sweepFor({speed:0,reversing:false,parked:false,indicator:'off',turn:'left'})).toEqual(['interior','left-door']);
    expect(sweepFor({speed:0,reversing:true,parked:false,indicator:'off'})).toEqual(['left-shoulder','left-door','interior','right-door','right-shoulder']);
  });
  it('knows what each view shows',()=>{
    expect(inView('interior',me,at(0,20))).toBe(true);
    expect(inView('interior',me,at(0,-20))).toBe(false);
    expect(inView('right-shoulder',me,at(2,3))).toBe(true);
    expect(inView('left-shoulder',me,at(2,3))).toBe(false);
    expect(inView('left-shoulder',me,at(-2,3))).toBe(true);
    expect(inView('right-door',me,at(3,25))).toBe(true);
    expect(inView('right-door',me,at(-3,25))).toBe(false);
  });
  it('glances at an empty view and holds on the nearest road user there',()=>{
    const plan=sweepPlan(['interior','right-door','right-shoulder'],me,[user('car',0,30),user('cyclist',1.5,2),user('van',0,12)]);
    expect(plan.map(s=>s.seconds)).toEqual([HELD,GLANCE,HELD]);
    expect(plan[0]!.line).toBe('A van behind you');
    expect(plan[1]!.sees).toBeNull();
    expect(plan[2]!.line).toBe('A cyclist in your right blind spot');
  });
});
