import {describe,expect,it} from 'vitest';
import {assessStage,summarise,type ChallengeLogic,type Fault,type RecordedFault,type Stage} from '../../src/decision/assess';
import {judgeCommit,type Commit} from '../../src/decision/commit';
import {decisionMarking,exitClock,roundaboutLaneByClock,roundaboutPlanByClock,rsaMarks,RSA_HEADING_OF} from '../../src/decision/marking';
import {RSA_HEADING_IDS,RSA_NEVER_A_FAULT,RSA} from '../../src/examiner/marking';
import {COUNTRY_CONFIGS} from '../../src/contracts';
import {DECISION_ROUTES} from '../../src/decision/routes';

/** Worked examples for the RSA scheme on decision routes (facts from the RSA marking guidelines; words ours). */
const fault=(level:Fault['level'],heading:string,title='t'):Fault=>({level,heading,title,message:'m'});
const ie=decisionMarking('ie'),gb=decisionMarking('gb');

// Emerging right at a yield sign: a car is coming from the right.
const LINE:Stage={id:'line',buttons:['mirror-interior','mirror-right','signal-right','look-right','look-left','give-way','go'],go:'go',wait:'give-way',safe:'wait',
  rules:[
    {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:fault('minor','Use of mirrors - signalling')},
    {kind:'required',id:'look-right',anyOf:['look-right'],fault:fault('serious','Junctions - observation')},
    {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:fault('minor','Signals - necessary')},
    {kind:'unsafe',id:'into-traffic',action:'go',fault:fault('dangerous','Junctions - observation')},
    {kind:'distractor',id:'wrong-signal',action:'signal-left',fault:fault('serious','Signals - correctly')}
  ],
  accepted:[['mirror-interior','mirror-right','signal-right','look-right','look-left','give-way']],next:{wait:'clear'},explain:'e'};
const CLEAR:Stage={id:'clear',buttons:['look-right','look-left','give-way','go'],go:'go',wait:'give-way',safe:'go',
  rules:[{kind:'hesitation',id:'hesitation',fault:fault('minor','Progress - undue hesitation')}],accepted:[['look-right','look-left','go']],next:{},explain:'e'};
const YIELD:ChallengeLogic={id:'yield',stages:[LINE,CLEAR]};
const mark=(c:ChallengeLogic&{turn?:'left'|'right';lights?:unknown},stage:string,seq:string[],earlier:RecordedFault[]=[],before:string[]=[])=>
  ie.stage(c,stage,seq,assessStage(c,stage,seq).faults,earlier,before);
const counted=(fs:RecordedFault[])=>fs.filter(f=>f.level!=='feedback');

describe('Great Britain is marked as before',()=>{
  it('hands the faults back untouched, in the DVSA words',()=>{
    const faults=assessStage(YIELD,'line',['signal-right','go']).faults;
    expect(gb.stage(YIELD,'line',['signal-right','go'],faults)).toBe(faults);
    expect(gb.verdict).toBeNull();
    expect(gb.passRule).toBeNull();
    expect(gb.level('minor')).toBe('Minor');
    expect(gb.status(null)).toBe('Well judged');
    expect(gb.counts({minor:2,serious:1,dangerous:0})).toBe('2 minor · 1 serious · 0 dangerous');
    expect(decisionMarking(undefined)).toBe(gb);
  });
  it('no route in the app is Irish unless it says so, and every GB result has no RSA verdict',()=>{
    const r=summarise(['yield'],[{challengeId:'yield',verdict:assessStage(YIELD,'line',['go'])}]);
    expect(r.rsa).toBeUndefined();
    expect(r.passed).toBe(false);
    expect(Object.keys(r)).toEqual(['passed','minor','serious','dangerous','interventions','faults','challenges']);
    for(const route of DECISION_ROUTES)if(route.country!=='ie')expect(decisionMarking(route.country).scheme).toBe('dvsa');
  });
});

