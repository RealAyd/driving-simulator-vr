import {expect,it} from 'vitest';
import {loadScene} from './decisionDrive';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import {decisionPath} from '../../src/decision/plan';
import {DecisionRunner,type RunnerActor} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

// Oban 1, Lynn Road: on a narrow street one car after another held the learner's, each a few seconds, and every way out
// (waving it on, backing, taking it off the road) was counted for each in turn from nothing: it stood there for 527 s.
it('a stand counts from when the car stopped, whoever holds it from one moment to the next',async()=>{
  const {place,keepClear}=await loadScene(BRENTWOOD_ROUTE_1),path=decisionPath(place,BRENTWOOD_ROUTE_1,keepClear)!;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0;
  const retired:Array<{id:string;t:number}>=[],waved=new Set<string>();
  const actor={pose:{position:{x:1e5,z:1e5}},started:false,travelled:0,path:[{x:1e5,z:1e5},{x:1e5+9,z:1e5}],setTiming:()=>{},reset:()=>{}} as unknown as RunnerActor;
  let at={x:0,z:0,heading:0};
  const runner=new DecisionRunner(BRENTWOOD_ROUTE_1,path,LEARNER_CAR,{
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    actor:()=>actor,setSignal:()=>{},say:()=>{},freeze:()=>{},paused:()=>{},finished:()=>{},
    // (Another one there every 5 s, face to face with the car, waiting for it.)
    traffic:()=>[{id:`traffic-${Math.floor(t/5)}`,...at,speed:0,halfWidth:.95,halfLength:2.2,why:'learner'}],
    waveOn:id=>{waved.add(id)},retire:id=>{retired.push({id,t})}
  });
  const start=runner.startPose(2);
  car={position:{x:start.x,y:0,z:start.z},heading:start.heading,speed:0,steerAngle:0};
  runner.begin(2);
  at={x:start.x+Math.sin(start.heading)*8,z:start.z-Math.cos(start.heading)*8,heading:start.heading+Math.PI};
  for(;t<60;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
  expect(waved.size).toBeGreaterThan(1);
  expect(retired.length).toBeGreaterThan(0);
  expect(retired[0]!.t).toBeLessThan(35);
},60_000);
