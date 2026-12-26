import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,nearer,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

it('the car drives on past a bus it has met, its tail still beside it (Hinckley 1, Rugby Road: each waited for the other for 48 s)',()=>{
  const path=Array.from({length:800},(_,i)=>({x:0,z:-i/4}));
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,far={x:0,z:-150},first=from.challenges[0]!;
  const route={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,starts:[],quiet:[],instructAt:{x:0,z:-140},endAt:{x:0,z:-155},place:Object.fromEntries(first.stages.map(s=>[s.id,{...first.place[s.id]!,when:undefined,pause:{kind:'stop',at:far}}]))}]} as unknown as typeof from;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},close=false;
  const none=()=>{};
  // As they stood there: the bus coming the other way, turning off, its middle 5.7 m behind the car's and 3.35 m to its right.
  const bus={id:'traffic-0',x:3.35,z:5.74,heading:2.99,speed:0,halfWidth:1.27,halfLength:5.75,why:'learner'};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[bus],retire:none,waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<15;t+=1/60){
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    close||=nearer({x:car.position.x,z:car.position.z,heading:car.heading,halfWidth:.9,halfLength:2.15},bus,.1);
  }
  expect(car.position.z).toBeLessThan(-20);
  expect(close).toBe(false);
});
