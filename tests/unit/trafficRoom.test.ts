import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {decisionPath,routeParking} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

type Leg={lane:number;lengths:number[]};
type Inside={drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};

/**
 * Cumnock 1, Barrhill Road: the learner's car stands on its way, 0.3 m over towards the middle. A car coming the other way kept to
 * its lane and went by a third of a metre off, with road to spare on its other side: it moves over in good time, and does not wait.
 */
it('a car coming the other way moves over for the learner where the road has the room, without stopping',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='cumnock-1')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const near=path.reduce((best,p,i)=>Math.hypot(p.x+99.5,p.z+391.3)<Math.hypot(path[best]!.x+99.5,path[best]!.z+391.3)?i:best,0),a=path[near]!,b=path[near+1]!;
  const heading=Math.atan2(b.x-a.x,-(b.z-a.z)),me={x:a.x+Math.cos(heading)*.3,z:a.z+Math.sin(heading)*.3};
  const learner={pose:{position:{x:me.x,y:0,z:me.z},heading},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[...kerb,...routeParking(route)],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>({path,s:0}),oncoming:true,careful:true,motorbikes:false,range:180}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  // The one car, some 39 m ahead of the learner's, coming towards it.
  const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='barrhill-road-119901770')!,ahead=()=>{const p=d.car.pose.position;return (p.x-me.x)*Math.sin(heading)-(p.z-me.z)*Math.cos(heading)};
  const put=(leg:Leg,s:number)=>{Object.assign(d,{leg,next:null,s,lat:leg.lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d)};
  let from:[Leg,number]|undefined;
  for(const dir of [1,-1] as const){
    const leg=inside.legOf(road,dir,undefined,'car');
    for(let s=0;s<leg.lengths.at(-1)!;s++){put(leg,s);if(Math.abs(ahead()-39)<=1&&Math.cos(d.car.pose.heading-heading)<-.95)from=[leg,s]}
  }
  expect(from).toBeDefined();
  put(...from!);d.car.visible=true;d.car.speed=8;
  let gap=Infinity,slowest=Infinity,by=false;
  for(let k=0;k<15*60&&!by;k++){
    traffic.fixedUpdate(1/60);
    const {pose,halfWidth,halfLength,speed}=d.car;
    gap=Math.min(gap,gapBetween({...me,heading,halfWidth:.9,halfLength:2.15},{x:pose.position.x,z:pose.position.z,heading:pose.heading,halfWidth,halfLength}));
    slowest=Math.min(slowest,speed);by=ahead()<-6;
  }
  expect(by).toBe(true);
  expect(gap).toBeGreaterThan(.5);
  expect(slowest).toBeGreaterThan(1);
},120_000);
