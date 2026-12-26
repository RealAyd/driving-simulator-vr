import {describe,expect,it} from 'vitest';
import {misplaced} from './decisionDrive';

type Pause=Parameters<typeof misplaced>[0];
/** A question about a car coming at 8 m/s: `left` metres short of its point (past it: under 0), `meets` metres short of the car's way. */
const at=(safe:'go'|'wait',left:number,meets:number|null,kind='stop')=>misplaced({
  at:{challenge:{id:'left-turn'},stage:{id:'clear',safe},place:{when:{actor:'blue-car'},pause:{kind}}},
  user:{off:Math.abs(left),left,meets,speed:8,onMini:null,atLine:true}
} as unknown as Pause);

describe('where the road user of a question is',()=>{
  it('past its point and out of the way, "go" is right however far it has gone',()=>{
    expect(at('go',-12,null)).toBeNull();expect(at('go',-22,null)).toBeNull();
  });
  it('past its point and still to cross the way, it is not',()=>{expect(at('go',-12,6)).toMatch(/12 m from its point/)});
  it('short of its point, "go" is right only out of the way',()=>{
    expect(at('go',12,null)).toBeNull();expect(at('go',12,6)).toMatch(/not yet out of the car's way/);
  });
  it('past its point it is wrong to wait for, crossing or not',()=>{
    expect(at('wait',-12,null)).toMatch(/12 m from its point/);expect(at('wait',-12,20)).toMatch(/12 m from its point/);
  });
  it('and wrong at a question on the move',()=>{
    expect(at('go',-12,null,'moving')).toMatch(/12 m from its point/);expect(at('wait',-12,null,'moving')).toMatch(/12 m from its point/);
  });
});
