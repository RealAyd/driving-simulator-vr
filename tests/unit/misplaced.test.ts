import {describe,expect,it} from 'vitest';
import {misplaced} from './decisionDrive';

type Pause=Parameters<typeof misplaced>[0];
/** A question whose road user is `off` metres from its point, `left` metres short of it (past it: negative), and meets the car's way in `meets` metres (never: null). */
const at=(safe:'go'|'wait',kind:'stop'|'moving',user:{off:number;left:number;meets:number|null})=>({
  at:{challenge:{id:'turn'},stage:{id:'clear',safe},place:{when:{actor:'car'},pause:{kind}}},
  user:{speed:8,onMini:null,atLine:true,...user}
}) as unknown as Pause;

describe('where a question\'s road user stands',()=>{
  it('one that had to be waited for may be well past its point, once it is out of the car\'s way',()=>{
    expect(misplaced(at('go','stop',{off:22,left:-22,meets:null}))).toBeNull();
    expect(misplaced(at('go','stop',{off:5,left:5,meets:null}))).toBeNull();
  });
  it('but not while it still has to cross the car\'s way, before its point or past it',()=>{
    expect(misplaced(at('go','stop',{off:22,left:-22,meets:6}))).toContain('not yet out of the car\'s way');
    expect(misplaced(at('go','stop',{off:5,left:5,meets:6}))).toContain('not yet out of the car\'s way');
  });
  it('one to wait for is never past its point, nor out of the way',()=>{
    expect(misplaced(at('wait','stop',{off:3,left:-3,meets:20}))).toContain('3 m from its point');
    expect(misplaced(at('wait','stop',{off:3,left:3,meets:null}))).toContain('not coming');
    expect(misplaced(at('wait','stop',{off:3,left:3,meets:20}))).toBeNull();
  });
  it('on the move it is at its point, whatever the answer',()=>{
    expect(misplaced(at('go','moving',{off:3,left:-3,meets:null}))).toContain('3 m from its point');
    expect(misplaced(at('go','moving',{off:1.5,left:-1.5,meets:null}))).toBeNull();
  });
});
