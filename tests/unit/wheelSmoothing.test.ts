import {describe,expect,it} from 'vitest';
import {WHEEL_STILL,easeWheel} from '../../src/cockpit/wheelSmoothing';

describe('the drawn steering wheel',()=>{
  it('stays still while the steering trembles either way',()=>{
    let w={turn:.5,movingBy:0};const seen=new Set<number>();
    for(let i=0;i<120;i++){w=easeWheel(w.turn,.5+(i%2?1:-1)*WHEEL_STILL*.8,1/60,w.movingBy);seen.add(w.turn)}
    expect([...seen]).toEqual([.5]);
  });
  it('follows a real turn within a third of a second, without overshooting',()=>{
    let w={turn:0,movingBy:0};let max=0;
    for(let i=0;i<20;i++){w=easeWheel(w.turn,2,1/60,w.movingBy);max=Math.max(max,w.turn)}
    expect(w.turn).toBeGreaterThan(1.9);
    expect(max).toBeLessThanOrEqual(2);
  });
  it('comes back to straight ahead',()=>{
    let w={turn:1,movingBy:0};
    for(let i=0;i<240;i++)w=easeWheel(w.turn,0,1/60,w.movingBy);
    expect(Math.abs(w.turn)).toBeLessThan(WHEEL_STILL);
  });
});
