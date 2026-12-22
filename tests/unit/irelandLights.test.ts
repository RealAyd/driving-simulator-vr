import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {TrafficSignals,type Aspect} from '../../src/world/trafficSignals';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** The same junctions run as Great Britain and as Ireland: only the red-and-amber aspect differs. */
const run=(country?:'gb'|'ie')=>{
  const signals=new TrafficSignals(parseLocation({...goodmayesJson,...(country?{country}:{})}));
  const seen=new Map<string,Aspect[]>(),greenAt=new Map<string,number[]>();
  for(let t=0;t<240;t+=.1){
    signals.fixedUpdate(.1);
    for(const s of signals.stops){
      const l=seen.get(s.id)??[];
      if(l.at(-1)!==s.state){l.push(s.state);if(s.state==='green')greenAt.set(s.id,[...(greenAt.get(s.id)??[]),Math.round(t*10)])}
      seen.set(s.id,l);
    }
  }
  return {seen,greenAt};
};

describe('traffic lights by country',()=>{
  it('Ireland: red, green, amber, red, and never red and amber',()=>{
    const {seen}=run('ie');
    const order=['red','green','amber'];
    expect(seen.size).toBeGreaterThan(0);
    for(const [id,states] of seen){
      expect(states,id).not.toContain('red-amber');
      expect(states.length,id).toBeGreaterThan(3);
      for(let i=1;i<states.length;i++)expect(order.indexOf(states[i]!),`${id}: ${states.join(' ')}`).toBe((order.indexOf(states[i-1]!)+1)%3);
    }
  });

  it('Great Britain keeps red and amber, with or without a country on the location',()=>{
    for(const c of [undefined,'gb'] as const){
      const {seen}=run(c);
      for(const [id,states] of seen)expect(states,id).toContain('red-amber');
    }
  });

  it('greens start at the same moments in both countries',()=>{
    expect(run('ie').greenAt).toEqual(run().greenAt);
  });
});
