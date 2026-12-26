import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import {decisionPath} from '../../src/decision/plan';
import {DecisionRunner,type RunnerActor} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

// Oban 1, Lynn Road: on a narrow street one car after another held the learner's, each a few seconds, and every way out
// (waving it on, backing, taking it off the road) was counted for each in turn from nothing: it stood there for 527 s.
/** Everyday traffic face to face with the learner's car for a minute: `others`, one of which holds it at `t` seconds. */
async function faced(others:(t:number)=>Array<{id:string;why:string;back?:number}>,narrow=false){
  const {place,keepClear}=await loadScene(BRENTWOOD_ROUTE_1),path=decisionPath(place,BRENTWOOD_ROUTE_1,keepClear)!;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0;
  const retired:Array<{id:string;t:number;inView?:boolean|undefined}>=[],waved=new Set<string>();let kept=NaN,keptAt=NaN;
  const actor={pose:{position:{x:1e5,z:1e5}},started:false,travelled:0,path:[{x:1e5,z:1e5},{x:1e5+9,z:1e5}],setTiming:()=>{},reset:()=>{}} as unknown as RunnerActor;
  let at={x:0,z:0,heading:0};
  const runner=new DecisionRunner(BRENTWOOD_ROUTE_1,path,LEARNER_CAR,{
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    actor:()=>actor,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
    traffic:()=>others(t).map(({id,why,back=0})=>({id,why,x:at.x-Math.sin(at.heading)*back,z:at.z+Math.cos(at.heading)*back,heading:at.heading,speed:0,halfWidth:.95,halfLength:2.2})),
    ...(narrow?{narrowStop:()=>({at:0,who:others(t)[0]!.id})}:{}),
    waveOn:id=>{waved.add(id)},retire:(id,inView)=>{retired.push({id,t,inView})}
  });
  const start=runner.startPose(2);
  car={position:{x:start.x,y:0,z:start.z},heading:start.heading,speed:0,steerAngle:0};
  runner.begin(2);
  at={x:start.x+Math.sin(start.heading)*8,z:start.z-Math.cos(start.heading)*8,heading:start.heading+Math.PI};
  for(;t<60;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(Number.isNaN(kept)&&runner.keepClear().some(c=>Math.hypot(c.x-car.position.x,c.z-car.position.z)<1))kept=t;
    // (Where the one 7 m further on stands, a small circle of its own.)
    const on={x:at.x-Math.sin(at.heading)*7,z:at.z+Math.cos(at.heading)*7};if(Number.isNaN(keptAt)&&runner.keepClear().some(c=>Math.hypot(c.x-on.x,c.z-on.z)<.1))keptAt=t}
  return {waved,retired,kept,keptAt};
}
it('a stand counts from when the car stopped, whoever holds it from one moment to the next',async()=>{
  // (Another one there every 5 s, face to face with the car, waiting for it.)
  const {waved,retired}=await faced(t=>[{id:`traffic-${Math.floor(t/5)}`,why:'learner'}]);
  expect(waved.size).toBeGreaterThan(1);
  expect(retired.length).toBeGreaterThan(0);
  expect(retired[0]!.t).toBeLessThan(35);
},60_000);
// (In the learner's sight one makes way when first asked, and is only gone the second time: Traffic.retire. South Yardley 1: 49 s.)
it('the one just ahead, held up by others behind it, is asked twice before the car has stood 45 s',async()=>{
  const {retired}=await faced(()=>[{id:'traffic-1',why:'behind traffic-2'},{id:'traffic-2',why:'',back:7}]);
  expect(retired[0]!.id).toBe('traffic-2');
  expect(retired.filter(r=>r.id==='traffic-1')[1]!.t).toBeLessThan(45);
},60_000);
it('and so it is with each head of the queue going in turn (Garretts Green 1: 48.8 s)',async()=>{
  const {retired}=await faced(t=>[{id:'traffic-1',why:`behind traffic-${t<30?2:3}`},{id:`traffic-${t<30?2:3}`,why:'',back:7}]);
  expect(retired.slice(0,2).map(r=>r.id)).toEqual(['traffic-2','traffic-3']);
  expect(retired.filter(r=>r.id==='traffic-1')[1]!.t).toBeLessThan(45);
},60_000);
// (Goodmayes 1: one after another came through a narrow place, the car waiting 106 s for a gap.)
it('held long at a narrow place, the car has the next ones wait',async()=>{
  const one=(back:number)=>(t:number)=>[{id:`traffic-${Math.floor(t/5)}`,why:'',back}];
  const {kept}=await faced(one(40),true);
  expect(kept).toBeGreaterThan(10);
  expect(kept).toBeLessThan(25);
  expect((await faced(one(0))).kept,'not elsewhere').toBeNaN();
},60_000);
// (Norris Green 2, Strawberry Road: the one ahead waited at its line for a gap that never came, and was taken away in view after 40 s.)
it('behind one that waits at its line for a gap, the next ones are kept back there, not where it waits for something else',async()=>{
  const queue=(why:string)=>()=>[{id:'traffic-1',why:'behind traffic-2'},{id:'traffic-2',why,back:7}];
  const {keptAt}=await faced(queue('giving way'));
  expect(keptAt).toBeGreaterThan(10);
  expect(keptAt).toBeLessThan(25);
  expect((await faced(queue('lights'))).keptAt).toBeNaN();
},60_000);
// (About one a drive went where the learner saw it, most of them after 25 to 33 s: it looked broken.)
it('nobody goes in the learner\'s sight until the car has stood 40 s, and then in time for 45',async()=>{
  const {retired}=await faced(()=>[{id:'traffic-1',why:'behind traffic-2'},{id:'traffic-2',why:'',back:7}]);
  const first=retired.find(r=>r.inView!==false)!;
  expect(retired.filter(r=>r.t<first.t).length,'asked to make way before').toBeGreaterThan(1);
  expect(first.t).toBeGreaterThan(40);
  expect(first.t).toBeLessThan(45);
  expect(first.id,'the one just ahead').toBe('traffic-1');
},60_000);
