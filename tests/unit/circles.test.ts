import {expect,it} from 'vitest';
import {LEARNER,circleOf,holderIn} from '../../src/actors/circles';

it('who somebody stands for is read from what they say holds them',()=>{
  for(const [why,who] of [['behind traffic-4','traffic-4'],['letting traffic-8 by','traffic-8'],['crossing royal-right-car','royal-right-car'],['kept off (crossing traffic-2)','traffic-2'],
    ['learner',LEARNER],['learner (creeping past)',LEARNER],['letting learner by',LEARNER],['kept off (learner (creeping past))',LEARNER],['crossing learner',LEARNER],['giving way to learner',LEARNER],
    ['junction busy','traffic-9']] as const)expect(holderIn(why,'traffic-9'),why).toBe(who);
  for(const why of ['','lights','dead end','giving way','kept off','learner passing','waiting for queue',undefined])expect(holderIn(why),String(why)).toBeUndefined();
});

it('a circle is found by whoever queues for it, in order, and through the learner too',()=>{
  const of=(on:Record<string,string>)=>(id:string)=>on[id];
  // (Three across a crossroads, a fourth behind the first of them.)
  const three=of({d:'a',a:'b',b:'c',c:'a'});
  expect(circleOf('a',three)).toEqual(['a','b','c']);
  expect(circleOf('d',three)).toEqual(['a','b','c']);
  expect(circleOf('a',of({a:LEARNER,[LEARNER]:'b',b:'a'}))).toEqual(['a',LEARNER,'b']);
  // (A queue at lights: nobody holds the first.)
  expect(circleOf('d',of({d:'a',a:'b'}))).toBeNull();
});
