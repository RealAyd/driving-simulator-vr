import {describe,expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {routeParking} from '../../src/decision/plan';
import {boxesOverlap} from '../../src/world/obstacles';

/**
 * Larne, Antiville Road: cars drove through the ones parked at the kerb just past a bend, one 1.5 m deep. They were
 * tucked in to the kerb themselves, in line with those parked, and took them for ones beside the way.
 */
describe('Everyday traffic round parked cars (Antiville Road, Larne)',()=>{
  it('goes round them, not into them',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='larne-1')!,{place,kerb}=await loadScene(route),parked=[...kerb,...routeParking(route)];
    const learner={pose:{position:{x:-77.4,y:0,z:-261},heading:0},speed:0},into:Record<string,number>={};
    let moving=0;
    for(const seed of [1,2]){
      const traffic=new Traffic(place,{count:30,buses:2,cycles:2,busStops:[],parked,learner:()=>learner,seed,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:180});
      for(let step=0;step<60*60;step++){
        traffic.fixedUpdate(1/60);if(step%6)continue;
        for(const car of traffic.cars){
          if(!car.visible||car.speed<.3)continue;
          moving++;
          const p=car.pose.position,own={id:car.id,cx:p.x,cz:p.z,heading:car.pose.heading,halfW:car.halfWidth-.5,halfD:car.halfLength-.5};
          for(const [k,q] of parked.entries())if(Math.abs(q.x-p.x)<9&&Math.abs(q.z-p.z)<9&&boxesOverlap(own,{id:'parked',cx:q.x,cz:q.z,heading:q.heading??0,halfW:q.halfWidth??.9,halfD:q.halfLength??2.2}))
            into[`${seed} ${car.id} ${k}`]=(into[`${seed} ${car.id} ${k}`]??0)+.1;
        }
      }
    }
    expect(moving).toBeGreaterThan(4000);
    // (Half a metre into one, for half a second or more.)
    expect(Object.entries(into).filter(([,s])=>s>.45)).toEqual([]);
  },120_000);
});

describe("Everyday traffic behind a parked car, one of a question's own coming the other way (Woodlands Road, Chippenham)",()=>{
  it('waits in its lane until that one is by, and pulls out then (stood there, it went on over to the middle, and was driven into)',async()=>{
    const route=ALL_ROUTES.find(r=>r.id==='chippenham-1')!,{place,kerb}=await loadScene(route);
    // (Its own parked car: the street's have been moved along the kerb since.)
    const parked=[...kerb,...routeParking(route),{x:796.3,z:575.5,heading:Math.PI+.07,halfWidth:.9,halfLength:2.2}];
    const learner={pose:{position:{x:790,y:0,z:422},heading:1},speed:9};
    let t=0;const own=()=>({id:'woodlands-car',pose:{position:{x:793.4+.12*t,y:0,z:568-8*t},heading:.1},speed:8,halfLength:2.2,halfWidth:.9,ahead:()=>[]});
    const traffic=new Traffic(place,{count:1,buses:0,cycles:0,busStops:[],parked,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400,others:()=>t<3?[own()]:[]});
    traffic.fixedUpdate(1/60);
    const inner=traffic as unknown as {drivers:Array<Record<string,unknown>&{lat:number;car:{speed:number;visible:boolean}}>;legOf(road:object,dir:1|-1):{lane:number};place(d:object):void};
    const d=inner.drivers[0]!,road=place.roads.find(r=>r.id==='woodlands-road-1491848944')!;
    Object.assign(d,{leg:inner.legOf(road,1),s:17.5,lat:.8,next:null,upcoming:undefined,via:undefined,backing:undefined,yieldTo:undefined,waited:0,goes:undefined});d.car.speed=.1;d.car.visible=true;inner.place(d);
    let least=9;
    for(;t<.5;t+=1/60){traffic.fixedUpdate(1/60);least=Math.min(least,d.lat)}
    expect(least,'as the other comes by').toBeGreaterThan(.7);
    for(;t<4;t+=1/60)traffic.fixedUpdate(1/60);
    expect(d.lat,'out round the parked one after that').toBeLessThan(.2);
  },60_000);
});
