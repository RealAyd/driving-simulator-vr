import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {passingStage,withPassedTraffic} from '../../src/decision/passing';

describe('give ways whose traffic has sometimes already passed',()=>{
  const route=DECISION_ROUTES.find(r=>r.id==='brentwood-4')!;
  it('Brentwood 4, The Drive mini-roundabout, is one',()=>{
    expect(passingStage(route.challenges.find(c=>c.id==='drive-mini')!)?.wait.id).toBe('approach');
  });
  it('waited for closer in when the dice say so, and asked to go at the line otherwise',()=>{
    const waited=withPassedTraffic(route,()=>.9).challenges.find(x=>x.id==='drive-mini')!,authored=route.challenges.find(x=>x.id==='drive-mini')!;
    expect(waited.stages).toEqual(authored.stages);
    const was=authored.place['approach']!.when!.at,now=waited.place['approach']!.when!.at;
    expect(Math.hypot(now.x-was.x,now.z-was.z)).toBeGreaterThan(3);
    const c=withPassedTraffic(route,()=>0).challenges.find(x=>x.id==='drive-mini')!;
    expect(c.stages.map(s=>s.id)).toEqual(['approach']);
    expect(c.stages[0]!.safe).toBe('go');
    expect(c.place['clear']).toBeUndefined();
  });
  it('every route stays consistent: each next names a stage that is there, with its place',()=>{
    let n=0;
    for(const r of DECISION_ROUTES)for(const c of withPassedTraffic(r,()=>0).challenges){
      const ids=new Set(c.stages.map(s=>s.id));
      for(const s of c.stages){expect(c.place[s.id],`${r.id}:${c.id}:${s.id}`).toBeDefined();for(const t of Object.values(s.next))if(t&&t!=='done')expect(ids.has(t)||t==='done',`${r.id}:${c.id}:${s.id}->${t}`).toBe(true)}
      if(r.challenges.find(x=>x.id===c.id)!.stages.length!==c.stages.length)n++;
    }
    expect(n).toBeGreaterThan(20);
    console.log('give ways that can be passed:',n);
  });
});
