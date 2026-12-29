import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking} from '../../src/decision/plan';
import {boxesOverlap} from '../../src/world/obstacles';
import type {Road} from '../../src/contracts';

/**
 * Worksop 2, Lady Walk: a car creeping past the learner's standing car was held only from the first 28 cm: once nearer than
 * that, it moved over, standing, half a metre into the learner's side.
 */
it('a car creeping past the learner standing close beside it never moves over into it',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='worksop-2')!,{place,kerb}=await loadScene(route);
  const learner={pose:{position:{x:321.7,y:0,z:-721},heading:194*Math.PI/180},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number;lat:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[];points:Array<{x:number;z:number}>};place(d:unknown):void;location:{roads:Road[]}};
  traffic.fixedUpdate(1/60);
  // The one car, set where it was: on Lady Walk, 0.2 m from the learner's side, facing the other way.
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='lady-walk-59187507')!;
  // (All of the road: some drives of it turn off part-way.)
  const legs=([1,-1] as const).map(dir=>Array.from({length:40},()=>inside.legOf(road,dir,undefined,'car')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a));
  let set=false;
  for(const leg of legs)for(let s=5;!set&&s<leg.lengths.at(-1)!-5;s+=.1){
    Object.assign(d,{leg,next:null,s,lat:.46,backing:undefined,yieldTo:undefined,waited:0});
    inside.place(d);
    const p=d.car.pose;
    set=Math.hypot(p.position.x-319.4,p.position.z+719.8)<.12&&Math.cos(p.heading-14*Math.PI/180)>.9;
  }
  d.car.visible=true;d.car.speed=.3;
  expect(set).toBe(true);
  const box=(id:string,q:{position:{x:number;z:number};heading:number},halfW:number,halfD:number)=>({id,cx:q.position.x,cz:q.position.z,heading:q.heading,halfW,halfD});
  let touched=0;
  for(let k=0;k<25*60;k++){
    if(k%240===200)traffic.waveOn(d.car.id);
    traffic.fixedUpdate(1/60);
    if(d.car.visible&&boxesOverlap(box('car',d.car.pose,d.car.halfWidth,d.car.halfLength),box('learner',learner.pose,.9,2.15)))touched++;
  }
  expect(touched).toBe(0);
},60_000);

/**
 * Nottingham Colwick 3, Victoria Road: a car behind another was edging by the learner in every other step, and what room it kept went to and fro
 * with it: held at neither, it came to .246 m from the learner's standing car.
 */
it('a car edging by the learner in every other step is held as far off as one that edges by all the time',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='worksop-2')!,{place,kerb}=await loadScene(route);
  const learner={pose:{position:{x:321.7,y:0,z:-721},heading:194*Math.PI/180},speed:0};
  const nearest=(edging:(k:number)=>boolean)=>{
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number;lat:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[]};place(d:unknown):void;keepOff(d:unknown,lat0:number,learner:unknown,dt:number,edging:boolean):boolean;location:{roads:Road[]}};
    traffic.fixedUpdate(1/60);
    const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='lady-walk-59187507')!;
    const legs=([1,-1] as const).map(dir=>Array.from({length:40},()=>inside.legOf(road,dir,undefined,'car')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a));
    const body=(pad:number)=>boxesOverlap({id:'car',cx:d.car.pose.position.x,cz:d.car.pose.position.z,heading:d.car.pose.heading,halfW:d.car.halfWidth+pad,halfD:d.car.halfLength+pad},{id:'learner',cx:learner.pose.position.x,cz:learner.pose.position.z,heading:learner.pose.heading,halfW:.9,halfD:2.15});
    const room=()=>{let pad=0;while(pad<1&&!body(pad))pad+=.005;return pad};
    let set=false;
    for(const leg of legs)for(let s=5;!set&&s<leg.lengths.at(-1)!-5;s+=.1){
      Object.assign(d,{leg,next:null,s,lat:.46,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);
      const p=d.car.pose;set=Math.hypot(p.position.x-319.4,p.position.z+719.8)<.12&&Math.cos(p.heading-14*Math.PI/180)>.9;
    }
    expect(set).toBe(true);
    // Moved off to 40 cm from the learner's side, then over towards it a centimetre a step.
    const near=room();d.lat+=.05;inside.place(d);const away=room()>near?1:-1;
    while(room()<.4){d.lat+=away*.02;inside.place(d)}
    d.car.speed=0;
    let least=Infinity;
    for(let k=0;k<60;k++){const lat0=d.lat;d.lat-=away*.01;inside.keepOff(d,lat0,learner,1/60,edging(k));inside.place(d);least=Math.min(least,room())}
    return least;
  };
  const always=nearest(()=>true);
  expect(always).toBeGreaterThan(.26);
  for(const odd of [0,1])expect(nearest(k=>k%2===odd)).toBeGreaterThan(always-.011);
},60_000);
