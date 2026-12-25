import {describe,expect,it} from 'vitest';
import {assessStage,type Stage} from '../../src/decision/assess';
import {expand,LOOK_BOTH,nextStep,onModel} from '../../src/decision/steps';
import {DECISION_ROUTES} from '../../src/decision/routes';

const stage:Stage={
  id:'approach',safe:'wait',go:'go',wait:'give-way',
  buttons:['look-right','look-left','mirror-interior','mirror-left','mirror-right','signal-left','signal-right','horn','give-way','go'],
  rules:[],accepted:[['mirror-interior','mirror-left','signal-left','look-right','give-way']],next:{},explain:''
};

describe('a decision asked one step at a time',()=>{
  it('asks what comes first with three choices: the right one, a later action of another kind, a wrong one',()=>{
    const s=nextStep(stage,[])!;
    expect(s.ask).toBe('What first?');
    expect(s.options).toHaveLength(3);
    expect(s.options).toContain('mirror-interior');
    // (The signal can be chosen before the mirrors: the order is the learner's to get right.)
    expect(s.options).toContain('signal-left');
    expect(s.target).toBe('mirror-interior');
  });
  it('carries on from whatever was chosen, and never offers the same thing twice',()=>{
    const s=nextStep(stage,['signal-left'])!;
    expect(s.ask).toBe('What next?');
    expect(s.options).not.toContain('signal-left');
    expect(s.target).toBe('mirror-interior');
    expect(onModel(stage,['mirror-interior'],'mirror-left')).toBe(true);
    expect(onModel(stage,[],'signal-left')).toBe(false);
  });
  it('ends with the decision alone, and is over once it is made',()=>{
    const s=nextStep(stage,['mirror-interior','mirror-left','signal-left','look-right'])!;
    expect(s).toEqual({ask:'Your decision',options:['give-way','go'],target:'give-way'});
    expect(nextStep(stage,['mirror-interior','mirror-left','signal-left','look-right','go'])).toBeNull();
  });
  it('the looks are one choice, "Look both ways", in the order the answer takes them',()=>{
    const both:Stage={...stage,accepted:[['look-right','look-left','look-right','go']],safe:'go'};
    const s=nextStep(both,[])!;
    expect(s.target).toBe(LOOK_BOTH);
    expect(s.options).toContain(LOOK_BOTH);
    expect(s.options).not.toContain('look-right');
    expect(expand(both,[],LOOK_BOTH)).toEqual(['look-right','look-left','look-right']);
    expect(nextStep(both,['look-right','look-left','look-right'])!.ask).toBe('Your decision');
    // (One look alone is asked the same way, and still looks both ways: that look, then the other side. "Look right"
    // and "Look left" are never offered.)
    const one:Stage={...stage,accepted:[['look-right','go']],safe:'go'};
    expect(nextStep(one,[])!.target).toBe(LOOK_BOTH);
    expect(expand(one,[],LOOK_BOTH)).toEqual(['look-right','look-left']);
    expect(expand({...one,accepted:[['look-left','go']]},[],LOOK_BOTH)).toEqual(['look-left','look-right']);
    expect(nextStep({...stage,accepted:[['mirror-interior','go']],safe:'go'},[])!.options).not.toContain('look-left');
  });
  it('on every route, following each step\'s target gives the stage\'s fault-free answer in no more steps than it has actions',()=>{
    let stages=0;
    for(const route of DECISION_ROUTES)for(const c of route.challenges)for(const st of c.stages){
      const picked:string[]=[];
      for(let s=nextStep(st,picked);s;s=nextStep(st,picked)){
        expect(s.options.length,`${route.id} ${c.id}/${st.id}`).toBeGreaterThan(1);
        expect(s.options.length).toBeLessThanOrEqual(3);
        expect(s.options).toContain(s.target);
        expect(s.options,`${route.id} ${c.id}/${st.id}`).not.toEqual(expect.arrayContaining(['look-right']));
        expect(s.options,`${route.id} ${c.id}/${st.id}`).not.toEqual(expect.arrayContaining(['look-left']));
        for(const o of s.options)if(o!==LOOK_BOTH)expect(st.buttons,`${route.id} ${c.id}/${st.id} ${o}`).toContain(o);
        // (Look both ways only where the stage has both looks.)
        if(s.options.includes(LOOK_BOTH))expect(st.buttons).toEqual(expect.arrayContaining(['look-right','look-left']));
        const got=expand(st,picked,s.target);
        // ("Look both ways" always looks both ways: at most one side look more than the model takes.)
        if(s.target===LOOK_BOTH)expect(got).toEqual(expect.arrayContaining(['look-right','look-left']));
        picked.push(...got);
      }
      // (The model's answer, in order, with only the other side's look added where it took one side.)
      const model=[...st.accepted[0]!],extra=[...picked];
      for(const a of model){const i=extra.indexOf(a);expect(i,`${route.id} ${c.id}/${st.id} ${a}`).toBeGreaterThanOrEqual(0);extra.splice(i,1)}
      expect(extra.every(a=>a==='look-right'||a==='look-left'),`${route.id} ${c.id}/${st.id}`).toBe(true);
      expect(picked.filter(a=>!extra.includes(a)||model.includes(a)).filter(a=>a!=='look-right'&&a!=='look-left'))
        .toEqual(model.filter(a=>a!=='look-right'&&a!=='look-left'));
      expect(assessStage(c,st.id,picked).faults.filter(f=>f.at!==null),`${route.id} ${c.id}/${st.id}`).toEqual([]);
      stages++;
    }
    expect(stages).toBeGreaterThan(100);
  },60_000);
});
