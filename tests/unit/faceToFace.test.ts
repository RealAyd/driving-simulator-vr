import {expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

it('face to face with one that never moves, the car backs to make room and comes up again, and not for good (Norwich Peachman Way 1 and Atherton 2: the drive never ended)',()=>{
  type P={x:number;z:number};
  const path:P[]=Array.from({length:41},(_,i)=>({x:0,z:-10*i})),still=()=>{},from=DECISION_ROUTES[0]!,c=from.challenges[0]!,stage=c.stages.at(-1)!,{when:_w,lights:_l,...place}=c.place[stage.id]!,{lights:_c,...plain}=c;
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...plain,stages:[stage],place:{[stage.id]:{...place,pause:{kind:'stop',at:{x:0,z:-300}}}},instructAt:{x:0,z:-280},endAt:{x:0,z:-340},quiet:[],starts:[]}]};
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},there=true,backed=0,t=0;
  // (It waits for the car while that is near, and for the junction kept clear when it is not: neither says it is stuck.)
  const gap=()=>car.position.z+100,other=()=>({id:'traffic-1',x:.6,z:-100,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why:gap()<9?'learner (creeping past)':'junction kept clear'});
  const scene={traffic:()=>there?[other()]:[],waveOn:still,retire:()=>{there=false},actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  let back=false;
  for(;t<240&&there;t+=1/60){
    const controls=runner.controls();
    if(controls.reverse&&!back)backed++;
    back=!!controls.reverse;
    car=stepVehicle(car,controls,LEARNER_CAR,1/60);runner.update();
  }
  expect(backed,'made room first').toBeGreaterThan(0);
  expect(there,'and gone then').toBe(false);
  expect(t).toBeLessThan(90);
});
