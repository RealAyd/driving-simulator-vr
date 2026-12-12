import {describe,expect,it} from 'vitest';
import {KIND_LABEL,LABEL_ORDER,belowNewBar,evidenceEntry} from '../../tools/centres/routeEvidence.mjs';
import data from '../../src/decision/routeEvidence.json';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {challengeEvidence,evidenceLine,routeEvidence} from '../../src/decision/evidence';

describe('route evidence generator',()=>{
  it('maps source kinds to the short labels',()=>{
    expect(KIND_LABEL['route-list']).toBe('Test route lists');
    expect(KIND_LABEL['template']).toBe('Test route lists');
    expect(KIND_LABEL['instructor-page']).toBe('Instructors');
    expect(KIND_LABEL['guide']).toBe('Instructors');
    for(const k of ['learner','learner-account','forum'])expect(KIND_LABEL[k]).toBe('Learners');
    expect(KIND_LABEL['video']).toBe('Test videos');
    for(const k of ['official','dvsa','statistics','centre-page'])expect(KIND_LABEL[k]).toBe('DVSA');
    expect(KIND_LABEL['news']).toBeUndefined();
  });
  it('builds a compact entry: rounded share, distinct labels in order, the sources used',()=>{
    const e=evidenceEntry({share:.8765,known:4,sourceIds:['s3','s1','s2','s1','s9'],
      sources:[{id:'s1',kind:'route-list'},{id:'s2',kind:'forum'},{id:'s3',kind:'template'},{id:'s4',kind:'video'}],
      challenges:{'a':{at:'High Street lights',sources:2}}});
    expect(e).toEqual({share:.88,known:4,sourceKinds:['Test route lists','Learners'],sourceCount:3,challenges:{'a':{at:'High Street lights',sources:2}}});
  });
  it('judges the new bar: 80% and 4 of 8',()=>{
    expect(belowNewBar(.8,4)).toEqual([]);
    expect(belowNewBar(.796,4)).toEqual([]);
    expect(belowNewBar(.79,4)).toHaveLength(1);
    expect(belowNewBar(.9,3)).toHaveLength(1);
    expect(belowNewBar(.5,null)).toHaveLength(1);
  });
  it('the generated file has an entry for routes in DECISION_ROUTES only, in shape',()=>{
    const ids=new Set(DECISION_ROUTES.map(r=>r.id));
    const all=data as Record<string,{share:number;known:number|null;sourceKinds:string[];sourceCount:number;challenges:Record<string,{at:string;sources:number}>}>;
    expect(Object.keys(all).length).toBeGreaterThan(50);
    for(const [id,e] of Object.entries(all)){
      expect(ids.has(id)).toBe(true);
      expect(e.share).toBeGreaterThanOrEqual(0);expect(e.share).toBeLessThanOrEqual(1);
      expect(Math.round(e.share*100)/100).toBe(e.share);
      for(const k of e.sourceKinds)expect(LABEL_ORDER).toContain(k);
      const route=DECISION_ROUTES.find(r=>r.id===id)!;
      const challenges=Object.keys(e.challenges);
      if(e.known===null)expect(challenges).toEqual([]);else expect(challenges).toHaveLength(e.known);
      for(const c of challenges){expect(route.challenges.some(x=>x.id===c)).toBe(true);expect(e.challenges[c]!.sources).toBeGreaterThan(0)}
    }
  });
  it('the app words it, and says nothing for a route without evidence',()=>{
    const s=routeEvidence('stafford-1')!;
    expect(evidenceLine('stafford-1',8)).toBe(`${Math.round(s.share*100)}% on reported test roads · ${s.known} of 8 at junctions named in test reports`);
    const [cid,c]=Object.entries(s.challenges)[0]!;
    expect(challengeEvidence('stafford-1',cid)).toBe(`Named in ${c.sources} test report${c.sources===1?'':'s'}`);
    expect(evidenceLine('brentwood-1',8)).toBeNull();
    expect(challengeEvidence('stafford-1','no-such')).toBeNull();
    for(const r of DECISION_ROUTES){const l=evidenceLine(r.id,8);if(l)expect(l).not.toMatch(/—/)}
  });
});
