import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {Line} from '../../src/test/drivable';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

/** Pulling up or moving off practised by itself: the car never leaves the kerb without a look round, or comes to it without a signal. */
it('a pull-up practised by itself ends at the kerb, and moving off starts there',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='barnet-london-1')!,{place}=await loadScene(route),path=decisionPath(place,route,[])!,line=new Line(path),still=()=>{};
  let s=0,ended=false;
  const scene={car:()=>({...line.at(s),heading:0,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:still,say:still,freeze:still,paused:still,finished:()=>{ended=true},holdLights:still} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {phase:string;stage:string;s(p:object):number;assist:{placedAt(s:number):void};startPose(k:number):{x:number;z:number};begin(k:number):void;submit(a:readonly string[]):void;continue():void;update():void};
  const k=route.challenges.findIndex(c=>c.selfCancel===false),up=route.challenges[k]!,last=up.stages.at(-1)!,off=route.challenges[k+1]!;
  const kerb=line.at(runner.s(off.place[off.stages[0]!.id]!.pause.at)),from=runner.startPose(k+1);
  expect(Math.hypot(from.x-kerb.x,from.z-kerb.z)).toBeLessThan(.5);

  runner.begin(k);s=runner.s(up.endAt);runner.assist.placedAt(s);runner.stage=last.id;runner.phase='paused';
  runner.submit(last.accepted[0]!);runner.continue();
  expect(ended).toBe(false);
  runner.update();
  expect(ended).toBe(true);
},60_000);
