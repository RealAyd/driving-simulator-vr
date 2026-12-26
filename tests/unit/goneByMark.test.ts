import {expect,it} from 'vitest';
import {ownWays} from '../../src/actors/ownWays';
import {metresToMeet,samples} from '../../src/decision/gap';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {StagePlace} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

it('the learner is asked about a car that has gone by once it is no longer coming their way (Bishopbriggs 1, Crosshill Road: still beside it on the roundabout)',async()=>{
  const route=ALL_ROUTES.find(r=>r.id==='bishopbriggs-1')!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!;
  const a=route.actors.find(x=>x.id==='crosshill-turn-round-car')!,way=ownWays(place,[{body:'car',path:a.path.map(p=>({x:p.x,z:p.z}))}])[0]!.path;
  const scene={actor:()=>({path:way}),car:()=>({x:path[0]!.x,z:path[0]!.z,heading:0,speed:0,steerAngle:0}),setSignal(){},say(){},freeze(){}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {mark(p:StagePlace):number;s(p:{x:number;z:number}):number};
  const clear=route.challenges.find(c=>c.id==='crosshill-turn-round')!.place['clear']!,s=runner.s(clear.pause.at);
  expect(metresToMeet(samples(path,s,s+20),way,runner.mark(clear))).toBeNull();
},60_000);
