import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Everyday traffic goes on through a junction kept clear for a question only when its way there never comes near the learner's. One
 * with no way on found at the junction was taken for one that stops there and meets nobody: let in, it chose its way in the middle
 * and stood there as the question was asked (Pembroke Dock 2, the western crossing; Warrington 2, Northway roundabout).
 */
it('one with no way on found is not let into a junction kept clear, and is once it has one that meets nobody',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='pembroke-dock-2')!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  const zones:Array<{x:number;z:number;radius:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>[],keepClear:()=>zones,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {drivers:Array<Record<string,unknown>&{leg:{road:unknown;points:Array<{x:number;z:number}>;lengths:number[]}}>;choose:(...a:unknown[])=>unknown;goesOn(d:unknown,l:unknown):boolean};
  const d=traffic.drivers.find(q=>q.leg.road)!,end=d.leg.points.at(-1)!,choose=traffic.choose.bind(traffic);
  Object.assign(d,{s:Math.max(0,d.leg.lengths.at(-1)!-40),upcoming:undefined,goes:undefined});
  zones.push({...end,radius:15});
  traffic.choose=()=>null;
  expect(traffic.goesOn(d,far)).toBe(false);
  // (Asked again as it comes on, and found one.)
  traffic.choose=(...a)=>{zones.length=0;const to=choose(...a);zones.push({...end,radius:15});return to};
  d.goes=undefined;
  expect(traffic.goesOn(d,far)).toBe(true);
  expect(d.upcoming).toBeTruthy();
},60_000);
