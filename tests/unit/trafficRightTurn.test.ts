import {expect,it} from 'vitest';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import type {Road} from '../../src/contracts';
import {centreMap} from '../../src/generator/centreMaps';
import {overlapDepth} from '../../src/world/obstacles';
import {openFreeDrive} from './freeDrivePlace';

/**
 * Hartlepool, Oxford Street: a cyclist waiting to turn right set off from standing with the learner 4.5 s away and gaining speed, never looked again,
 * and was met head on at 27 mph. The learner comes along the road at `from` m from the turning, at `speed` and on up to 12 m/s, and does not brake.
 */
type Drivers=Array<Record<string,unknown>&{car:TrafficCar;s:number}>;
type Leg={points:Array<{x:number;z:number}>;lengths:number[];lane?:number;exit?:{road:Road}};
const STREETS={
  'Oxford Street':{centre:'Hartlepool',road:'oxford-street-218874195',dir:-1,into:'norfolk-close-203301785'},
  'Mansfield Road':{centre:'Ashfield',road:'mansfield-road-73563044',dir:1,into:'eastfield-side-23784040'}
} as const;
async function meets(street:keyof typeof STREETS,kind:TrafficCar['kind'],stands:boolean,comes:ReadonlyArray<readonly [speed:number,from:number]>){
  const at=STREETS[street],fd=await openFreeDrive(at.centre,centreMap(at.centre)),touched:string[]=[];
  for(const [speed,from] of comes){
    const learner={pose:{position:{x:0,y:0,z:0},heading:0},speed:0},traffic=new Traffic(fd.place,{count:14,buses:2,cycles:2,parked:[],learner:()=>learner,seed:4,motorbikes:true});
    const inner=traffic as unknown as {drivers:Drivers;location:{roads:Road[]};place(d:unknown):void;legOf(road:Road,dir:number,at:undefined,kind:string):Leg};
    traffic.fixedUpdate(1/60);
    // (That one alone on the road, about to turn right.)
    const d=inner.drivers.find(q=>q.car.kind===kind)!;inner.drivers.splice(0,Infinity,d);traffic.cars.splice(0,Infinity,d.car);
    const road=inner.location.roads.find(r=>r.id===at.road)!;let leg=inner.legOf(road,at.dir,undefined,kind);
    for(let i=0;i<2000&&leg.exit?.road.id!==at.into;i++)leg=inner.legOf(road,at.dir,undefined,kind);
    expect(leg.exit?.road.id).toBe(at.into);
    const L=leg.lengths.at(-1)!,end=leg.points.at(-1)!;
    Object.assign(d,{leg,next:null,upcoming:undefined,s:stands?L-5.6-(d.car.halfLength-.9):L-30,lat:kind==='cycle'?2.1:leg.lane??1.5,backing:undefined,yieldTo:undefined,waited:0,faceOff:0,atLine:undefined,waved:undefined,why:undefined});
    inner.place(d);d.car.visible=true;d.car.speed=stands?0:4.9;
    const h=d.car.pose.heading+Math.PI,f={x:Math.sin(h),z:-Math.cos(h)};let on=-from,v=speed,deep=-Infinity,turned=false;
    for(let t=0;t<40&&!(turned&&on>20);t+=1/60){
      v=Math.min(12,v+1.4/60);on+=v/60;learner.speed=on<60?v:0;
      if(on<60)learner.pose={position:{x:end.x+f.x*on+f.z*1.5,y:0,z:end.z+f.z*on-f.x*1.5},heading:h};
      traffic.fixedUpdate(1/60);turned||=d.leg!==leg;
      const {position:p,heading}=d.car.pose,l=learner.pose;
      deep=Math.max(deep,overlapDepth({id:'it',cx:p.x,cz:p.z,heading,halfW:d.car.halfWidth,halfD:d.car.halfLength},{id:'learner',cx:l.position.x,cz:l.position.z,heading:l.heading,halfW:.9,halfD:2.15}));
    }
    // (And it does turn, once the learner is by.)
    expect(turned,`${kind} ${speed} m/s from ${from} m`).toBe(true);
    if(deep>0)touched.push(`${speed} m/s from ${from} m`);
  }
  return touched;
}
for(const [kind,street,stands,comes] of [
  ['cycle','Oxford Street',true,[[6,34],[6,37],[9,46],[12,52]]],['cycle','Oxford Street',false,[[3,67],[6,82]]],
  ['motorbike','Oxford Street',false,[[3,52],[6,73]]],
  ['car','Oxford Street',true,[[3,25],[6,28],[6,34],[9,40],[9,46]]],['car','Oxford Street',false,[[3,52],[3,55],[6,73]]],
  ['bus','Mansfield Road',true,[[3,28],[6,34],[6,52],[9,46],[9,64],[12,58]]],['bus','Mansfield Road',false,[[3,46],[6,70],[9,76],[9,88],[12,94]]]
] as const)it(`a ${kind} ${stands?'that stands to turn':'that comes to turn'} right waits until it can be clear before the learner is there (${street})`,async()=>{
  expect(await meets(street,kind,stands,comes)).toEqual([]);
},120_000);
