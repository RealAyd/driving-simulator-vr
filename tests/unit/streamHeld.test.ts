import {expect,it} from 'vitest';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';

const still=()=>{},at=(z:number)=>({x:0,z});
/** The learner's car held at a spot by whoever `who` says stands across its way, so many seconds: the circles kept clear then, and where it stands. */
function held(who:(t:number)=>string,seconds:number){
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-300)}}},instructAt:at(-250),endAt:at(-350),quiet:[],starts:[]}]};
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0,stood=0;
  const scene={traffic:()=>[{id:who(t),x:0,z:-90,heading:Math.PI/2,speed:2,halfWidth:.95,halfLength:2.2,why:''}],retire:still,waveOn:still,actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:41},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<90&&stood<seconds;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();if(car.speed<.05&&t>5)stood+=1/60}
  expect(car.position.z,'it stands short of them').toBeGreaterThan(-90);
  return runner.keepClear().some(z=>Math.hypot(z.x-car.position.x,z.z-car.position.z)<z.radius);
}
// Shrewsbury 1, a mini-roundabout: everyday cars went by in front of it one after another for 65 s, the next ones never asked to wait.
it('held long by one everyday car after another, the next ones wait for it',()=>{
  const stream=(t:number)=>`traffic-${Math.floor(t/3)}`;
  expect(held(stream,20)).toBe(true);
  expect(held(stream,8),'not at once').toBe(false);
  expect(held(()=>'traffic-1',20),'nor for one alone').toBe(false);
});
