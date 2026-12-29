import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

type Leg={road:Road;lengths:number[];lane:number};
type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number};
type Inside={drivers:Driver[];legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;at(l:Leg,s:number):{x:number;z:number;dir:{x:number;z:number}};location:{roads:Road[]}};

/**
 * West Wickham 3, Glebe Way: a bus turning left went over the place of a car at the red lights of the road it turned into. It waited 20 s, set off
 * all the same, and the two stood nose to nose, 50 s, the learner behind them. There is room to go round clear of it.
 */
it('a bus turns in clear of a car at the red lights of that road, without waiting for it to go',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='west-wickham-london-3')!),learner={pose:{position:{x:-700,y:0,z:-120},heading:0},speed:0};
  const main=place.roads.find(r=>r.id==='glebe-way-23706557')!,side=place.roads.find(r=>r.id==='wickham-court-road-3962556')!;
  // (Its line, 10 m up the road, and the car as it stood there.)
  const heading=356*Math.PI/180,stop={id:'side',group:'set',road:side,along:10,dir:-1,line:true,x:-955.6,z:-271.2,heading,lane:{x:-957.3,z:-271},reach:2.5,state:'red',stage:1};
  const stood={position:{x:-957.3,y:0,z:-268.6},heading};
  const traffic=new Traffic(place,{count:2,buses:1,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,signals:()=>[stop] as never,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const bus=inside.drivers.find(d=>d.car.kind==='bus')!,car=inside.drivers.find(d=>d!==bus)!;
  const leg=inside.legOf(main,-1,undefined,'bus'),into=inside.legOf(side,1,undefined,'bus'),out=inside.legOf(side,-1,undefined,'car');
  Object.assign(bus,{leg,next:null,upcoming:into,bend:undefined,s:leg.lengths.at(-1)!-35,lat:leg.lane,waited:0});inside.place(bus);bus.car.visible=true;bus.car.speed=5;
  const end=out.lengths.at(-1)!,s=Array.from({length:120},(_,i)=>end-i*.25).reduce((a,b)=>{const far=(q:number)=>{const p=inside.at(out,q);return Math.abs(p.z-stood.position.z)};return far(b)<far(a)?b:a});
  let least=Infinity,round=-1;
  for(let k=0;k<18*60&&round<0;k++){
    Object.assign(car,{leg:out,next:null,upcoming:undefined,s,lat:out.lane,why:'lights'});car.car.visible=true;car.car.speed=0;car.car.pose=stood;
    traffic.fixedUpdate(1/60);
    const p=bus.car.pose;
    least=Math.min(least,gapBetween({x:p.position.x,z:p.position.z,heading:p.heading,halfWidth:bus.car.halfWidth,halfLength:bus.car.halfLength},{x:stood.position.x,z:stood.position.z,heading,halfWidth:.9,halfLength:2.15}));
    if(p.position.z>-255)round=k/60;
  }
  expect(round,'round it, in seconds').toBeGreaterThan(0);
  expect(least).toBeGreaterThan(.25);
},60_000);
