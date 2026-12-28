import {expect,it} from 'vitest';
import {gapBetween,loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {Road} from '../../src/contracts';

/**
 * Glasgow Baillieston 2, pattern 52: a bus began its left turn as the learner's car came the other way, and stopped half round for it, "junction
 * busy", its tail over the middle line: the learner's car came to it at 6 m/s and touched it.
 */
it('a bus that swings out for a left turn waits short of it for the learner coming the other way, and then turns in one go',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='glasgow-baillieston-2')!,{place}=await loadScene(route);
  type Leg={road:Road;dir:1|-1;lengths:number[];points:Array<{x:number;z:number}>;lane:number};
  const run=(ahead:number)=>{
    // (The learner's way there, straight on at 25 mph, `ahead` metres short of the junction as the bus is 40 m from it.)
    const A={x:60,z:-419.4},B={x:-200,z:-478},l=Math.hypot(B.x-A.x,B.z-A.z),u={x:(B.x-A.x)/l,z:(B.z-A.z)/l};
    const path=Array.from({length:131},(_,i)=>({x:A.x+u.x*i*2,z:A.z+u.z*i*2}));
    const by=(-72-A.x)*u.x+(-450-A.z)*u.z;let s=by-ahead;
    const learner={pose:{position:{x:0,y:0,z:0},heading:Math.atan2(u.x,-u.z)},speed:11.2};
    const set=()=>{learner.pose.position.x=A.x+u.x*s;learner.pose.position.z=A.z+u.z*s};set();
    const traffic=new Traffic(place,{count:1,buses:1,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:3,ways:()=>[],learnerWay:()=>({path,s}),oncoming:true,careful:true,motorbikes:false,range:400});
    const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number];leg:Leg;s:number;upcoming?:Leg}>;legOf(road:Road,dir:1|-1,at:undefined,kind:string):Leg;place(d:unknown):void;location:{roads:Road[]}};
    traffic.fixedUpdate(1/60);
    const d=inside.drivers.find(q=>q.car.kind==='bus')!,main=inside.location.roads.find(r=>r.id==='westerhouse-road-196943255')!,side=inside.location.roads.find(r=>r.id==='lochend-road-23471558')!;
    const near=(q:{x:number;z:number})=>Math.hypot(q.x+72,q.z+452);
    const leg=([1,-1] as const).map(dir=>inside.legOf(main,dir,undefined,'bus')).sort((a,b)=>near(a.points.at(-1)!)-near(b.points.at(-1)!))[0]!;
    const into=([1,-1] as const).map(dir=>inside.legOf(side,dir,undefined,'bus')).sort((a,b)=>near(a.points[0]!)-near(b.points[0]!))[0]!;
    Object.assign(d,{leg,next:null,upcoming:into,bend:undefined,s:leg.lengths.at(-1)!-40,lat:leg.lane,waited:0});inside.place(d);d.car.visible=true;d.car.speed=11;
    let least=Infinity,stood=0;
    for(let k=0;k<20*60;k++){
      s=Math.min(l,s+learner.speed/60);set();traffic.fixedUpdate(1/60);
      const c=d.car,swung=Math.abs(Math.sin(c.pose.heading-(learner.pose.heading+Math.PI)))>.2;
      least=Math.min(least,gapBetween({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength},{x:learner.pose.position.x,z:learner.pose.position.z,heading:learner.pose.heading,halfWidth:.9,halfLength:2.15}));
      if(swung&&d.leg===leg&&c.speed<.1)stood++;
    }
    return {ahead,least:+least.toFixed(2),stood,round:d.leg.road?.id===side.id||!d.car.visible||near(d.car.pose.position)>20};
  };
  const all=[30,35,40,45,50,55,60].map(run);
  // (Its mirrors' width and more, as two pass on a road.)
  for(const r of all){expect(r.least,`${r.ahead} m`).toBeGreaterThan(.3);expect(r.stood,`${r.ahead} m`).toBe(0);expect(r.round,`${r.ahead} m`).toBe(true)}
},120_000);
