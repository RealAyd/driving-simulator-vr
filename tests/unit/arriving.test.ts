import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {QUIET_MS,whileArriving} from '../../src/assets/arriving';

describe('a download that stalls',()=>{
  beforeEach(()=>{vi.useFakeTimers()});
  afterEach(()=>{vi.useRealTimers()});
  it('counts as failed once nothing has come for a while, however much came before',async()=>{
    let more!:(all?:boolean)=>void;const stopped=vi.fn();
    const got=whileArriving(m=>{more=m;return new Promise<string>(()=>{})},QUIET_MS,stopped).then(()=>'arrived',(e:Error)=>e.message);
    for(let i=0;i<5;i++){await vi.advanceTimersByTimeAsync(QUIET_MS-1000);more()}
    expect(stopped).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(QUIET_MS+1);
    expect(await got).toMatch(/^Failed to fetch/);
    expect(stopped).toHaveBeenCalledTimes(1);
  });
  it('one that keeps coming takes as long as it needs, and once it is all here so may what is made of it',async()=>{
    const got=whileArriving(async more=>{
      for(let i=0;i<4;i++){await new Promise(r=>setTimeout(r,QUIET_MS-1000));more()}
      more(true);await new Promise(r=>setTimeout(r,3*QUIET_MS));return 'made';
    });
    await vi.advanceTimersByTimeAsync(8*QUIET_MS);
    expect(await got).toBe('made');
  });
});

it('fetchArriving gives the answer as fetch does, body, status and type',async()=>{
  const {fetchArriving}=await import('../../src/assets/arriving');
  vi.stubGlobal('fetch',async(url:string)=>new Response(url==='/head'?null:'{"a":1}',{status:url==='/no'?404:200,headers:{'Content-Type':'application/json'}}));
  try{
    const r=await fetchArriving('/yes');
    expect([r.ok,r.headers.get('content-type'),await r.json()]).toEqual([true,'application/json',{a:1}]);
    expect((await fetchArriving('/no')).status).toBe(404);
    expect((await fetchArriving('/head')).ok).toBe(true);
  }finally{vi.unstubAllGlobals()}
});
