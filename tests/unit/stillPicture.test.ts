import {expect,it} from 'vitest';
import {StillPicture} from '../../src/engine/stillPicture';

/** Frames every 16 ms for `ms`, each drawing taking `cost`: when it drew. */
const run=(p:StillPicture,ms:number,cost:number,view:(t:number)=>string=()=>'a',covered=false,from=0)=>{
  const at:number[]=[];let until=Infinity;
  for(let t=from;t<from+ms;t+=16){
    if(t>=until){p.done(until);until=Infinity}
    if(p.due(t,view(t),covered)){p.drew(t,view(t));at.push(t);until=t+cost}
  }
  return at;
};

it('a picture that stands still is drawn at once, then about four times a second, not sixty',()=>{
  const at=run(new StillPicture(),4000,5);
  expect(at[0]).toBe(0);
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
  expect(run(new StillPicture(),800,4,turning,true).length).toBeLessThan(5);
});

it('asked for, it is drawn at the next frame, covered or not, even while one is still being drawn',()=>{
  const p=new StillPicture();
  p.drew(0,'a');
  expect(p.due(16,'a',true)).toBe(false);
  p.ask();
  expect(p.due(32,'a',true)).toBe(true);
  p.drew(32,'a');p.done(40);
  expect(p.due(48,'a',true)).toBe(false);
});

it('at a question the lamps go on flashing: ten times a second, and every frame while the view moves and just after',()=>{
  const p=new StillPicture(),at:number[]=[],view=(t:number)=>t<320?String(t):'a';
  for(let t=0;t<2_320;t+=16)if(p.due(t,view(t),false,true)){p.drew(t,view(t));at.push(t)}
  expect(at.filter(t=>t<320).length).toBe(20);
  expect(at.filter(t=>t>=320&&t<520).length).toBe(13);
  const later=at.filter(t=>t>=520);
  expect(later.length).toBeGreaterThan(13);expect(later.length).toBeLessThanOrEqual(18);
  for(let i=1;i<later.length;i++)expect(later[i]!-later[i-1]!).toBeLessThanOrEqual(120);
});
