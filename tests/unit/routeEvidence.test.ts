import {describe,expect,it} from 'vitest';
import {belowNewBar,evidenceEntry} from '../../tools/centres/routeEvidence.mjs';
import data from '../../src/decision/routeEvidence.json';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {challengeEvidence,evidenceLine,routeEvidence} from '../../src/decision/evidence';

describe('route evidence generator',()=>{
  it('ships outcomes only: rounded share, known count, the challenge ids',()=>{
    expect(evidenceEntry({share:.8765,known:4,challenges:{a:{at:'High Street lights',sources:2}}})).toEqual({share:.88,known:4,challenges:['a']});
  });
  it('judges the new bar: 80% and 4 of 8',()=>{
    expect(belowNewBar(.5,2)).toEqual([]);
    expect(belowNewBar(.496,2)).toEqual([]);
    expect(belowNewBar(.49,2)).toHaveLength(1);
    expect(belowNewBar(.9,1)).toHaveLength(1);
    expect(belowNewBar(.4,null)).toHaveLength(1);
  });
  it('the generated file has an entry for routes in DECISION_ROUTES only, in shape, and nothing about sources',()=>{
    const ids=new Set(DECISION_ROUTES.map(r=>r.id));
    const all=data as Record<string,{share:number;known:number|null;challenges:string[]}>;
    expect(Object.keys(all).length).toBeGreaterThan(50);
    for(const [id,e] of Object.entries(all)){
      expect(ids.has(id)).toBe(true);
      expect(Object.keys(e).sort()).toEqual(['challenges','known','share']);
      expect(e.share).toBeGreaterThanOrEqual(0);expect(e.share).toBeLessThanOrEqual(1);
      expect(Math.round(e.share*100)/100).toBe(e.share);
      const route=DECISION_ROUTES.find(r=>r.id===id)!;
      if(e.known===null)expect(e.challenges).toEqual([]);else expect(e.challenges).toHaveLength(e.known);
      for(const c of e.challenges)expect(route.challenges.some(x=>x.id===c)).toBe(true);
    }
    expect(JSON.stringify(data)).not.toMatch(/routepov|youtube|instructor|forum|video|route-list|http/i);
  });
  it('the app words it without naming sources, and says nothing for a route without evidence',()=>{
    const s=routeEvidence('stafford-1')!;
    expect(evidenceLine('stafford-1',8)).toBe(`${Math.round(s.share*100)}% on known test roads · ${s.known} of 8 at known test junctions`);
    // Under half: no figure.
    for(const id of ['east-kilbride-1','greenock-1'])
      expect(evidenceLine(id,8)).toBe(`Less than 50% on known test roads · ${routeEvidence(id)!.known} of 8 at known test junctions`);
    expect(evidenceLine('bedford-1',8)).toMatch(/^50% on known test roads/);
    expect(challengeEvidence('stafford-1',s.challenges[0]!)).toBe('Known test junction');
    expect(evidenceLine('no-such-route',8)).toBeNull();
    expect(challengeEvidence('stafford-1','no-such')).toBeNull();
    for(const r of DECISION_ROUTES){const l=evidenceLine(r.id,8);if(l)expect(l).not.toMatch(/—/)}
  });
});
