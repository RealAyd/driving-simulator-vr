import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{};
/** Drives a route along `path`, its road users as `actors` say they are, until a question of `stage` is asked. */
function drive(route:DecisionRoute,path:P[],actors:Record<string,unknown>,stage:string,seconds=60){
  const h=Math.atan2(path[1]!.x-path[0]!.x,-(path[1]!.z-path[0]!.z));
  let car:VehicleState={position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:h,speed:0,steerAngle:0},asked=false;
  let runner:DecisionRunner;
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:(id:string)=>actors[id],setSignal:still,say:still,freeze:still,finished:still,
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true}} as unknown as RunnerScene;
  runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<seconds&&!asked;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
  return {asked,z:car.position.z};
}
const line=(a:P,b:P,n:number):P[]=>Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}));

describe('road users a question is about',()=>{
  it('someone walking across just beyond the line does not keep the car short of it (Derby 2, Blue Peter Island: the question never came)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[clear.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'island-pedestrian',at:at(-20),delay:0}]}]};
    const walker={started:true,present:true,travelled:3,path:[{x:4,z:-105.5},{x:-4,z:-105.5}],pose:{position:{x:1,y:0,z:-105.5},heading:0},setTiming:still,reset:still};
    expect(drive(route,line(at(0),at(-400),40),{'island-pedestrian':walker},clear.id)).toMatchObject({asked:true});
  });
});
