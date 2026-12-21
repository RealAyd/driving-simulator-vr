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

  it('a missed mirror or blind spot when moving off into a clear road is never worse than a driving fault',()=>{
    let checked=0;
    for(const route of DECISION_ROUTES)for(const c of route.challenges){
      if(!/-move-off$/.test(c.id))continue;
      for(const st of c.stages){
        if(st.safe!=='go'||!st.go)continue;
        for(const n of ['mirror-interior','mirror-left','mirror-right','blind-spot-left','blind-spot-right']){
          const model=st.accepted[0]!;
          if(!model.includes(n))continue;
          const faults=assessStage(c,st.id,model.filter(a=>a!==n)).faults;
          expect(faults.filter(f=>(f.level==='serious'||f.level==='dangerous')&&f.heading!=='Control - gears'),`${route.id}/${c.id}/${st.id} without ${n}`).toEqual([]);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
