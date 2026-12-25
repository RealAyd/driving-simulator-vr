import {describe,expect,it} from 'vitest';

/** What a round doubts by itself (tools/looks/marks.mjs). */
interface Vehicle{id:string;halfWidth:number;halfLength:number}
const {inBetween,saidColour,waitsForOwner}=await import(/* @vite-ignore */ '../../tools/looks/marks.mjs' as string) as {
  inBetween:(traffic:Vehicle[],front:number,to:number,on:(t:Vehicle)=>{s:number;d:number}|null)=>Vehicle[];saidColour:(t?:string)=>string|null;waitsForOwner:(c:unknown)=>boolean};

describe('what a round doubts',()=>{
  it('everyday traffic between the car and what is asked about: not behind the car, beyond it, or in the other lane',()=>{
    // (Cambridge 1: a bus before the crossing, whose lights were green.)
    const at:Record<string,{s:number;d:number}>={bus:{s:30,d:.4},behind:{s:4,d:0},beyond:{s:70,d:0},oncoming:{s:30,d:3.2},tail:{s:52,d:0}},bus=(id:string)=>({id,halfWidth:1.275,halfLength:5.75});
    expect(inBetween(Object.keys(at).map(bus),12,50,t=>at[t.id]!).map(t=>t.id)).toEqual(['bus','tail']);
  });
  it('the colour the words say, and no road\'s name',()=>{
    expect(saidColour('Approaching the lights. They are red.')).toBe('red');
    expect(saidColour('At the stop line. The lights have turned green.')).toBe('green');
    expect(saidColour('On High Street, the crossing ahead.')).toBeNull();
    expect(saidColour('Waiting at Green Lane.')).toBeNull();
  });
  it('lights alone, red then green, wait for the owner; not with somebody crossing',()=>{
    const c={lights:{x:0,z:0},starts:[] as unknown[],stages:[{id:'a',safe:'wait'},{id:'b',safe:'go'}],place:{a:{lights:'red'},b:{lights:'red'}}};
    expect(waitsForOwner(c)).toBe(true);
    expect(waitsForOwner({...c,starts:[{actor:'p'}]})).toBe(false);
    expect(waitsForOwner({...c,lights:undefined})).toBe(false);
  });
});
