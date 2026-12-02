import {describe,expect,it} from 'vitest';
import {detectInApp} from '../../src/app/inApp';

const store=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)}}};
describe('inside the Practical app',()=>{
  it('is known from the web view\'s user-agent tag',()=>{
    expect(detectInApp('Mozilla/5.0 (Linux; Android 14) DrivingPracticeApp/3.2','',store())).toBe(true);
    expect(detectInApp('Mozilla/5.0 (Linux; Android 14) Chrome/130','',store())).toBe(false);
  });
  it('or from ?app=practical, remembered for the visit',()=>{
    const s=store();
    expect(detectInApp('Chrome','?app=practical',s)).toBe(true);
    expect(detectInApp('Chrome','',s)).toBe(true);
    expect(detectInApp('Chrome','?app=other',store())).toBe(false);
  });
  it('works without storage (the address alone decides)',()=>{
    expect(detectInApp('Chrome','?app=practical',null)).toBe(true);
    expect(detectInApp('Chrome','',null)).toBe(false);
  });
});
