import {expect,it} from 'vitest';
import {closer,Traffic} from '../../src/actors/traffic';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import {ownWays} from '../../src/actors/ownWays';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {PassingVehicleActorDef} from '../../src/contracts';
import {gapBetween,loadScene} from './decisionDrive';

// Derby Alvaston 1, the mini-roundabout: the everyday car stood clear of the question's car at each point of its way looked at, and its tail went over that one's nose between two of them.
it('an everyday car knows where the tail of a question\'s own car swings out at a bend',async()=>{
  const r=ALL_ROUTES.find(q=>q.id==='derby-alvaston-1')!,{place}=await loadScene(r),own=new PassingVehicle({...ownWays(place,actorDefs(r)).find(a=>a.id==='mini-car')!,delaySeconds:0} as PassingVehicleActorDef);
  const stands={position:{x:-466.7,y:0,z:712},heading:10*Math.PI/180},box=(p:{position:{x:number;z:number};heading:number},halfWidth:number,halfLength:number)=>({x:p.position.x,z:p.position.z,heading:p.heading,halfWidth,halfLength});
  const nearest=(ps:ReadonlyArray<typeof stands>)=>Math.min(...ps.map(p=>gapBetween(box(p,.9,2.15),box(stands,.95,2.2))));
  let from=0,best=Infinity;for(let s=0;s<own.length;s+=.25){own.placeAt(s);const d=Math.hypot(own.pose.position.x+470.28,own.pose.position.z-704.98);if(d<best){best=d;from=s}}
  own.placeAt(from);const ahead=own.pathAhead(10),swung=[];
  for(let s=from;s<from+10;s+=.1){own.placeAt(s);swung.push(own.pose)}
  expect(nearest(swung),'it goes over that one').toBeLessThan(.05);
  expect(nearest(closer(ahead))).toBeLessThan(.1);
  // (Standing for the learner's car, it lets others cross in front of it: heldRoadUsers.test.ts.)
  own.placeAt(from);own.letsCross=true;expect(own.pathAhead(10)).toEqual([]);own.letsCross=false;expect(own.pathAhead(10)).toEqual(ahead);
  // (And that is what traffic keeps off.)
  const others=[{id:'mini-car',pose:own.pose,speed:0,halfLength:2.15,halfWidth:.9,ahead:()=>ahead}],learner={pose:{position:{x:-451.7,y:0,z:707.3},heading:0},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>learner,others:()=>others,seed:4,careful:true,oncoming:true,range:400}) as unknown as {fixedUpdate(dt:number):void;bodiesNear(car:unknown,learner:unknown,edging:boolean,reach:number):Array<{id:string;pose:typeof stands;way:boolean}>};
  traffic.fixedUpdate(1/60);
  expect(nearest(traffic.bodiesNear({kind:'car',pose:stands,halfWidth:.95,halfLength:2.2},learner,false,5).filter(b=>b.way).map(b=>b.pose))).toBeLessThan(.1);
},60_000);
it('a straight way is looked at no closer than it was',()=>{
  const way=[0,1.5,3].map(x=>({position:{x,y:0,z:0},heading:Math.PI/2}));
  expect(closer(way)).toEqual(way);
});
