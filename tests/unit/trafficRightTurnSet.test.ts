import {expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import type {Road} from '../../src/contracts';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {Way,speedAt} from '../../src/decision/stopLines';
import {overlapDepth} from '../../src/world/obstacles';
import {loadScene} from './decisionDrive';

/**
 * Durham 2, along its own way: one that stands to turn right across it, the learner's car coming on from slow and gaining speed, as after a stop. By the
 * learner's speed of the moment it was more than four seconds away, and the car or cyclist set off, and was met.
 */
it('in a set too, one that stands to turn right waits for a learner who comes on gaining speed (Durham 2)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='durham-2')!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,way=new Way(path),touched:string[]=[];
  type Leg={points:Array<{x:number;z:number}>;lengths:number[];lane?:number;rightTurn?:unknown;exit?:{road:Road}};
  type Inner={drivers:Array<Record<string,unknown>&{car:TrafficCar}>;location:{roads:Road[]};place(d:unknown):void;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg};
  const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0};let own:{path:typeof path;s:number}|null=null;
  const on=()=>new Traffic(place,{count:8,buses:1,cycles:1,parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>own,oncoming:true,careful:true,motorbikes:false,range:400});
  // (The first right turn off a road the learner comes along the other way, straight on past it.)
  const probe=on() as unknown as Inner,spot=(()=>{
    for(const road of probe.location.roads)for(const dir of road.oneway?[1] as const:[1,-1] as const)for(let i=0;i<6;i++){
      const leg=probe.legOf(road,dir,undefined,'car');if(!leg.exit||!leg.rightTurn||leg.lengths.at(-1)!<40)continue;
      const e=leg.points.at(-1)!,b=leg.points.at(-2)!,l=Math.hypot(e.x-b.x,e.z-b.z),same=(p:{x:number;z:number},q:{x:number;z:number})=>p.x*q.x+p.z*q.z;
      for(let s=90;s<way.length-60;s+=2){const p=way.at(s),q=way.dir(s);if(Math.hypot(p.x-e.x,p.z-e.z)<3.5&&same(q,{x:(e.x-b.x)/l,z:(e.z-b.z)/l})<-.93&&same(way.dir(s-60),q)>.9&&same(way.dir(s+25),q)>.95)return {road:road.id,dir,into:leg.exit.road.id,s}}
    }
    return null;
  })()!;
  for(const [kind,from,speed] of [['car',46,3],['car',52,3],['car',61,6],['cycle',43,3],['cycle',58,6]] as const){
    own=null;learner.pose={position:{x:way.at(0).x,y:0,z:way.at(0).z},heading:0};
    const traffic=on(),inner=traffic as unknown as Inner;traffic.fixedUpdate(1/60);
    const d=inner.drivers.find(q=>q.car.kind===kind)!;inner.drivers.splice(0,Infinity,d);traffic.cars.splice(0,Infinity,d.car);
    const road=inner.location.roads.find(r=>r.id===spot.road)!;let leg=inner.legOf(road,spot.dir,undefined,kind);
    for(let i=0;i<600&&leg.exit?.road.id!==spot.into;i++)leg=inner.legOf(road,spot.dir,undefined,kind);
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg.lengths.at(-1)!-5.6-(d.car.halfLength-.9),lat:kind==='cycle'?2.1:leg.lane??1.5,backing:undefined,yieldTo:undefined,waited:0,faceOff:0,atLine:undefined,waved:undefined,why:undefined});
    inner.place(d);d.car.visible=true;d.car.speed=0;
    let s=spot.s-from,v=speed as number,deep=-Infinity;
    for(;s<spot.s+20;){
      v=Math.min(speedAt(way,s),v+1.5/60);s+=v/60;const p=way.at(s),q=way.dir(s);
      learner.speed=v;learner.pose={position:{x:p.x,y:0,z:p.z},heading:Math.atan2(q.x,-q.z)};own={path,s};traffic.fixedUpdate(1/60);
      const {position:c,heading}=d.car.pose;deep=Math.max(deep,overlapDepth({id:'it',cx:c.x,cz:c.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'learner',cx:p.x,cz:p.z,heading:learner.pose.heading,halfW:.9,halfD:2.15}));
    }
    if(deep>0)touched.push(`${kind}, ${speed} m/s from ${from} m`);
  }
  expect(touched).toEqual([]);
},120_000);
