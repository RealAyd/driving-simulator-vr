import {describe,expect,it} from 'vitest';

/** What a round doubts by itself (tools/looks/marks.mjs). */
interface Vehicle{id:string;halfWidth:number;halfLength:number}
const {astride,colourOf,inBetween,saidColour,signalGiven}=await import(/* @vite-ignore */ '../../tools/looks/marks.mjs' as string) as {
  inBetween:(traffic:Vehicle[],front:number,to:number,on:(t:Vehicle)=>{s:number;d:number}|null)=>Vehicle[];saidColour:(t?:string)=>string|null;colourOf:(set:unknown,explain?:string)=>string|null;signalGiven:(c:unknown,stage:string)=>string|null;astride:(lateral:number,half:number,side:number,lanes:number,width:number)=>number};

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
    expect(saidColour('They have just changed to amber.')).toBe('amber');
  });
  it('where only the answer names it, or they are held at red for the question, that colour',()=>{
    const ahead={state:'On High Street, the crossing ahead.',pause:{kind:'moving'}};
    expect(colourOf(ahead,'Wait at the line: the lights were red.')).toBe('red');
    expect(colourOf({...ahead,lights:'red'},'Mirrors, then slow down.')).toBe('red');
    expect(colourOf(ahead,'The lights were red, then the lights turned green.')).toBeNull();
    expect(colourOf(ahead,'Mirrors, then slow down.')).toBeNull();
  });
  it('the signal a turn has on is the last one its answers before gave; ahead, none is looked for',()=>{
    const stages=[{id:'approach',accepted:[['mirror-interior','mirror-left','signal-left','slow-down']]},{id:'line',accepted:[['give-way']]}];
    expect(signalGiven({turn:'left',stages},'line')).toBe('left');
    expect(signalGiven({turn:'left',stages},'approach')).toBeNull();
    expect(signalGiven({stages},'line')).toBeNull();
  });
  it('over the line between two lanes going the same way, and not in the middle of either',()=>{
    // (Two lanes of 3 m to the right of the kerb at 3 m left of the middle, a car .9 m each way.)
    expect(astride(0,.9,3,2,3)).toBeCloseTo(.9);
    expect(astride(-1.5,.9,3,2,3)).toBe(0);
    expect(astride(1.5,.9,3,2,3)).toBe(0);
    expect(astride(0,.9,3,1,3)).toBe(0);
  });
});
