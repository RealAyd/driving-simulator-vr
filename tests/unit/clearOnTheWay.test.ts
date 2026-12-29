import {expect,it} from 'vitest';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {readSet} from '../../src/decision/sets/form';
import {writeSet} from '../../src/decision/sets/build';

const still=()=>{},at=(z:number)=>({x:0,z});
// Belvedere 1, Upper Abbey Road: a bus at the line stood with its nose where the car turns in, and each waited for the other. Kept clear by a long
// `quietUntil` of the challenge before, Skip ahead no longer went on past it.
it('everyday traffic keeps out of a route\'s own circle from one point of the way to the other, and Skip ahead still goes on past it',()=>{
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
  const circle={x:20,z:-300,radius:16};
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],clear:[{...circle,from:at(-200),to:at(-310)}],
    challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-900)}}},instructAt:at(-850),endAt:at(-950),quiet:[],starts:[]}]};
  let z=0;
  const scene={traffic:()=>[],retire:still,waveOn:still,actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still,car:()=>({x:0,z,heading:0,speed:8,steerAngle:0})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:111},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  const kept=(to:number)=>{while(z>to){z=Math.max(to,z-2);runner.update()}return runner.keepClear().some(k=>k.x===circle.x&&k.z===circle.z&&k.radius===circle.radius)};
  expect(kept(-190),'not yet').toBe(false);
  expect(kept(-250),'on the way to it').toBe(true);
  expect(runner.skipTo,'Skip ahead').toBeGreaterThan(400);
  expect(kept(-320),'past it').toBe(false);
});
// Livingston 5: cars stood in the yard of the test centre, a dead end, and the drive ended 10 to 12 m short behind them. A circle there was never looked at.
it('and on the way back to the test centre too, the last question done',()=>{
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!;
  const circle={x:20,z:-300,radius:16};
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],clear:[{...circle,from:at(-200),to:at(-310)}],
    challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'moving',at:at(-60)}}},instructAt:at(-30),endAt:at(-100),quiet:[],starts:[]}]};
  let z=0,answered=0;
  const scene={traffic:()=>[],retire:still,waveOn:still,actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still,car:()=>({x:0,z,heading:0,speed:8,steerAngle:0})} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:111},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  const kept=(to:number)=>{while(z>to){z=Math.max(to,z-2);runner.update();if(runner.state==='paused'){answered++;runner.submit(go.accepted[0]!);runner.continue()}}return runner.keepClear().some(k=>k.x===circle.x&&k.z===circle.z&&k.radius===circle.radius)};
  expect(kept(-190),'not yet').toBe(false);
  expect(answered,'the only question, done').toBe(1);
  expect(kept(-250),'on the way to it').toBe(true);
  expect(kept(-320),'past it').toBe(false);
});
it('is kept as a route is written to its file and read again',()=>{
  const route=ALL_ROUTES.find(r=>r.id==='belvedere-london-1')!;
  expect(route.clear).toHaveLength(1);
  expect(readSet(writeSet(route,()=>({})),()=>[]).clear).toEqual(route.clear);
});
