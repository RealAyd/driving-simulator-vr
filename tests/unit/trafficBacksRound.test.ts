import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';
import {boxesOverlap} from '../../src/world/obstacles';

/**
 * St John's Road, Durham: a car backing round out of a turn, a bus behind it at the line and the learner standing beside it. It was
 * set straight on the road it backed into, all at once: 1.9 m to the side, into the learner's car.
 */
it('a car backing round a turn with no room left stands where it is: never set to the side, nor into the learner',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='durham-1')!,{place,kerb}=await loadScene(route);
  const learner={pose:{position:{x:714.41,y:0,z:155.47},heading:294*Math.PI/180},speed:0};
  const traffic=new Traffic(place,{count:3,buses:2,cycles:0,busStops:[],parked:kerb,learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400});
  type Leg={lane:number;lengths:number[];points:Array<{x:number;z:number}>;road:{id:string}|null;dir:1|-1};
  const inside=traffic as unknown as {drivers:Array<Record<string,unknown>&{car:Traffic['cars'][number]}>;legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{make():Leg}>;place(d:unknown):void;location:{roads:Array<{id:string}>}};
  traffic.fixedUpdate(1/60);
  const court=inside.location.roads.find(r=>r.id==='st-johns-court-96238347')!;
  const [ahead,bus]=inside.drivers.filter(d=>d.car.kind==='bus'),car=inside.drivers.find(d=>d.car.kind!=='bus')!;
  const stand=(d:typeof car,dir:1|-1,s:number,lat:number,more:object={})=>{
    const leg=inside.legOf(court,-1,undefined,d.car.kind),next=inside.waysOn(leg,d.car.kind).map(o=>o.make()).find(l=>l.road!.id==='st-john-s-road-27470728'&&l.dir===dir)!;
    Object.assign(d,{leg,next:null,upcoming:next,via:undefined,bend:undefined,s,lat,waited:0,backing:undefined,yieldTo:undefined,...more});d.car.visible=true;d.car.speed=0;inside.place(d);
  };
  // (The bus it backs for, on the road it came round into.)
  {
    const leg=inside.legOf(inside.location.roads.find(r=>r.id==='st-john-s-road-27470728')!,1,undefined,'bus');
    let at=0;leg.points.forEach((p,i)=>{if(Math.hypot(p.x-702,p.z-150.4)<Math.hypot(leg.points[at]!.x-702,leg.points[at]!.z-150.4))at=i});
    const by=(s:number)=>{Object.assign(ahead!,{leg,next:null,upcoming:undefined,s,lat:1.5,waited:0});inside.place(ahead);const p=ahead!.car.pose.position;return Math.hypot(p.x-702,p.z-150.4)};
    let best=leg.lengths[at]!;for(let s=best-30;s<best+30;s+=.25)if(by(s)<by(best))best=s;
    by(best);ahead!.car.visible=true;ahead!.car.speed=0;
  }
  stand(bus!,-1,122.67,1.63);
  stand(car,1,131.59,1.95,{backing:{for:ahead!.car.id,moved:0}});
  let most=0,touched=false;
  for(let k=0;k<3*60;k++){
    const was=car.car.pose.position;
    traffic.fixedUpdate(1/60);
    const {position:p,heading}=car.car.pose;
    most=Math.max(most,Math.hypot(p.x-was.x,p.z-was.z));
    touched||=boxesOverlap({id:'car',cx:p.x,cz:p.z,heading,halfW:car.car.halfWidth,halfD:car.car.halfLength},{id:'learner',cx:714.41,cz:155.47,heading:learner.pose.heading,halfW:.9,halfD:2.15});
  }
  expect(touched).toBe(false);
  expect(most).toBeLessThan(.3);
},60_000);
