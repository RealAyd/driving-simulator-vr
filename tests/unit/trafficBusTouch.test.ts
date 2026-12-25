import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {boxesOverlap,overlapDepth} from '../../src/world/obstacles';

it('the depth of two boxes in one another is the least way that parts them',()=>{
  const box=(cx:number,cz:number,heading=0)=>({id:'',cx,cz,heading,halfW:1,halfD:2});
  expect(overlapDepth(box(0,0),box(1.9,0))).toBeCloseTo(.1);
  expect(overlapDepth(box(0,0),box(0,3.7))).toBeCloseTo(.3);
  expect(overlapDepth(box(0,0),box(2.9,0,Math.PI/2))).toBeCloseTo(.1);
  expect(overlapDepth(box(0,0),box(2.5,0))).toBeLessThan(0);
});

/**
 * Larne, where narrow streets meet: a bus is let graze another vehicle as its back swings by. Once the two touched, nothing stopped them,
 * and they went through one another for seconds.
 */
it('a bus let graze another vehicle goes no deeper into it, nor that one into the bus',async()=>{
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id==='larne-1')!);
  const inside=(x:number,z:number,heading:number,seed:number)=>{
    const learner={pose:{position:{x,y:0,z},heading},speed:0};
    const traffic=new Traffic(place,{count:30,buses:2,cycles:2,busStops:[],parked:kerb,learner:()=>learner,seed,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:250});
    const box=(c:TrafficCar)=>({id:c.id,cx:c.pose.position.x,cz:c.pose.position.z,heading:c.pose.heading,halfW:c.halfWidth-.03,halfD:c.halfLength-.03});
    let steps=0;
    for(let k=0;k<72*60;k++){
      traffic.fixedUpdate(1/60);
      const seen=traffic.cars.filter(c=>c.visible);
      for(const bus of seen)if(bus.kind==='bus')for(const c of seen)if(c!==bus&&boxesOverlap(box(bus),box(c)))steps++;
    }
    return steps/60;
  };
  expect(inside(364,-16,-.8,5),'Meetinghouse Street').toBe(0);
  expect(inside(494,69,.75,2),'Pound Street').toBe(0);
},120_000);
