import {beforeEach,describe,expect,it} from 'vitest';
import {cleanRuns,faults,recordRun,streakLabel,weakSpot} from '../../src/lessons/coaching';

const mem=new Map<string,string>();
(globalThis as any).localStorage={getItem:(k:string)=>mem.get(k)??null,setItem:(k:string,v:string)=>void mem.set(k,v),removeItem:(k:string)=>void mem.delete(k)};
const fault=(ruleId:string,x=0)=>({ruleId,explanation:ruleId,x,z:0});

describe('coaching',()=>{
  beforeEach(()=>mem.clear());
  it('counts clean runs in a row and starts again after a fault',()=>{
    expect(recordRun('zebra',[])).toBe(1);
    expect(recordRun('zebra',[])).toBe(2);
    expect(recordRun('zebra',[fault('mirrors')])).toBe(0);
    expect(cleanRuns('zebra')).toBe(0);
    expect(cleanRuns('other')).toBe(0);
    expect(streakLabel(1)).toBe('1 of 3 clean in a row');
    expect(streakLabel(5)).toBe('3 of 3 clean in a row');
  });
  it('keeps faults with their place, and offers the most frequent on a drill not yet mastered',()=>{
    recordRun('a',[fault('signal',4)],1);
    recordRun('b',[fault('mirrors'),fault('signal',9)],2);
    expect(faults()[0]).toMatchObject({exercise:'b',ruleId:'mirrors',at:2});
    expect(weakSpot()).toMatchObject({ruleId:'signal',exercise:'b',x:9});
    // A clean run clears that drill's faults.
    recordRun('b',[]);
    expect(weakSpot()).toMatchObject({ruleId:'signal',exercise:'a',x:4});
    recordRun('a',[]);
    expect(weakSpot()).toBeNull();
  });
  it('keeps the last 40 faults',()=>{
    for(let i=0;i<50;i++)recordRun('a',[fault(`r${i}`)]);
    expect(faults()).toHaveLength(40);
    expect(faults()[0]!.ruleId).toBe('r49');
  });
});
