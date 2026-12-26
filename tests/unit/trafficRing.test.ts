import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * The Roddens, Larne: a cyclist and a car came side by side to where the road ends at a sharp corner, each turning across the
 * other. Put back every step from where it would have been in the other, neither ever got to make room: both stood for good,
 * and the learner behind them for 50 s.
 */
it('two each in the other\'s way at a corner: one backs, far enough for the other to go',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='larne-1')!,{place,kerb}=await loadScene(route);
  const learner={pose:{position:{x:135,y:0,z:-430},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:1,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400});
  type Leg={lane:number;lengths:number[];points:Array<{x:number;z:number}>;road:{id:string}|null};
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number}>;legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void;location:{roads:Array<{id:string}>}};
  traffic.fixedUpdate(1/60);
  const road=inside.location.roads.find(r=>r.id==='lower-cairncastle-road-343981930')!;
  const cycle=inside.drivers.find(d=>d.car.kind==='cycle')!,car=inside.drivers.find(d=>d.car.kind!=='cycle')!;
  const ways=new Map<string,Leg>();
  // (The way each goes on, as it was: not another by chance.)
  Object.assign(inside,{choose:(_:unknown,kind:string)=>ways.get(kind)!});
  // Both at its end, as they stood, going round into The Roddens: the cyclist, on the left, to the right, the car to the left.
  for(const [d,lat] of [[cycle,2.1],[car,-.7]] as const){
    const legs=([1,-1] as const).flatMap(dir=>Array.from({length:30},()=>inside.legOf(road,dir,undefined,d.car.kind))).filter(l=>Math.hypot(l.points.at(-1)!.x-115,l.points.at(-1)!.z+471.5)<6);
    const leg=legs.reduce((a,b)=>b.lengths.at(-1)!>a.lengths.at(-1)!?b:a);
    const next=inside.waysOn(leg,d.car.kind).map(o=>o.make()).find(l=>l.road!.id==='the-roddens-343463660'&&(l.lengths.at(-1)!>100)===(d===cycle))!;
    ways.set(d.car.kind,next);
    Object.assign(d,{leg,next:null,upcoming:undefined,s:leg.lengths.at(-1)!-.01,lat,waited:0});d.car.visible=true;d.car.speed=3.5;inside.place(d);
  }
  const from=[cycle,car].map(d=>({...d.car.pose.position}));
  let round=false;
  for(let k=0;k<25*60&&!round;k++){
    traffic.fixedUpdate(1/60);
    round=[cycle,car].every((d,i)=>!d.car.visible||Math.hypot(d.car.pose.position.x-from[i]!.x,d.car.pose.position.z-from[i]!.z)>8);
  }
  expect(round).toBe(true);
},60_000);