describe('the RSA scheme on a decision',()=>{
  it('grades: minor is Grade 1, serious Grade 2, dangerous Grade 3',()=>{
    expect([ie.level('minor'),ie.level('serious'),ie.level('dangerous'),ie.level('feedback')]).toEqual(['Grade 1','Grade 2','Grade 3','Note']);
    expect(ie.counts({minor:3,serious:2,dangerous:1})).toBe('Grade 1: 3 · Grade 2: 2 · Grade 3: 1');
  });
  it('no double marking: one fault for a decision, the most serious; the rest are notes',()=>{
    // Signal before the mirrors (Grade 1), no look right (Grade 2) and out into the car's path (Grade 3).
    const fs=mark(YIELD,'line',['signal-right','go']);
    expect(fs.length).toBe(3);
    expect(counted(fs).map(f=>f.ruleId)).toEqual(['into-traffic']);
    expect(counted(fs)[0]!.level).toBe('dangerous');
    expect(fs.filter(f=>f.level==='feedback').map(f=>f.ruleId).sort()).toEqual(['look-right','mirrors-before-signal']);
  });
  it('a yield fault from not looking is Observation; having looked, Right of way',()=>{
    const blind=counted(mark(YIELD,'line',['mirror-interior','mirror-right','signal-right','go']))[0]!;
    expect(blind).toMatchObject({rsa:'observation',heading:'Observation',level:'dangerous'});
    const looked=counted(mark(YIELD,'line',['mirror-interior','mirror-right','signal-right','look-right','look-left','go']))[0]!;
    expect(looked).toMatchObject({rsa:'right-of-way',heading:'Right of way',level:'dangerous'});
    // (Looked at the stop before this one: that counts.)
    const earlier=counted(mark(YIELD,'line',['mirror-interior','mirror-right','signal-right','go'],[],['look-right']))[0]!;
    expect(earlier.rsa).toBe('right-of-way');
  });
  it('through a red light is Traffic controls, looked or not',()=>{
    const st:Stage={...LINE,rules:[{kind:'unsafe',id:'red',action:'go',fault:fault('dangerous','Response to signals - traffic lights')}]};
    expect(counted(mark({id:'l',stages:[st]},'line',['go']))[0]).toMatchObject({rsa:'traffic-controls',heading:'Traffic controls',level:'dangerous'});
    expect(counted(mark({id:'l',stages:[st]},'line',['look-right','go']))[0]!.rsa).toBe('traffic-controls');
  });
  it('a missed door mirror is Observation; a missed interior mirror is Mirrors',()=>{
    const door=counted(mark(YIELD,'line',['mirror-interior','signal-right','look-right','look-left','give-way']))[0]!;
    expect(door).toMatchObject({ruleId:'mirrors-before-signal',rsa:'observation',level:'minor'});
    const interior=counted(mark(YIELD,'line',['mirror-right','signal-right','look-right','look-left','give-way']))[0]!;
    expect(interior).toMatchObject({ruleId:'mirrors-before-signal',rsa:'mirrors',heading:'Mirrors'});
  });
  it('Mirrors has no Grade 3',()=>{
    const st:Stage={...LINE,rules:[{kind:'required',id:'interior',anyOf:['mirror-interior'],fault:fault('dangerous','Use of mirrors - change speed')}]};
    const f=counted(mark({id:'m',stages:[st]},'line',['look-right','give-way']))[0]!;
    expect(f).toMatchObject({rsa:'mirrors',level:'serious'});
    expect(rsaMarks([f])[0]!.grade).toBe(2);
  });
  it('a signal for the wrong way is a Misleading signal',()=>{
    const f=counted(mark(YIELD,'line',['mirror-interior','mirror-right','signal-left','signal-right','look-right','look-left','give-way']))[0]!;
    expect(f).toMatchObject({ruleId:'wrong-signal',rsa:'misleading-signal',heading:'Misleading signal',level:'serious'});
  });
  it('turning right at lights: each safe gap not taken is a Grade 2 Progress fault; elsewhere it is Grade 1',()=>{
    const lights={...YIELD,turn:'right' as const,lights:{x:0,z:0}};
    expect(counted(mark(lights,'clear',['look-right','give-way']))[0]).toMatchObject({rsa:'progress',heading:'Progress',level:'serious'});
    expect(counted(mark(YIELD,'clear',['look-right','give-way']))[0]).toMatchObject({rsa:'progress',level:'minor'});
    expect(counted(mark({...lights,turn:'left'},'clear',['look-right','give-way']))[0]!.level).toBe('minor');
  });
  it('one Position fault for a manoeuvre: a second is a note',()=>{
    const st:Stage={...CLEAR,id:'kerb',rules:[{kind:'distractor',id:'wide',action:'look-left',fault:fault('serious','Normal stops')}]};
    const c={id:'pull-up',stages:[st]};
    const first=mark(c,'kerb',['look-left','go']);
    expect(first[0]).toMatchObject({rsa:'position',heading:'Position',level:'serious'});
    const second=mark(c,'kerb',['look-left','go'],first);
    expect(second[0]).toMatchObject({rsa:'position',level:'feedback'});
  });
  it("an Irish fault's own heading wins over the table",()=>{
    const st:Stage={...CLEAR,id:'x',rules:[{kind:'distractor',id:'d',action:'look-left',fault:{...fault('minor','Junctions - observation'),rsa:'courtesy'}}]};
    expect(mark({id:'c',stages:[st]},'x',['look-left','go'])[0]).toMatchObject({rsa:'courtesy',heading:'Courtesy'});
  });
  it('every DL25 heading the routes use has an RSA heading from the scheme',()=>{
    const ids=new Set<string>(RSA_HEADING_IDS);
    for(const h of Object.values(RSA_HEADING_OF))expect(ids.has(h)).toBe(true);
    const used=new Set(DECISION_ROUTES.flatMap(r=>r.challenges.flatMap(c=>c.stages.flatMap(s=>s.rules.map(x=>x.fault.heading)))));
    expect([...used].filter(h=>!RSA_HEADING_OF[h])).toEqual([]);
  });
  it('the plain heading labels',()=>{
    const label=(id:string)=>RSA.headings.find(h=>h.id===id)!.label;
    expect(['observation','position','signals','right-of-way','progress','speed','traffic-controls','mirrors','vehicle-controls','reverse','turnabout','parking'].map(label))
      .toEqual(['Observation','Position','Signals','Right of way','Progress','Speed','Traffic controls','Mirrors','Vehicle controls','Reverse','Turnabout','Parking']);
  });
  it('lists what is never a fault in Ireland',()=>{
    expect(RSA_NEVER_A_FAULT).toEqual(['hard-shoulder-to-let-traffic-pass','bus-lane-not-used']);
  });
});

