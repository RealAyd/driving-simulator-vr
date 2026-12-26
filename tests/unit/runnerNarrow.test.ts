import {describe,expect,it} from 'vitest';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

// Norris Green 2, pattern 5: the car stood 92 s at a narrow place while those in it backed out for it, the next coming in each time.
describe('the learner\'s car waiting at a narrow place',()=>{
  /** North along a road, a narrow place from z -60 on with one always in it. When it was past the line. */
  const past=(speed:number,why:string)=>{
    const from=ALL_ROUTES[0]!,c=from.challenges[0]!,far={x:0,z:-600},still=()=>{};
    const place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:far}}]));
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,place,instructAt:far,endAt:{x:0,z:-650},quiet:[],starts:[]}]};
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0;
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,retire:still,waveOn:still,
      traffic:()=>[{id:'traffic-1',x:3,z:-95,heading:Math.PI,speed,why}],narrowStop:()=>car.position.z<-60?null:{at:60,who:'traffic-1'}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,Array.from({length:70},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
    runner.begin(null);
    for(;t<60&&car.position.z>-62;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
    return t;
  };
  it('goes in once it has stood there a while and nobody comes on: they back out for it',()=>{
    const t=past(0,'backing for learner');
    expect(t).toBeGreaterThan(18);
    expect(t).toBeLessThan(35);
  });
  it('waits for one that does come on',()=>expect(past(5,'')).toBeGreaterThan(45));
});
