import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking} from '../../src/decision/plan';
import type {Road} from '../../src/contracts';

/**
 * South Yardley 1: a car out past a cyclist pulled in just ahead of the learner's car and stopped .3 m from its corner. Near the learner,
 * it stood; and the learner stood for it: 44 s.
 */
it('a car stood just past the learner standing beside it drives on, no nearer than a hand and a half',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='birmingham-south-yardley-1')!,{place,kerb}=await loadScene(route),learner={pose:{position:{x:169.048,y:0,z:-479.032},heading:.6312},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[]};place(d:unknown):void;location:{roads:Road[]}};
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,near=(p:{x:number;z:number})=>Math.hypot(p.x-173.218,p.z+481.165);
  let best=Infinity,set:Record<string,unknown>|null=null;
  const road=inside.location.roads.find(r=>r.id==='gilbertstone-avenue-11103845')!;
  for(const dir of [1,-1] as const){
    // (All of the road: some drives of it turn off part-way.)
    const leg=Array.from({length:40},()=>inside.legOf(road,dir,undefined,'car')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a);
    for(let s=3;s<leg.lengths.at(-1)!-30;s+=.1){
      const at={leg,next:null,upcoming:undefined,s,lat:-.982,backing:undefined,yieldTo:undefined,waited:0};
      Object.assign(d,at);inside.place(d);
      const off=near(d.car.pose.position);
      if(off<best&&Math.cos(d.car.pose.heading-.6083)>.99){best=off;set=at}
    }
  }
  expect(best,'where it stood').toBeLessThan(.12);
  Object.assign(d,set);inside.place(d);d.car.visible=true;d.car.speed=0;
  const box=(p:{position:{x:number;z:number};heading:number},halfWidth:number,halfLength:number)=>({x:p.position.x,z:p.position.z,heading:p.heading,halfWidth,halfLength});
  const from={...d.car.pose.position};let least=Infinity;
  for(let k=0;k<8*60;k++){traffic.fixedUpdate(1/60);least=Math.min(least,gapBetween(box(d.car.pose,d.car.halfWidth,d.car.halfLength),box(learner.pose,.9,2.15)))}
  expect(Math.hypot(d.car.pose.position.x-from.x,d.car.pose.position.z-from.z)).toBeGreaterThan(5);
  expect(least).toBeGreaterThan(.25);
},60_000);