describe('the RSA verdict on a route',()=>{
  const run=(seqs:Array<[string,string[]]>,c:ChallengeLogic&{turn?:'left'|'right';lights?:unknown}=YIELD)=>
    seqs.map(([stage,seq],i)=>({challengeId:`${c.id}-${i}`,verdict:{...assessStage(c,stage,seq),faults:mark(c,stage,seq).map(f=>({...f,challengeId:`${c.id}-${i}`}))}}));
  const sum=(v:ReturnType<typeof run>)=>summarise(v.map(x=>x.challengeId),v,ie.verdict!);
  it('Grade 1 faults do not count: 20 of them pass',()=>{
    const r=sum(run(Array.from({length:20},()=>['clear',['look-right','give-way']] as [string,string[]])));
    expect(r).toMatchObject({passed:true,minor:20,serious:0,dangerous:0});
    expect(r.rsa).toMatchObject({grade2:0,grade3:0,reasons:[]});
  });
  it('one Grade 3 fails',()=>{
    const r=sum(run([['line',['go']]]));
    expect(r.passed).toBe(false);
    expect(r.rsa!.reasons).toEqual(['grade-3']);
    expect(ie.failed(r.rsa!)).toEqual(['1 Grade 3 fault']);
  });
  it('the same Grade 2 fault 4 times fails, 3 times passes',()=>{
    const lights={...YIELD,turn:'right' as const,lights:{x:0,z:0}};
    const wait=['clear',['look-right','give-way']] as [string,string[]];
    expect(sum(run([wait,wait,wait],lights)).passed).toBe(true);
    const r=sum(run([wait,wait,wait,wait],lights));
    expect(r.passed).toBe(false);
    expect(r.rsa).toMatchObject({grade2:4,reasons:['same-fault'],repeated:['progress:hesitation']});
    expect(ie.failed(r.rsa!)).toEqual(['4 or more Grade 2 faults for the same thing']);
  });
  it('9 Grade 2 faults in all fail; 6 under one heading fail',()=>{
    const g2=(i:number,heading:string):Stage=>({...CLEAR,id:'s',rules:[{kind:'distractor',id:`d${i}`,action:'look-left',fault:fault('serious',heading)}]});
    const heads=['Signals - necessary','Normal stops','Junctions - approach speed','Control - gears','Awareness and planning'];
    const v=(n:number,h:(i:number)=>string)=>Array.from({length:n},(_,i)=>{const c={id:`c${i}`,stages:[g2(i,h(i))]};
      return {challengeId:c.id,verdict:{...assessStage(c,'s',['look-left','go']),faults:mark(c,'s',['look-left','go'])}}});
    expect(sum(v(8,i=>heads[i%5]!))).toMatchObject({passed:true,serious:8});
    expect(sum(v(9,i=>heads[i%5]!)).rsa!.reasons).toEqual(['total']);
    const six=sum(v(6,()=>'Signals - necessary'));
    expect(six.rsa!.reasons).toEqual(['heading']);
    expect(ie.failed(six.rsa!)).toEqual(['6 or more Grade 2 faults under Signals']);
  });
  it('states the pass rule in our words, with the limits from the scheme',()=>{
    expect(ie.passRule).toBe('To pass: no Grade 3 fault, fewer than 4 Grade 2 faults for the same thing, fewer than 6 Grade 2 faults under one heading and fewer than 9 Grade 2 faults in all. Grade 1 faults do not count.');
    expect(ie.passRule).not.toMatch(/—/);
  });
});

