import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath} from '../../src/decision/plan';
import {pieceAt,routeSums} from '../../src/actors/routeSums';
import type {Road} from '../../src/contracts';

/**
 * Holmhead Road, Cumnock: one coming the other way stood short of a parked car for the learner, who was coming through; the learner stood
 * behind two cars, already by the parked car; and the first of those stood facing the one that waited, 71 s. That one cannot come until the
 * two have gone: they go on past it. The learner's own car is not asked for anything.
 */
type Leg={lane:number;lengths:number[]};
type Inside={drivers:Array<{car:Traffic['cars'][number];leg:Leg;s:number;lat:number;why?:string}>;location:{roads:Road[]};legOf(r:Road,dir:1|-1,from:number,kind:string):Leg;place(d:unknown):void};
async function stood(coming:{lat:number}){
  const route=ALL_ROUTES.find(r=>r.id==='cumnock-3')!,{place,kerb,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,sums=routeSums(path);
  // (Where the learner stood: the point of its way nearest there.)
  let s=0,least=Infinity;
  for(let k=1;k<sums.at(-1)!;k+=.5){const i=pieceAt(sums,k),a=path[i-1]!,b=path[i]!,t=(k-sums[i-1]!)/(Math.hypot(b.x-a.x,b.z-a.z)||1),far=Math.hypot(a.x+(b.x-a.x)*t+658.3,a.z+(b.z-a.z)*t+655)+(b.x>a.x?0:9);if(far<least){least=far;s=k}}
  expect(least).toBeLessThan(1);
  const learner={pose:{position:{x:-658.3,y:0,z:-655},heading:1.75},speed:0};
  const traffic=new Traffic(place,{count:3,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400});
  const inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const road=inside.location.roads.find(r=>r.id==='holmhead-road-119902078')!,on=inside.legOf(road,1,0,'car'),back=inside.legOf(road,-1,58,'car');
  const put=(i:number,leg:Leg,at:number,lat:number)=>{const d=inside.drivers[i]!;Object.assign(d,{leg,next:null,upcoming:undefined,s:at,lat,waited:0,yieldTo:undefined,backing:undefined});d.car.visible=true;d.car.speed=0;inside.place(d);return d};
  const first=put(0,on,40,on.lane),second=put(1,on,33,on.lane),waits=put(2,back,8,coming.lat);
  const box=(d:typeof first)=>({x:d.car.pose.position.x,z:d.car.pose.position.z,heading:d.car.pose.heading,halfWidth:d.car.halfWidth,halfLength:d.car.halfLength});
  const from={...waits.car.pose.position};
  let near=Infinity,gone=-1;
  for(let k=0;k<30*60&&gone<0;k++){
    traffic.fixedUpdate(1/60);
    if(waits.car.visible)near=Math.min(near,gapBetween(box(first),box(waits)),gapBetween(box(second),box(waits)));
    if(second.s>60||!second.car.visible)gone=k/60;
  }
  return {gone,near,moved:Math.hypot(waits.car.pose.position.x-from.x,waits.car.pose.position.z-from.z),why:first.why};
}
it('those ahead of the learner go on past one that waits, in the end, for them',async()=>{
  const r=await stood({lat:1.95});
  expect(r.gone).toBeGreaterThan(0);expect(r.gone).toBeLessThan(20);
  expect(r.near).toBeGreaterThan(.25);expect(r.moved).toBeLessThan(2);
},60_000);
it('and once it has pulled in, where it stood out in their way',async()=>{
  const r=await stood({lat:.2});
  expect(r.gone).toBeGreaterThan(0);expect(r.gone).toBeLessThan(20);
  expect(r.near).toBeGreaterThan(.25);
},60_000);
