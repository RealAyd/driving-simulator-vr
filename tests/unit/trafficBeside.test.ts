import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking} from '../../src/decision/plan';
import type {Road} from '../../src/contracts';

/**
 * Hastings Ore 1 and Preston 1: a car tucked in for the learner backed again with the learner's car standing beside it, came out
 * from beside a parked car as it did, and stood .3 m from its side.
 */
it('a car making room for the learner does not back again, nor move over, once the learner\'s car is beside it; face to face it does back',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='worksop-2')!,{place,kerb}=await loadScene(route),learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number;lat:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[]};place(d:unknown):void;location:{roads:Road[]}};
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='lady-walk-59187507')!;
  const leg=Array.from({length:40},()=>inside.legOf(road,1,undefined,'car')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a),s=leg.lengths.at(-1)!/2;
  /** How far it moves in 2 s, the learner's car, facing it, this far ahead of it and to its right. */
  const moves=(ahead:number,right:number)=>{
    Object.assign(d,{leg,next:null,upcoming:undefined,came:undefined,s,lat:1,waited:0,yieldTo:undefined,backing:{for:'learner',moved:0}});
    d.car.visible=true;d.car.speed=0;inside.place(d);
    const {position:p,heading:h}=d.car.pose;
    learner.pose={position:{x:p.x+Math.sin(h)*ahead+Math.cos(h)*right,y:0,z:p.z-Math.cos(h)*ahead+Math.sin(h)*right},heading:h+Math.PI};
    let least=Infinity;
    for(let k=0;k<120;k++){traffic.fixedUpdate(1/60);least=Math.min(least,d.lat)}
    return {back:s-d.s,least};
  };
  const beside=moves(3,2.2);
  expect(beside.back).toBeLessThan(.1);
  expect(beside.least).toBeGreaterThan(.95);
  expect(moves(6,.5).back).toBeGreaterThan(1);
},60_000);
