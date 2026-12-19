import {describe,expect,it} from 'vitest';
import {markReviewed,reviewAsk,type Finished} from '../../src/app/reviewPrompt';

const memory=()=>{const m=new Map<string,string>();return {get:(k:string)=>m.get(k)??null,set:(k:string,v:string)=>void m.set(k,v)}};
const drive=(kind:Finished['kind'],extra:Partial<Finished>={}):Finished=>({kind,completed:true,...extra});

describe('review prompt',()=>{
  it('asks for a review after the first passed mock test, once',()=>{
    const m=memory();
    expect(reviewAsk(drive('mock',{passed:false}),m)).toBeNull();
    const ask=reviewAsk(drive('mock',{passed:true,centre:'Stafford'}),m);
    expect(ask?.kind).toBe('review');
    expect(ask?.href).toBe('rate.html?from=first-mock&centre=Stafford');
    expect(reviewAsk(drive('mock',{passed:true}),m)).toBeNull();
  });
  it('asks after the first finished Scenarios route, not an abandoned one',()=>{
    const m=memory();
    expect(reviewAsk(drive('scenario',{completed:false}),m)).toBeNull();
    expect(reviewAsk(drive('scenario'),m)?.href).toContain('from=first-scenario');
    expect(reviewAsk(drive('scenario'),m)).toBeNull();
  });
  it('asks on the second Guided Practice, not the first',()=>{
    const m=memory();
    expect(reviewAsk(drive('guided'),m)).toBeNull();
    expect(reviewAsk(drive('guided'),m)?.kind).toBe('review');
    expect(reviewAsk(drive('guided'),m)).toBeNull();
  });
  it('asks what to improve after the fifth drive, once',()=>{
    const m=memory();
    for(let i=0;i<4;i++)expect(reviewAsk(drive('other'),m)).toBeNull();
    const ask=reviewAsk(drive('other'),m);
    expect(ask?.kind).toBe('improve');
    expect(ask?.href).toBe('rate.html?ask=improve&from=fifth-drive');
    expect(reviewAsk(drive('other'),m)).toBeNull();
  });
  it('a review moment on the fifth drive comes first; improve follows on the next',()=>{
    const m=memory();
    for(let i=0;i<4;i++)reviewAsk(drive('other'),m);
    expect(reviewAsk(drive('scenario'),m)?.kind).toBe('review');
    expect(reviewAsk(drive('other'),m)?.kind).toBe('improve');
  });
  it('no more review asks once reviewed',()=>{
    const m=memory();
    markReviewed(m);
    expect(reviewAsk(drive('mock',{passed:true}),m)).toBeNull();
  });
});
