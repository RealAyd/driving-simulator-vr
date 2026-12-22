import {describe,expect,it} from 'vitest';
import {belowNewBar,evidenceEntry,evidenceRoads,roadKey,sameRoad} from '../../tools/centres/routeEvidence.mjs';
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
  it('matches a road by its whole name: another kind of road is another road',()=>{
    expect(sameRoad('Middleton Road','Middleton Way')).toBe(false);
    expect(sameRoad('Church Street','Church Lane')).toBe(false);
    expect(sameRoad('Heysham Hill','Heysham Avenue')).toBe(false);
    expect(sameRoad('Middleton Road','Middleton Road')).toBe(true);
  });
  it('allows short forms, road numbers and spellings, and a source that gives no kind of road',()=>{
    expect(roadKey('A52 Somerby Hill')).toBe('somerby hill');
    expect(sameRoad('A690 (Durham Road)','A690')).toBe(true);
    expect(sameRoad('A690','A167')).toBe(false);
    expect(sameRoad('Middleton Rd','Middleton Road')).toBe(true);
    expect(sameRoad('St. George\u2019s Ave','St George\'s Avenue')).toBe(true);
    expect(sameRoad('St Marks St','Saint Mark\'s Street')).toBe(true);
    expect(sameRoad('Fosse Dyke Road','Fosse Dike Road')).toBe(true);
    expect(sameRoad('Somerby','Somerby Hill')).toBe(true);
    expect(sameRoad('High','Higher Street')).toBe(false);
    expect(sameRoad('Road','High Road')).toBe(false);
  });
  it('takes the road at the source\'s place, not another of the same name, and a name with no kind only where it is one road',()=>{
    const line=(x0:number,z:number,x1:number)=>[{x:x0,z},{x:x1,z}];
    const map=[
      {id:'high-street-1',name:'High Street',centreline:line(0,0,200)},{id:'high-street-2',name:'High Street',centreline:line(700,0,900)},
      {id:'high-street-3',name:'High Street',centreline:line(0,1500,200)},
      {id:'mill-lane-4',name:'Mill Lane',centreline:line(0,300,200)},{id:'mill-road-5',name:'Mill Road',centreline:line(0,400,200)},
      {id:'somerby-hill-6',name:'Somerby Hill',centreline:line(0,500,200)},{id:'service-7',centreline:line(0,600,200)},
      {id:'temeside-8',name:'Temeside',centreline:line(0,700,200)},{id:'temeside-gardens-9',name:'Temeside Gardens',centreline:line(0,800,200)}];
    const ids=(roads:{name:string;map?:{osm?:string}}[],at:{x:number;z:number}|null=null)=>[...evidenceRoads(roads,map,()=>at).keys()].sort();
    expect(ids([{name:'High Street'}])).toEqual(['high-street-1','high-street-2','high-street-3']);
    expect(ids([{name:'High St'}],{x:50,z:5})).toEqual(['high-street-1','high-street-2']);
    expect(ids([{name:'High Street'}],{x:50,z:5000})).toEqual(['high-street-1','high-street-2','high-street-3']);
    expect(ids([{name:'Mill'}])).toEqual([]);
    expect(ids([{name:'Temeside'}])).toEqual(['temeside-8']);
    expect(ids([{name:'Somerby'}])).toEqual(['somerby-hill-6']);
    expect(ids([{name:'The way in',map:{osm:'way/7'}}])).toEqual(['service-7']);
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