describe('roundabouts by the clock (Ireland)',()=>{
  it('exits up to 12 o’clock from the left lane, later exits from the right lane',()=>{
    expect([7,9,11,12].map(h=>roundaboutLaneByClock(h))).toEqual(['left','left','left','left']);
    expect([1,2,3,5].map(h=>roundaboutLaneByClock(h))).toEqual(['right','right','right','right']);
  });
  it('markings that say otherwise win',()=>{
    expect(roundaboutLaneByClock(3,'left')).toBe('left');
    expect(roundaboutLaneByClock(9,'right')).toBe('right');
  });
  it('reads the clock from the way in and the way out',()=>{
    expect(exitClock(0,0)).toBe(12);
    expect(exitClock(0,270)).toBe(9);
    expect(exitClock(0,90)).toBe(3);
    expect(exitClock(350,20)).toBe(1);
    expect(exitClock(90,45)).toBeCloseTo(10.5);
  });
  it('the plan: stay in lane to the exit before yours, then leave in the left lane',()=>{
    expect(roundaboutPlanByClock(9)).toEqual({lane:'left',approachSignal:'left',leaveIn:'left'});
    expect(roundaboutPlanByClock(12)).toEqual({lane:'left',approachSignal:'none',leaveIn:'left'});
    expect(roundaboutPlanByClock(3)).toEqual({lane:'right',approachSignal:'right',leaveIn:'left'});
  });
  it('an early left signal for a later exit is a misleading signal',()=>{
    const ahead:Commit={kind:'roundabout',direction:'ahead',lanes:2},answer={lane:'left' as const,signal:'left' as const};
    const fs=ie.commit(ahead,answer,judgeCommit(ahead,answer).faults);
    expect(fs).toHaveLength(1);
    expect(fs[0]).toMatchObject({rsa:'misleading-signal',heading:'Misleading signal',title:'A left signal too early',level:'minor'});
    const right:Commit={kind:'roundabout',direction:'right',lanes:2};
    const both=ie.commit(right,{lane:'left',signal:'left'},judgeCommit(right,{lane:'left',signal:'left'}).faults);
    // The wrong lane (Grade 1, Position) and the early left signal (Grade 2): one is marked, the more serious.
    expect(both.filter(f=>f.level!=='feedback')).toHaveLength(1);
    expect(both.find(f=>f.level!=='feedback')).toMatchObject({rsa:'misleading-signal',level:'serious'});
    expect(both.find(f=>f.level==='feedback')).toMatchObject({rsa:'position'});
    // Great Britain: both stand, as before.
    expect(gb.commit(right,{lane:'left',signal:'left'},judgeCommit(right,{lane:'left',signal:'left'}).faults).map(f=>f.level)).toEqual(['minor','serious']);
  });
  it('the country says which rule its roundabouts go by, and its gap bands',()=>{
    expect(COUNTRY_CONFIGS.gb.roundaboutLanes).toBe('highway-code');
    expect(COUNTRY_CONFIGS.ie.roundaboutLanes).toBe('clock');
    expect(COUNTRY_CONFIGS.gb.gapBands).toEqual({left:{tooSmall:4,expected:6},right:{tooSmall:5,expected:8},roundabout:{tooSmall:4,expected:6},across:{tooSmall:5,expected:8}});
    expect(COUNTRY_CONFIGS.ie.gapBands).toEqual(COUNTRY_CONFIGS.gb.gapBands);
  });
});
