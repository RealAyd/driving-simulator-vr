import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Bishop Meadow Road, Loughborough: a car about to move out a lane on the ring stood for the learner beside it, and the learner stood for that
 * car, 35 s. Once the learner has stood a little, the car goes: first, where that is well clear of the learner, or once more round in its own lane.
 */
type Leg={points:Array<{x:number;z:number}>;lengths:number[];shifts?:number[];more?:number;ring?:{lanes:number};road:unknown};
type Inside={drivers:Array<{car:Traffic['cars'][number];leg:Leg;next:unknown;s:number}>;legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;connector(a:Leg,b:Leg):Leg;place(d:unknown):void;at(l:Leg,s:number):{x:number;z:number;dir:{x:number;z:number}};location:{roads:unknown[]}};
/** The car set where it is to move out, the learner standing `on` metres ahead of its middle and `left` to its left; `seconds` on. */
async function beside(on:number,left:number,seconds:number,again=true){
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id==='loughborough-2')!);
  const learner={pose:{position:{x:-677.5,y:0,z:-264},heading:1.59},speed:0};
  const traffic=new Traffic(place,{count:1,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400});
  const inside=traffic as unknown as Inside;
  // (A ring whose inner lane does not go all the way round.)
  if(!again)Object.assign(inside,{roundAgain:()=>false});
  traffic.fixedUpdate(1/60);
  const d=inside.drivers[0]!;
  let best:{from:Leg;leg:Leg;next:Leg;s:number;far:number}|undefined;
  for(const road of inside.location.roads)for(const dir of [1,-1] as const){
    const from=inside.legOf(road,dir,undefined,'car');
    if(!from||Math.hypot(from.points.at(-1)!.x+690,from.points.at(-1)!.z+240)>60)continue;
    for(const w of inside.waysOn(from,'car')){
      const next=w.make(),leg=inside.connector(from,next);
      for(const x of leg.shifts??[]){const p=inside.at(leg,x),far=Math.hypot(p.x+673.4,p.z+261.3);if(x>3&&(!best||far<best.far))best={from,leg,next,s:x-1.5,far}}
    }
  }
  const b=best!;
  expect(b.far).toBeLessThan(12);
  Object.assign(d,{leg:b.leg,next:b.next,upcoming:undefined,s:b.s,lat:0,waited:0});d.car.visible=true;d.car.speed=0;inside.place(d);
  const p=inside.at(b.leg,b.s);
  learner.pose={position:{x:p.x+p.dir.x*on+p.dir.z*left,y:0,z:p.z+p.dir.z*on-p.dir.x*left},heading:Math.atan2(p.dir.x,-p.dir.z)};
  const me={x:learner.pose.position.x,z:learner.pose.position.z,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15};
  let least=Infinity,gone=-1,more=0;
  for(let k=0;k<seconds*60;k++){
    traffic.fixedUpdate(1/60);
    const c=d.car,q=c.pose.position;
    if(!c.visible)break;
    least=Math.min(least,gapBetween(me,{x:q.x,z:q.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength}));more=Math.max(more,d.leg.more??0);
    if(gone<0&&Math.hypot(q.x-p.x,q.z-p.z)>12)gone=k/60;
  }
  return {least,gone,more};
}
it('goes first where the learner stands well clear of its way out',async()=>{
  const r=await beside(-4,3.6,20);
  expect(r.gone).toBeGreaterThan(3);expect(r.gone).toBeLessThan(12);expect(r.more).toBe(0);expect(r.least).toBeGreaterThan(.5);
},60_000);
it('goes once more round in its own lane where the learner stands in its way out, twice at most',async()=>{
  const r=await beside(3,3.6,150);
  expect(r.gone).toBeGreaterThan(3);expect(r.gone).toBeLessThan(12);expect(r.more).toBe(2);expect(r.least).toBeGreaterThan(.5);
},60_000);
it('goes first with less room where it cannot go round again and the learner stands on',async()=>{
  const r=await beside(-3,2.7,20,false);
  expect(r.gone).toBeGreaterThan(7);expect(r.gone).toBeLessThan(14);expect(r.least).toBeGreaterThan(.5);
},60_000);
