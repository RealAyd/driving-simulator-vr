import {expect,it} from 'vitest';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {DecisionRunner,type RunnerActor,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';

const still=()=>{},at=(z:number)=>({x:0,z});
// Paisley 1, Griffin Avenue, and East Kilbride 1, West Mains Road: pressed in the wrong second, Skip ahead put the learner's car down inside the
// scenario's own car, still going round.
it('Skip ahead puts the car nowhere one of the scenario\'s own road users is, or comes by as it sets off',()=>{
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
  const own=from.actors[0]!;
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{...own,id:'own'}],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-900)}}},instructAt:at(-850),endAt:at(-950),quiet:[],starts:[]}]};
  let car:RunnerActor|undefined;
  const scene={traffic:()=>[],retire:still,waveOn:still,actor:()=>car,setSignal:still,say:still,freeze:still,finished:still,paused:still,car:()=>({x:0,z:0,heading:0,speed:8,steerAngle:0})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:111},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);runner.update();
  const there=runner.skipPose()!;
  expect(there).not.toBeNull();
  /** One going up or down a street `x` metres to the side, `on` metres short of (or past) where the car is put. */
  const one=(x:number,on:number,speed:number,dir:1|-1=1,present=true)=>{
    const path=[{x,z:there.z+dir*200},{x,z:there.z-dir*200}],travelled=200-on;
    car={path,travelled,speed,present,started:true,pose:{position:{x,z:there.z+dir*on}},size:{halfWidth:.9,halfLength:2.1},setTiming:still,reset:still};
    return runner.skipPose();
  };
  expect(one(0,0,8),'in it').toBeNull();
  expect(one(0,-9,0),'standing a little ahead').toBeNull();
  expect(one(0,20,10),'close behind, coming').toBeNull();
  expect(one(1,30,10,-1),'coming at it').toBeNull();
  expect(one(0,-30,10),'well on ahead').not.toBeNull();
  expect(one(3.2,20,10,-1),'the other way in its own lane').not.toBeNull();
  expect(one(0,0,8,1,false),'gone at its end').not.toBeNull();
  car=undefined;
  expect(runner.skipPose()).toEqual(there);
});
