import {expect,it} from 'vitest';
import {furthestCopy} from '../../src/world/animatedPeople';

it('someone near takes the lifelike figure of the one furthest off, never of someone nearer, nor a child\'s',()=>{
  const near=(id:string,child=false)=>({id,child}),ordered=[near('a'),near('b'),near('kid',true),near('c'),near('d')];
  const slots=[{owner:'a',child:false},{owner:'c',child:false},{owner:'d',child:false},{owner:'kid',child:true}];
  expect(furthestCopy(slots,ordered,1)?.owner).toBe('d');
  expect(furthestCopy(slots.slice(0,1),ordered,1)).toBeNull();
  expect(furthestCopy(slots.slice(3),ordered,1)).toBeNull();
  expect(furthestCopy(slots.slice(0,2),ordered,4)).toBeNull();
});
