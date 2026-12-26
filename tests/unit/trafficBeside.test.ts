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
it('a car backing for the learner does not come out from beside a parked car with the learner\'s car beside it; it does go straight back',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='worksop-2')!,{place}=await loadScene(route);
  /** How far back it goes in 3 s, and how far out it comes: the learner's car beside its nose, facing it, with or without one parked behind it. */
  const backs=(behind:boolean)=>{
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0},parked:Array<{x:number;z:number;heading:number;halfWidth:number;halfLength:number}>=[];
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked,learner:()=>learner,seed:4,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];s:number;lat:number}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):{lengths:number[];lane:number};place(d:unknown):void;location:{roads:Road[]}};
    const d=inside.drivers[0]!,road=inside.location.roads.find(r=>r.id==='lady-walk-59187507')!;
    const leg=Array.from({length:40},()=>inside.legOf(road,1,undefined,'car')).reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a),s=leg.lengths.at(-1)!/2,lat=1;
    Object.assign(d,{leg,next:null,upcoming:undefined,came:undefined,s,lat,waited:0,yieldTo:undefined,backing:{for:'learner',moved:0}});
    d.car.visible=true;d.car.speed=0;inside.place(d);
    const {position:p,heading:h}=d.car.pose,at=(ahead:number,right:number)=>({x:p.x+Math.sin(h)*ahead+Math.cos(h)*right,z:p.z-Math.cos(h)*ahead+Math.sin(h)*right});
    learner.pose={position:{...at(3,2.2),y:0},heading:h+Math.PI};
    if(behind)parked.push({...at(-7,-.6),heading:h,halfWidth:.9,halfLength:2.2});
    let out=0;
    for(let k=0;k<180;k++){traffic.fixedUpdate(1/60);out=Math.max(out,lat-d.lat)}
    return {back:s-d.s,out};
  };
  expect(backs(true).out).toBeLessThan(.05);
  expect(backs(false).back).toBeGreaterThan(1);
},60_000);
