import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

type Leg={points:Array<{x:number;z:number}>;lengths:number[];shifts?:number[];more?:number};
type Driver={car:Traffic['cars'][number];leg:Leg;next:unknown;s:number};
type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;connector(a:Leg,b:Leg):Leg;place(d:unknown):void;at(l:Leg,s:number):{x:number;z:number;dir:{x:number;z:number}};location:{roads:unknown[]}};

/**
 * Craigs Roundabout, Stirling: a car about to move out a lane stood for the cars coming by in the next lane, one after another, 91 s, and the learner
 * behind it. Staged at Bishop Meadow Road, Loughborough: one car comes by at 5 m/s, from 12 m behind to 4 m on, over and over.
 */
it('one about to move out a lane goes once more round where everyday cars come by without end, twice at most',async()=>{
  const {place,kerb}=await loadScene(ALL_ROUTES.find(r=>r.id==='loughborough-2')!),learner={pose:{position:{x:-677.5,y:0,z:-264},heading:0},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const [d,other]=inside.drivers as [Driver,Driver];
  let best:{leg:Leg;next:Leg;s:number;far:number}|undefined;
  for(const road of inside.location.roads)for(const dir of [1,-1] as const){
    const from=inside.legOf(road,dir,undefined,'car');
    if(!from||Math.hypot(from.points.at(-1)!.x+690,from.points.at(-1)!.z+240)>60)continue;
    for(const w of inside.waysOn(from,'car')){
      const next=w.make(),leg=inside.connector(from,next);
      for(const x of leg.shifts??[]){const p=inside.at(leg,x),far=Math.hypot(p.x+673.4,p.z+261.3);if(x>3&&(!best||far<best.far))best={leg,next,s:x-1.5,far}}
    }
  }
  const b=best!,p=inside.at(b.leg,b.s),heading=Math.atan2(p.dir.x,-p.dir.z);
  expect(b.far).toBeLessThan(12);
  Object.assign(d,{leg:b.leg,next:b.next,upcoming:undefined,s:b.s,lat:0,waited:0});d.car.visible=true;d.car.speed=0;inside.place(d);
  learner.pose.position.x-=300;
  let gone=-1,more=0;
  for(let k=0;k<150*60;k++){
    const by=(k/60*5)%16-12;
    Object.assign(other,{leg:b.leg,next:b.next,upcoming:undefined,s:1,lat:0});other.car.visible=true;other.car.speed=5;
    other.car.pose={position:{x:p.x+p.dir.x*by+p.dir.z*3.6,y:0,z:p.z+p.dir.z*by-p.dir.x*3.6},heading};
    traffic.fixedUpdate(1/60);
    if(!d.car.visible)break;
    more=Math.max(more,d.leg.more??0);
    if(gone<0&&Math.hypot(d.car.pose.position.x-p.x,d.car.pose.position.z-p.z)>12)gone=k/60;
  }
  expect(gone).toBeGreaterThan(9);expect(gone).toBeLessThan(20);expect(more).toBe(2);
},60_000);
