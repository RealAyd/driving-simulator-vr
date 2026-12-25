import {describe,expect,it} from 'vitest';
import {skyPixels} from '../../src/world/clouds';
import {SKIES} from '../../src/world/surfaces';

const W=256,H=64;
const at=(p:Uint8ClampedArray,x:number,y:number)=>[0,1,2].map(q=>p[(y*W+x)*4+q]!);
const apart=(a:number[],b:number[])=>Math.max(...a.map((v,i)=>Math.abs(v-b[i]!)));

describe('the painted skies',()=>{
  it('join up all the way round: no edge where the picture meets itself',()=>{
    for(const [kind,look] of Object.entries(SKIES)){
      const p=skyPixels(look,W,H);
      let seam=0,inside=0;
      for(let y=0;y<H;y++){seam=Math.max(seam,apart(at(p,W-1,y),at(p,0,y)));for(let x=1;x<W;x++)inside=Math.max(inside,apart(at(p,x-1,y),at(p,x,y)))}
      expect(seam,kind).toBeLessThanOrEqual(inside);
    }
  });
  it('meet the haze at the horizon in one colour',()=>{
    for(const [kind,look] of Object.entries(SKIES)){
      const p=skyPixels(look,W,H);
      for(let x=0;x<W;x+=7)expect(apart(at(p,x,H-1),at(p,0,H-1)),kind).toBeLessThanOrEqual(1);
    }
  });
  it('have blue between the clouds on a dry day, and none in rain',()=>{
    const blue=(p:Uint8ClampedArray)=>{let n=0;for(let i=0;i<p.length;i+=4)if(p[i+2]!-p[i]!>40)n++;return n/(W*H)};
    const day=blue(skyPixels(SKIES.day,W,H));
    expect(day).toBeGreaterThan(.2);expect(day).toBeLessThan(.85);
    expect(blue(skyPixels(SKIES.rain,W,H))).toBe(0);
  });
  it('have soft clouds, not shapes cut out: from the blue to full white takes some way',()=>{
    // (As painted, 1024 dots round: how much of the way from blue to white one dot to the next is, at the steepest places.)
    const w=1024,h=256,p=skyPixels(SKIES.day,w,h),steps:number[]=[];
    for(let y=0;y<h*.7;y++)for(let x=1;x<w;x++)steps.push(Math.abs(p[(y*w+x)*4]!-p[(y*w+x-1)*4]!));
    steps.sort((a,b)=>a-b);
    expect(steps[Math.floor(steps.length*.99)]!).toBeLessThan(13);
  });
});
