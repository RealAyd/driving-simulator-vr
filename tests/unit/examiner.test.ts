import {describe,expect,it} from 'vitest';
import {debrief} from '../../src/examiner/debrief';
import {afterRun,NEW_PROGRESS,progressLabel} from '../../src/examiner/progress';
import {gapSeconds,judgeAngle,judgeGap,judgeKerbGap,verdict,type Mark} from '../../src/examiner/rules';

const minor=(heading='mirrors'):Mark=>({heading,severity:'minor'});
describe('the pass rule (owner, 3 Dec): more than 15 driving faults, or one serious or dangerous fault, fails',()=>{
  it('15 driving faults pass; 16 fail',()=>{
    expect(verdict(Array.from({length:15},(_,i)=>minor(`h${i}`))).passed).toBe(true);
    expect(verdict(Array.from({length:16},(_,i)=>minor(`h${i}`))).passed).toBe(false);
  });
  it('one serious or one dangerous fails; advice does not count',()=>{
    expect(verdict([{heading:'a',severity:'serious'}]).passed).toBe(false);
    expect(verdict([{heading:'a',severity:'dangerous'}]).passed).toBe(false);
    expect(verdict([{heading:'a',severity:'advice'}])).toMatchObject({passed:true,driving:0});
  });
  it('the habit rule is off until the owner confirms it; on, three of one heading become a serious fault',()=>{
    const three=[minor(),minor(),minor()];
    expect(verdict(three)).toMatchObject({passed:true,serious:0,habits:[]});
    expect(verdict(three,3)).toMatchObject({passed:false,serious:1,habits:['mirrors']});
  });
});

describe('manoeuvre tolerances (owner: 30 cm good, up to 45 cm allowed)',()=>{
  it('grades where the car finished from the kerb',()=>{
    expect(judgeKerbGap(.2)).toMatchObject({zone:'good',severity:null});
    expect(judgeKerbGap(.3)).toMatchObject({zone:'good',severity:null});
    expect(judgeKerbGap(.4)).toMatchObject({zone:'allowed',severity:null,text:'40 cm from the kerb (aim for 30 cm)'});
    expect(judgeKerbGap(.45).severity).toBeNull();
    expect(judgeKerbGap(.6)).toMatchObject({zone:'fault',severity:'minor'});
    expect(judgeKerbGap(1.2).severity).toBe('serious');
    expect(judgeKerbGap(-.1)).toMatchObject({severity:'minor',text:'touched the kerb'});
    expect(judgeKerbGap(-.5)).toMatchObject({severity:'serious',text:'mounted the kerb'});
  });
  it('straight to within 12°',()=>{
    expect(judgeAngle(-12).severity).toBeNull();
    expect(judgeAngle(15)).toMatchObject({severity:'minor',text:'15° off straight (up to 12° allowed)'});
  });
});

describe('gap judgement',()=>{
  it('the gap is the time for the other vehicle to arrive',()=>{
    expect(gapSeconds(85,10)).toBe(8.5);
    expect(gapSeconds(30,0)).toBe(Infinity);
  });
  it('waiting for a small gap is right; letting an expected one go is hesitation; between is the learner\'s choice',()=>{
    expect(judgeGap('turn-right',2.1,false)).toMatchObject({severity:null,kind:'good-wait',text:'2.1 s gap: right to wait.'});
    expect(judgeGap('turn-right',8.5,false)).toMatchObject({severity:'minor',kind:'hesitated'});
    expect(judgeGap('turn-right',6,false)).toMatchObject({severity:null,kind:'choice'});
  });
  it('pulling into a small gap is graded by what the other vehicle had to do',()=>{
    expect(judgeGap('turn-left',3,true).severity).toBe('minor');
    expect(judgeGap('turn-left',3,true,{slowed:true,brakedHard:false,swerved:false}).severity).toBe('serious');
    expect(judgeGap('turn-left',3,true,{slowed:true,brakedHard:true,swerved:false}).severity).toBe('dangerous');
    expect(judgeGap('roundabout',8.5,true)).toMatchObject({severity:null,kind:'good-go',text:'Right call. The next vehicle was about 8.5 s away: a gap you can take.'});
  });
});

describe('a drill: Practice, Drive, Test; passed after 3 clean Test runs in a row',()=>{
  it('only Test runs count; a faulted run sets the streak back to 0; passed stays passed',()=>{
    let p=NEW_PROGRESS;
    p=afterRun(p,'practice',true);p=afterRun(p,'drive',true);
    expect(progressLabel(p)).toBe('0 of 3 clean');
    p=afterRun(p,'test',true);p=afterRun(p,'test',true);
    expect(progressLabel(p)).toBe('2 of 3 clean');
    p=afterRun(p,'test',false);
    expect(progressLabel(p)).toBe('0 of 3 clean');
    p=afterRun(afterRun(afterRun(p,'test',true),'test',true),'test',true);
    expect(p).toMatchObject({passed:true,runs:6});
    expect(progressLabel(afterRun(p,'test',false))).toBe('Passed');
  });
});

describe('the debrief',()=>{
  it('a clean run says so plainly, with what went right, and the next drill',()=>{
    const d=debrief([],{good:['right of way read correctly','waited for the gap','took it','no hesitation'],nextDrill:'two-lane roundabout',waited:4.2});
    expect(d.verdict).toBe('Clean run: right of way read correctly, waited for the gap, took it, no hesitation.');
    expect(d.next).toBe('Next: two-lane roundabout');
    expect(d.waited).toBe(4);
  });
  it('faults come worst first, with where and what to do next time; one next step',()=>{
    const d=debrief([
      {heading:'Mirrors',severity:'minor',text:'No mirror check before slowing.',at:10},
      {heading:'Junctions: observation',severity:'serious',text:'No look right before pulling out.',where:'Kings Road',next:'look right, left, right again just before you go',at:30}
    ],{retry:'you hesitated at the line'});
    expect(d.verdict).toBe('Not clean: 2 things to work on (this would fail a test).');
    expect(d.faults[0]!.line).toBe('Serious: No look right before pulling out. (Kings Road) Next time: look right, left, right again just before you go.');
    expect(d.byHeading.map(h=>h.heading)).toEqual(['Junctions: observation','Mirrors']);
    expect(d.next).toBe('Retry: you hesitated at the line');
  });
});
