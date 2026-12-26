import {expect,it} from 'vitest';
import {StillPicture} from '../../src/engine/stillPicture';

/** Frames every 16 ms for `ms`, each drawing taking `cost`: when it drew. */
const run=(p:StillPicture,ms:number,cost:number,view:(t:number)=>string=()=>'a',covered=false,from=0)=>{
  const at:number[]=[];let until=Infinity;
  for(let t=from;t<from+ms;t+=16){
    if(t>=until){p.done(until);until=Infinity}
    if(p.due(t,view(t),covered)){p.drew(t,view(t),covered);at.push(t);until=t+cost}
  }
  return at;
};

it('a picture that stands still is drawn at once, then about four times a second, not sixty',()=>{
  const p=new StillPicture(),first=run(p,96,5);p.done(85);
  const at=run(p,4000,5,()=>'a',false,96);
  // (Each mirror and the shadows have had their turn.)
  expect(first).toEqual([0,16,32,48,64,80]);
  expect(at.length).toBeGreaterThan(12);expect(at.length).toBeLessThanOrEqual(17);
});

it('on a slow machine it takes at most a tenth of the time, and never queues one drawing behind another',()=>{
  const p=new StillPicture(),fresh=run(p,5_000,200),at=run(p,30_000,200,()=>'a',false,5_000);
  expect(at.length*200).toBeLessThanOrEqual(3_200);
  expect(at.length).toBeGreaterThan(8);
  // (Just asked for, it comes sooner: what is in it arrives one piece after another.)
  expect(fresh[3]).toBeLessThan(1_500);
});

it('one very slow drawing does not keep the next one away',()=>{
  const p=new StillPicture();
  p.drew(0,'a');p.done(20);
  for(let t=300;t<2_000;t+=300){p.drew(t,'a');p.done(t+20)}
  p.drew(2_000,'a');p.done(5_000);
  expect(p.due(5_100,'a',false)).toBe(true);
});

it('seen from somewhere else, it is drawn each frame the view changes; behind a card it waits its turn',()=>{
  const turning=(t:number)=>String(t);
  expect(run(new StillPicture(),800,4,turning).length).toBe(50);
  const p=new StillPicture();run(p,96,4,turning,true);p.done(84);
  expect(run(p,800,4,turning,true,96).length).toBeLessThan(5);
});

it('asked for, it is drawn at the next frame, covered or not, even while one is still being drawn',()=>{
  const p=new StillPicture();
  p.drew(0,'a',true);
  expect(p.due(16,'a',true)).toBe(false);
  p.ask();
  expect(p.due(32,'a',true)).toBe(true);
  // (And made whole: the mirrors take turns.)
  let n=0;for(let t=32;t<400;t+=16)if(p.due(t,'a',true)){p.drew(t,'a',true);p.done(t+8);n++}
  expect(n).toBe(7);
});

it('at a question the lamps go on flashing: ten times a second, and every frame while the view moves and just after',()=>{
  const p=new StillPicture(),at:number[]=[],view=(t:number)=>t<320?String(t):'a';
  for(let t=0;t<2_320;t+=16)if(p.due(t,view(t),false,true)){p.drew(t,view(t));at.push(t)}
  expect(at.filter(t=>t<320).length).toBe(20);
  expect(at.filter(t=>t>=320&&t<520).length).toBeLessThan(9);
  expect(at.filter(t=>t>=320&&t<400).length).toBe(5);
  const later=at.filter(t=>t>=520);
  expect(later.length).toBeGreaterThan(13);expect(later.length).toBeLessThanOrEqual(18);
  for(let i=1;i<later.length;i++)expect(later[i]!-later[i-1]!).toBeLessThanOrEqual(120);
});
