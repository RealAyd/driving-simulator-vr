import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

/**
 * Durham 3, the way on to the Browney Lane roundabout: a bus in the left lane went on to it just ahead of the learner's car in the right
 * one, and stopped for it. The learner's car, whose way goes where the bus stood, waited for the bus: 41 s.
 */
it('a bus going on to a roundabout just ahead of the learner standing beside it goes on round, clear of it',async()=>{
  type Leg={lengths:number[];road:Road|null};
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id==='durham-3')!),stood={position:{x:350.9,y:0,z:2166.3},heading:173*Math.PI/180};
  // (Beside the way, out of the bus's, until that is where it stopped.)
  const learner={pose:{position:{x:440,y:0,z:2130},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:1,cycles:0,parked:kerb,learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void;location:{roads:Road[]}};
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!,leg=inside.legOf(inside.location.roads.find(r=>r.id==='a167-362145722')!,1,undefined,'bus'),off=()=>Math.hypot(d.car.pose.position.x-355.6,d.car.pose.position.z-2170.3);
  expect(d.car.kind).toBe('bus');
  // (In the left lane for the first way out; at the line that is taken, and it goes on to the next.)
  let to='a167-217571157';
  Object.assign(inside,{choose:(l:Leg,kind:string)=>inside.waysOn(l,kind).map(o=>o.make()).find(w=>w.road?.id===to)});
  Object.assign(d,{leg,next:null,upcoming:undefined,s:5,lat:1.8,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);d.car.visible=true;d.car.speed=2;
  let best=Infinity;
  for(let k=0;k<20*60&&off()<=best+.01;k++){
    best=Math.min(best,off());
    if(d.leg===leg&&d.s>17&&to==='a167-217571157'){to='browney-lane-26343832';Object.assign(d,{next:null,upcoming:undefined})}
    traffic.fixedUpdate(1/60);
  }
  expect(best,'where it stood').toBeLessThan(.5);expect(d.leg.road).toBeNull();
  learner.pose=stood;d.car.speed=0;
  const from={...d.car.pose.position},gap=()=>gapBetween({x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength},{x:stood.position.x,z:stood.position.z,heading:stood.heading,halfWidth:.9,halfLength:2.15});
  let least=Infinity;
  for(let k=0;k<8*60;k++){traffic.fixedUpdate(1/60);least=Math.min(least,gap())}
  expect(Math.hypot(d.car.pose.position.x-from.x,d.car.pose.position.z-from.z)).toBeGreaterThan(8);
  expect(least).toBeGreaterThan(.26);
},60_000);
