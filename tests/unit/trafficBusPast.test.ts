import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Pose,Road} from '../../src/contracts';

type Leg={lengths:number[]};
type Inside={drivers:Array<{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]};learnerIdle:number};
const at=(x:number,z:number,heading:number):Pose=>({position:{x,y:0,z},heading:heading*Math.PI/180});
const box=(p:Pose,halfWidth:number,halfLength:number)=>({x:p.position.x,z:p.position.z,heading:p.heading,halfWidth,halfLength});

/** Chelmsford 2, Park Avenue: a bus out of a side road beside the learner's standing car, its nose by. As it moved over in front of it, its tail came to .04 m. */
for(const careful of [true,false])it(`a bus moves over past the learner's standing car only once its tail is by (${careful?'sets and mock tests':'free drive'})`,async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='chelmsford-2')!),learner={pose:at(45.8,-275.2,204),speed:0},stood=at(46.5,-269.1,197);
  const traffic=new Traffic(place,{count:1,buses:1,cycles:0,parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful,motorbikes:false,range:180}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='park-avenue-40429631')!;
  expect(d.car.kind).toBe('bus');
  let best=Infinity,set:object={};
  for(const dir of [1,-1] as const){
    // (All of the road: some drives of it turn off part-way.)
    const leg=Array.from({length:40},()=>inside.legOf(road,dir,undefined,'bus')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a);
    for(let s=.1;s<leg.lengths.at(-1)!-1;s+=.1){
      const now={leg,next:null,upcoming:undefined,s,lat:3,backing:undefined,yieldTo:undefined,waited:0};
      Object.assign(d,now);inside.place(d);
      const p=d.car.pose,off=Math.hypot(p.position.x-stood.position.x,p.position.z-stood.position.z);
      if(off<best&&Math.cos(p.heading-stood.heading)>.9){best=off;set=now}
    }
  }
  expect(best,'where it stood').toBeLessThan(.1);
  Object.assign(d,set);inside.place(d);d.car.visible=true;d.car.speed=0;
  // (The learner has waited for it, and waves it on.)
  inside.learnerIdle=8;traffic.waveOn(d.car.id);
  const from={...d.car.pose.position},gap=()=>gapBetween(box(d.car.pose,d.car.halfWidth,d.car.halfLength),box(learner.pose,.9,2.15)),first=gap();
  let least=first;for(let k=0;k<12*60;k++){traffic.fixedUpdate(1/60);least=Math.min(least,gap())}
  expect(first,'its tail beside the learner').toBeLessThan(.3);
  expect(least).toBeGreaterThan(first-.02);
  // (And it gets away, held up by nothing.)
  expect(Math.hypot(d.car.pose.position.x-from.x,d.car.pose.position.z-from.z)).toBeGreaterThan(50);
},60_000);
