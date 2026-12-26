import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';

/** What the words of a scenario name, against what is there (tools/centres/word_things.mjs; every route: `node tools/centres/word_things.mjs all`). */
const {notThere,textsOf}=await import(/* @vite-ignore */ '../../tools/centres/word_things.mjs' as string) as {
  notThere:(text:string,here:Record<string,unknown>)=>Array<{kind:string;why:string}>;textsOf:(c:unknown)=>Array<{what:string;text:string}>};
const bare={lines:[],lights:[],crossings:[],rounds:[],lanes:1,joins:null,dual:false,oneway:false,crossroads:false,farLights:false,farRounds:false,named:()=>true};
const kinds=(text:string,here:Record<string,unknown>={})=>notThere(text,{...bare,...here}).map(f=>f.kind);

describe('words that name what is not there',()=>{
  it('a line: none, the other sort, or one that is painted',()=>{
    expect(kinds('Still at the give way line.')).toEqual(['line']);
    expect(kinds('Still at the give way line.',{lines:[{kind:'stop'}]})).toEqual(['line']);
    expect(kinds('Still at the give way line.',{lines:[{kind:'give-way'}]})).toEqual([]);
    expect(kinds('Wait at the line: the lights were red.',{lines:[{kind:'crossing',painted:false}]})).toEqual(['line']);
    expect(kinds('Wait at the line: the lights were red.',{lines:[{kind:'lights'}]})).toEqual([]);
  });
  it('lights and a crossing; a red car is not a red light, nor are hazard lights',()=>{
    expect(kinds('The lights were red.')).toEqual(['lights']);
    expect(kinds('Hazard lights are for a hazard. The red car was close.')).toEqual([]);
    expect(kinds('Check the crossing both ways.')).toEqual(['crossing']);
    expect(kinds('On to the zebra crossing.',{crossings:[{kind:'signal'}]})).toEqual(['zebra']);
  });
  it('a roundabout or a mini-roundabout, and one further off that traffic comes from',()=>{
    expect(kinds('At the mini-roundabout, turn left.',{rounds:[{mini:false}]})).toEqual(['round']);
    expect(kinds('At the roundabout, turn left.',{rounds:[{mini:true}]})).toEqual(['round']);
    expect(kinds('The car coming from the Hill Road roundabout was close.',{farRounds:true})).toEqual([]);
  });
  it('lanes, a dual carriageway, a crossroads and a road by name',()=>{
    expect(kinds('In the right-hand lane.')).toEqual(['lane']);
    expect(kinds('In the right-hand lane.',{lanes:2})).toEqual([]);
    expect(kinds('It is a dual carriageway.')).toEqual(['dual']);
    expect(kinds('At the crossroads, turn right.')).toEqual(['crossroads']);
    expect(kinds('Look into Mill Lane before you turn.',{named:(n:string)=>n==='Hill Lane'})).toEqual(['road']);
    expect(kinds('Look into Mill Lane before you turn.',{named:(n:string)=>n==='Mill Lane'})).toEqual([]);
    expect(kinds('Select Park and cancel the signal.',{named:()=>false})).toEqual([]);
  });
  it('a road user said to come along a road that is not their way',()=>{
    const wayOn=(who:string,name:string)=>who==='black car'?name==='Randolph Terrace':name==='Mill Lane';
    expect(kinds('Give way: the black car coming along Main Street from the right was close.',{wayOn})).toEqual(['along']);
    expect(kinds('Give way: the black car coming along Randolph Terrace from the right was close.',{wayOn})).toEqual([]);
    expect(kinds('So the drivers on Main Street know where you are going.',{wayOn})).toEqual(['along']);
    expect(kinds('So the drivers on Mill Lane know where you are going.',{wayOn})).toEqual([]);
  });
  it('reads what is heard, asked, answered and said of each wrong answer',()=>{
    const c={title:'T',where:'W',instruction:'I',place:{a:{state:'S'}},stages:[{id:'a',explain:'E',labels:{go:'Continue'},rules:[{fault:{title:'F',message:'M'}}]}]};
    expect(textsOf(c).map(t=>t.text)).toEqual(['T','W','I','S','E','Continue','F','M']);
  });
});

describe('one name for the road the learner is on',()=>{
  // (A street often has another name beyond the junction: the car coming the other way is not said to be on a road the question never names.)
  const COMING=/\bcoming (?:along|up|down|on) (?:the )?((?:[A-Z][\w'’.]*(?: (?:of|the|y|nan) (?=[A-Z])| (?=[A-Z]))?)+) towards you|\bcoming towards you from ((?:[A-Z][\w'’]*(?: (?=[A-Z]))?)+)/g;
  it('traffic coming towards the learner is on a road the question names',()=>{
    const wrong=ALL_ROUTES.flatMap(r=>r.challenges.flatMap(c=>{
      const texts=textsOf(c),asked=texts.filter(t=>['title','where','heard','still','state'].includes(t.what)).map(t=>t.text).join(' ');
      return texts.flatMap(t=>[...t.text.matchAll(COMING)].map(m=>m[1]??m[2]!).filter(name=>!asked.includes(name)).map(name=>`${r.id}/${c.id}: ${name}`));
    }));
    expect(wrong).toEqual([]);
  });
});
