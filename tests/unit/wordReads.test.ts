import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {withStops} from '../../src/decision/stopLines';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

const script='../../tools/centres/word_reads.mjs';
type At={x:number;z:number;heading:number;speed:number};
type Ask={s:object;q:object;who:Map<string,object>;on:string[];foot:object|null;roadNames:Set<string>};

/** The car at (0, 0) facing north, and the words read against who is there. */
describe('words read against what is there (tools/centres/word_reads.mjs)',()=>{
  const read=async(words:string,actor:At,over:{safe?:string;foot?:object;kind?:string;state?:string;lights?:object[];on?:string[];rounds?:object[]}={})=>{
    const {misfits}=await import(/* @vite-ignore */ script) as {misfits:(a:Ask)=>{kind:string}[]};
    return misfits({s:{state:over.state??'',explain:words,messages:[],safe:over.safe??'wait',when:{actor:'a',at:actor}},
      q:{car:{x:0,z:0,heading:0,speed:0},actors:{a:actor},lights:over.lights??[],parked:[],rounds:over.rounds??[]},
      who:new Map([['a',{id:'a',name:over.kind??'red car',kind:over.kind}]]),on:over.on??[],foot:over.foot??null,roadNames:new Set()}).map(m=>m.kind);
  };
  const right={x:30,z:-10,heading:-Math.PI/2,speed:9};
  it('knows the side, the colour and whether it is still to come',async()=>{
    expect(await read('Give way: the red car coming from the right was close.',right)).toEqual([]);
    expect(await read('Give way: the red car coming from the left was close.',right)).toEqual(['side']);
    expect(await read('Give way: the blue car coming from the right was close.',right)).toEqual(['colour']);
    expect(await read('Give way: the red car coming from the right was close.',{...right,heading:Math.PI/2})).toEqual(['coming']);
    expect(await read('Look right again, then go: the red car had gone by.',right,{safe:'go'})).toEqual(['gone']);
  });
  it('knows where someone on foot is, what the lights show, the kind of roundabout and the road',async()=>{
    const walker={x:-2,z:-15,heading:Math.PI/2,speed:1.3},foot=(off:number)=>({kind:'pedestrian',foot:{off,way:3,meets:12}});
    expect(await read('Wait: the pedestrian was on the crossing in front of you.',walker,foot(-1))).toEqual([]);
    expect(await read('Wait: the pedestrian was on the crossing in front of you.',walker,foot(2))).toEqual(['foot']);
    // (A junction's stop line between the car and the crossing: two are ahead, and the words name the nearer.)
    expect(await read('Wait: the pedestrian was on the crossing in front of you.',walker,{kind:'pedestrian',foot:{off:-1,way:3,meets:35,line:8}})).toEqual(['line']);
    const lights=[{x:0,z:-20,heading:0,state:'red'}];
    expect(await read('',right,{state:'On High Street. The lights are red.',lights,on:['high street']})).toEqual([]);
    expect(await read('',right,{state:'On High Street. The lights are green.',lights,on:['mill lane']})).toEqual(['lights','on']);
    expect(await read('',right,{state:'At the give way line of the roundabout.',rounds:[{x:0,z:-15,r:6,mini:true}]})).toEqual(['round']);
  });
});

it('knows which side a side road is on, and whether it is still to come',async()=>{
  type Seen={ahead:number;right:number;far:number};
  const {besideMisfits}=await import(/* @vite-ignore */ script) as {besideMisfits:(state:string,explain:string,near:(n:string)=>Seen[],pulls:(n:string)=>number|null)=>object[]};
  const right=[10,20,30,40].map(r=>({ahead:50,right:r,far:Math.hypot(50,r)}));
  const wrong=(state:string,explain='',by:number|null=null)=>besideMisfits(state,explain,()=>right,()=>by).length;
  expect(wrong('On Melbourne Avenue, Pines Road ahead on the right.')).toBe(0);
  expect(wrong('On Melbourne Avenue, Pines Road ahead on the left.')).toBe(1);
  expect(wrong('On Hawes Lane, past The Mead.')).toBe(1);
  expect(wrong('','Choose a place on the straight, past Talmead Road; mirrors, then signal left.',40)).toBe(0);
  expect(wrong('','Choose a place on the straight, past Talmead Road; mirrors, then signal left.',-40)).toBe(1);
});

const stood=async(id:string,scenario:string)=>{
  const route=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(route);
  return {place,c:withStops(place,route,decisionPath(place,route,keepClear)).challenges.find(c=>c.id===scenario)!};
};

it('stops at the line at the end of Heathfield Way, not at the one it has turned away from (Northampton 2)',async()=>{
  const {c}=await stood('northampton-2','leave-test-centre'),at=c.place.line!.pause.at;
  // (Gladstone Road runs through (103, -448); the line before is 20 m back.)
  expect(Math.hypot(at.x-103,at.z+448)).toBeLessThan(8);
},120000);

it('holds the lights the words are about, where their point is the middle of a wide junction (Northwich 1)',async()=>{
  const {place,c}=await stood('northwich-1','winnington-lane-lights'),lights=new TrafficSignals(place);
  const nearest=Math.min(...lights.stops.map(s=>Math.hypot(s.lane.x-c.lights!.x,s.lane.z-c.lights!.z)));
  expect(nearest).toBeLessThan(5);
},120000);

it('puts the car on the road it is on (Grantham Somerby 4: Sandon Road, not Harrowby Road)',()=>{
  const c=ALL_ROUTES.find(r=>r.id==='grantham-somerby-4')!.challenges.find(c=>c.id==='sandon-lights')!;
  expect(c.place.approach!.state).not.toContain('On Harrowby Road');
});
