import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {Traffic,type TrafficCar} from '../../src/actors/traffic';
import {ALL_ROUTES} from '../../src/decision/routes';

/**
 * Isleworth, Worton Road at Twickenham Road: two cars side by side at the end of the road, one turning left and the other right. The nearer one
 * kept the junction busy for the other, whose tail was in its way as it stood there: 9 s, the learner behind them. They go together.
 */
type Leg={road:{id:string}|null;lane:number;lengths:number[];laneFor?:unknown};
type Driver={car:TrafficCar;leg:Leg;s:number;lat:number;upcoming?:unknown;next:unknown};
type Inside={drivers:Driver[];location:{roads:Array<{id:string}>};legOf(r:unknown,dir:1,at:undefined,kind:string):Leg;waysOn(leg:Leg,kind:string):Array<{road:{id:string};make():unknown}>;
  laneTo(leg:Leg,to:unknown,road:unknown):number;place(d:Driver):void};
it('two beside each other that turn opposite ways do not wait for each other',async()=>{
  const {place}=await loadScene(ALL_ROUTES.find(r=>r.id==='isleworth-fleming-way-1')!);
  const learner={pose:{position:{x:640,y:0,z:-513},heading:Math.PI/2},speed:0};
  const traffic=new Traffic(place,{count:2,buses:0,cycles:0,busStops:[],parked:[],learner:()=>learner,seed:1}),inside=traffic as unknown as Inside;
  const road=inside.location.roads.find(r=>r.id==='worton-road-839021495')!;
  // (The one turning right a little ahead, as they were.)
  for(const [i,to,back] of [[0,'twickenham-road-935628808',9],[1,'twickenham-road-935628810',8]] as const){
    const d=inside.drivers[i]!,leg=inside.legOf(road,1,undefined,'car'),way=inside.waysOn(leg,'car').find(w=>w.road.id===to)!.make();
    leg.lane=inside.laneTo(leg,way,road);leg.laneFor=way;
    Object.assign(d,{leg,upcoming:way,next:null,lat:leg.lane,s:leg.lengths.at(-1)!-back});
    d.car.visible=true;d.car.speed=4;inside.place(d);
  }
  const [left,right]=inside.drivers.map(d=>d.car) as [TrafficCar,TrafficCar];
  expect(Math.hypot(left.pose.position.x-right.pose.position.x,left.pose.position.z-right.pose.position.z),'side by side').toBeLessThan(4.5);
  let stood=0;
  for(let t=0;t<10;t+=1/60){traffic.fixedUpdate(1/60);if(left.speed<.3||right.speed<.3)stood+=1/60}
  expect(stood,'seconds either of them stood').toBeLessThan(1);
  expect(left.pose.position.z,'one gone to the left').toBeLessThan(-540);
  expect(right.pose.position.z,'the other to the right').toBeGreaterThan(-515);
},120_000);
