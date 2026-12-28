import {expect,it} from 'vitest';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';

const still=()=>{},at=(z:number)=>({x:0,z});
/** The learner's car held by one across its way who waits for the second car queued behind it: who is told to go, and how, in the first 30 s stood. */
function told(watched?:(id:string)=>boolean){
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-300)}}},instructAt:at(-250),endAt:at(-350),quiet:[],starts:[]}]};
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0,stood=0;
  const asked:Array<[string,boolean]>=[],behind=(id:string,back:number,why:string)=>({id,x:0,z:car.position.z+back,heading:0,speed:0,halfWidth:.9,halfLength:2.2,why});
  const scene={traffic:()=>[{id:'across',x:0,z:-90,heading:Math.PI/2,speed:0,halfWidth:.95,halfLength:2.2,why:'waiting for second'},behind('first',7,'learner'),behind('second',14,'behind first'),behind('third',21,'behind second')],
    retire:(id:string,inView:boolean)=>asked.push([id,inView]),...(watched?{watched}:{}),waveOn:still,actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:41},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<90&&stood<30;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();if(car.speed<.05&&t>5)stood+=1/60}
  return asked;
}
// Gosforth 1: the learner stood 47 s for one that waited for the second car queued behind them.
it('the one waited for in the queue behind the learner goes, and those after it, where the learner sees none of them',()=>{
  expect(told(()=>false).filter(([,gone])=>gone).map(([id])=>id)).toEqual(['second','third']);
});
it('where the learner sees them, it is only asked to make way',()=>{
  expect(told(()=>true)).toEqual([['second',false]]);
  expect(told(),'nor where nobody can say').toEqual([['second',false]]);
});
