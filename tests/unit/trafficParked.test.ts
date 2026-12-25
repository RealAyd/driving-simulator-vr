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
