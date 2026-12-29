import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {startRoads} from '../../src/decision/plan';
import type {Road} from '../../src/contracts';

/**
 * Castle Douglas 1 starts on the B736, which everyday traffic keeps off. The road the learner comes back down ends at it:
 * cars going that way stopped there as at a dead end and parked, 34 s each before they were taken away, the learner behind them.
 */
it('the road a drive starts on is a way on for those with no other, and only for them (Castle Douglas)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='castle-douglas-1')!,{place}=await loadScene(route),offLimits=startRoads(place,route);
  const traffic=new Traffic(place,{count:1,parked:[],learner:()=>({pose:{position:{x:0,y:0,z:0},heading:0},speed:0}),seed:1,careful:true,oncoming:true,offLimits}) as unknown as
    {location:{roads:Road[]};probe(r:Road,dir:1|-1):unknown;waysOn(leg:unknown,kind:string):Array<{road:Road}>};
  const back=traffic.location.roads.find(r=>r.id==='c3s-4824447')!;
  expect(traffic.waysOn(traffic.probe(back,-1),'car').map(o=>o.road.id)).toEqual(['b736-23900134','b736-23900134']);
  // (Everywhere else: never both a road kept off and another way.)
  for(const r of traffic.location.roads)for(const dir of r.oneway?[1] as const:[1,-1] as const){
    const on=traffic.waysOn(traffic.probe(r,dir),'car').map(o=>offLimits.has(o.road.id));
    expect(new Set(on).size,`${r.id}/${dir}`).toBeLessThan(2);
  }
},60_000);
