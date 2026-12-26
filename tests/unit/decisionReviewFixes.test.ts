import {describe,expect,it} from 'vitest';
import {withBeforeAfter} from '../../src/decision/beforeAfter';
import type {ChallengeDef,DecisionRoute} from '../../src/decision/route';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {assessStage} from '../../src/decision/assess';

describe('review fixes',()=>{
  it('a merge keeps the worse of two rules with one id',()=>{
    const fault=(level:'feedback'|'serious')=>({level,heading:'h',title:level,message:'m'});
    const c={id:'x',place:{a:{},b:{}},stages:[
      {id:'a',buttons:['horn','go'],safe:'go',go:'go',rules:[{kind:'distractor',id:'horn',action:'horn',fault:fault('feedback')}],accepted:[['go']],next:'b',explain:'A.'},
      {id:'b',buttons:['horn','go'],safe:'go',go:'go',rules:[{kind:'distractor',id:'horn',action:'horn',fault:fault('serious')}],accepted:[['go']],explain:'B.'}]} as unknown as ChallengeDef;
    const route={id:'r',challenges:[c]} as unknown as DecisionRoute;
    const merged=withBeforeAfter(route,{x:{first:'a',second:'b',place:{} as never}}).challenges[0]!;
    expect(merged.stages[0]!.rules.find(r=>r.id==='horn')!.fault.level).toBe('serious');
  });

  it('moving off, one check never made: serious for the interior mirror, and the door mirror and blind spot on the side it goes to, else a driving fault',()=>{
    let checked=0;
    for(const route of DECISION_ROUTES)for(const c of route.challenges){
      if(!/-move-off$/.test(c.id))continue;
      for(const n of ['mirror-interior','mirror-left','mirror-right','blind-spot-left','blind-spot-right']){
        const history=new Map<string,readonly string[]>(),worst:string[]=[];
        for(const st of c.stages){
          const seq=st.accepted[0]!.filter(a=>a!==n);
          worst.push(...assessStage(c,st.id,seq,history).faults.map(f=>f.level));history.set(st.id,seq);
        }
        expect(worst.includes('serious'),`${route.id}/${c.id} without ${n}`).toBe(n==='mirror-interior'||n===`mirror-${c.turn}`||n===`blind-spot-${c.turn}`);
        expect(worst,`${route.id}/${c.id} without ${n}`).not.toContain('dangerous');
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
