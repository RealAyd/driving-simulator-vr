import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {sampleRoad} from '../../src/world/roadGeometry';
import type {Road} from '../../src/contracts';

type Leg={lane:number;lengths:number[]};
type Inside={drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};

/**
 * Livingston 1: four cars across each other's way at a crossroads, each a little short of the next one's side, stood there for good, the learner behind
 * them. Waved on, none had room to go; none touched another, so none was counted as held, and nobody backed. One makes room now.
 */
it('cars in a ring across a crossroads get out of it: one with room behind it backs',async()=>{
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id==='livingston-1')!);
  const at=[[-455.6,891.1,62],[-453.7,894.3,333],[-449.6,887.9,62],[-444.5,885.2,153],[-443.4,888.6,242]] as const;
  const traffic=new Traffic(place,{count:at.length,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>({pose:{position:{x:-436,y:0,z:930},heading:0},speed:0}),seed:3,careful:true,motorbikes:false}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  for(const [i,[x,z,deg]] of at.entries()){
    const d=inside.drivers[i]!;let best:{leg:Leg;s:number;off:number;lane:number}|undefined;
    for(const road of inside.location.roads)for(const dir of (road.oneway?[1]:[1,-1]) as Array<1|-1>){
      if(sampleRoad(road,x,z).distance>9)continue;
      const leg=inside.legOf(road,dir,undefined,'car');
      // (Any of its lanes.)
      for(const lane of [leg.lane,leg.lane-3.5,leg.lane+3.5])for(let s=0;s<leg.lengths.at(-1)!;s+=.5){
        Object.assign(d,{leg,next:null,upcoming:undefined,s,lat:lane,backing:undefined,yieldTo:undefined,waited:0});inside.place(d);
        const {position:p,heading}=d.car.pose,off=Math.hypot(p.x-x,p.z-z);
        if(Math.cos(heading-deg*Math.PI/180)>.95&&off<(best?.off??1.5))best={leg,s,off,lane};
      }
    }
    expect(best,`a way for car ${i}`).toBeDefined();
    best!.leg.lane=best!.lane;Object.assign(d,{leg:best!.leg,s:best!.s,lat:best!.lane});inside.place(d);d.car.visible=true;d.car.speed=0;
  }
  let out=NaN;
  for(let t=0;t<60&&Number.isNaN(out);t+=1/60){
    traffic.fixedUpdate(1/60);
    if(inside.drivers.every(d=>!d.car.visible||Math.hypot(d.car.pose.position.x+448,d.car.pose.position.z-889)>14))out=t;
  }
  expect(out,'seconds until they are all out of it').toBeLessThan(45);
},120_000);
