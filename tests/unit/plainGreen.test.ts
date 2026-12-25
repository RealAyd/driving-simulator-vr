import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import {asked,plainGreen} from '../../src/decision/plainGreen';
import {drive} from './decisionDrive';

/** Every scenario with a light that turns green with nobody there. */
const plain=DECISION_ROUTES.flatMap(r=>r.challenges.filter(c=>c.stages.some(s=>plainGreen(c,s.id))).map(c=>({r,c})));

describe('a light that has just turned green, nobody there',()=>{
  it('asks nothing: the one question is on the way up to it, at red, and it has the signal for the turn',()=>{
    expect(plain.length).toBeGreaterThan(50);
    for(const {r,c} of plain){
      const at=`${r.id} ${c.id}`,questions=asked(c),model=questions.at(-1)!.accepted[0]!;
      expect(questions.length,at).toBe(c.stages.length-1);
      expect(questions.at(-1)!.safe,at).toBe('wait');
      expect(c.place[questions.at(-1)!.id]!.lights,at).toBe('red');
      if(c.turn)expect(model,at).toContain(`signal-${c.turn}`);
    }
  });
  it('still asks where someone is crossing, or the junction is not clear',()=>{
    const named=DECISION_ROUTES.flatMap(r=>r.challenges.flatMap(c=>c.stages.filter(s=>c.place[s.id]!.lights==='red'&&c.place[s.id]!.when).map(s=>[c,s] as const)));
    expect(named.length).toBeGreaterThan(50);
    for(const [c,s] of named)expect(asked(c),c.id).toContain(s);
  });
  it('the car waits at red, then drives on by itself, with nothing to mark at green',async()=>{
    const {r,c}=plain.find(x=>x.r.id==='chelmsford-1')!,run=await drive({},r.challenges.indexOf(c),0,undefined,r);
    expect(run.pauses.map(p=>p.at.stage.id)).toEqual(asked(c).map(s=>s.id));
    expect(run.redRun).toBe(0);
    expect(run.longestStand).toBeGreaterThan(2);
    expect(run.result?.records.map(x=>x.stageId)).toEqual(asked(c).map(s=>s.id));
  },60_000);
});
