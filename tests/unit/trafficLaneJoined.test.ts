import {expect,it} from 'vitest';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {loadScene} from './decisionDrive';

type P={x:number;z:number};
it('the lane the learner joins is kept clear of who goes along it, not of the other lane of the road turned off (Craigavon 1, Charlestown Road)',async()=>{
  const {place}=await loadScene(ALL_ROUTES[0]!),far={pose:{position:{x:9000,y:0,z:9000},heading:0},speed:0};
  let told:Array<P&{t:number;h?:number}>=[];
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,parked:[],learner:()=>far,seed:4,ways:()=>told,learnerWay:()=>null,careful:true,oncoming:true,range:20_000}) as unknown as
    {now:{ways?:unknown};meeting(way:Array<P&{dir:P;d:number;v:number}>,car:{halfWidth:number;halfLength:number},now:number,cruise:number):string};
  const way=(dx:number,dz:number)=>Array.from({length:31},(_,i)=>({x:dx*(2*i-30),z:dz*(2*i-30),dir:{x:dx,z:dz},d:2*i,v:Infinity})),size={halfWidth:.9,halfLength:2.2};
  const meets=(w:ReturnType<typeof way>,h?:number)=>{told=[{x:0,z:0,t:0,...(h===undefined?{}:{h})}];traffic.now.ways=undefined;return traffic.meeting(w,size,8,8)};
  const WEST=-Math.PI/2;
  expect(meets(way(-1,0),WEST),'along it').toBe('meets');
  expect(meets(way(0,1),WEST),'across it').toBe('never');
  expect(meets(way(1,0),WEST),'the other way').toBe('never');
  // (The learner's own way: whoever comes near it, from anywhere.)
  expect(meets(way(0,1))).toBe('meets');
  expect(meets(way(1,0))).toBe('meets');
},60_000);
