import {expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {Traffic} from '../../src/actors/traffic';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** Bredbury, Ashton Road: a car that had backed to make room for a bus stood there for it 40 s, the cars behind too, with the bus in its own lane in a queue. */
it('a car that made room for a bus goes on past it once the bus stands straight in its own lane',()=>{
  const base=parseLocation(goodmayesJson),like=base.roads.find(r=>r.name&&!r.oneway&&r.lanes.count===2)!;
  const main={...structuredClone(like),id:'main',name:'main',oneway:false,speedLimitMph:30,ends:undefined,lanes:{...like.lanes,width:3.6},centreline:[[-200,0],[0,0],[200,0]].map(([x,z])=>({x,z}))};
  const place={...structuredClone(base),buildings:[],junctions:[],signals:[],crossings:[],furniture:[],parkedCars:[],areas:[],roads:[main],spawn:{position:{x:0,y:0,z:-60},headingDeg:180}} as unknown as Location;
  type Driver=Record<string,unknown>&{car:Traffic['cars'][number];leg:{lane:number;points:Array<{x:number;z:number}>}};
  type Inside={drivers:Driver[];legOf(r:unknown,dir:1|-1,at:undefined,kind:string):Driver['leg'];place(d:Driver):void;location:Location};
  const learner={pose:{position:{x:0,y:0,z:-60},heading:Math.PI},speed:0};
  const traffic=new Traffic(place,{count:2,buses:1,cycles:0,parked:[],learner:()=>learner,seed:1,ways:()=>[],learnerWay:()=>null,oncoming:true,careful:true,motorbikes:false,range:400}),inside=traffic as unknown as Inside;
  traffic.fixedUpdate(1/60);
  const put=(kind:string,x:number,east:boolean,more:object)=>{
    const d=inside.drivers.find(d=>d.car.kind===kind)!,leg=([1,-1] as const).map(dir=>inside.legOf(inside.location.roads[0],dir,undefined,kind)).find(l=>l.points.at(-1)!.x>l.points[0]!.x===east)!;
    Object.assign(d,{leg,next:null,s:east?x+200:200-x,lat:leg.lane,waited:0,dwell:0,...more});d.car.visible=true;d.car.speed=0;inside.place(d);
    return d;
  };
  const bus=put('bus',14,false,{dwell:999}),car=put('car',0,true,{yieldTo:{for:'',waited:0}});
  (car.yieldTo as {for:string}).for=bus.car.id;
  for(let k=0;k<8*60;k++)traffic.fixedUpdate(1/60);
  expect(car.car.pose.position.x).toBeGreaterThan(20);
});
