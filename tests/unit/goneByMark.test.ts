import {expect,it} from 'vitest';
import {ownWays} from '../../src/actors/ownWays';
import {metresToMeet,samples} from '../../src/decision/gap';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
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

for(const [id,challenge,where] of [['pembroke-dock-3','military-right','Pembroke Dock 3, Military Road: 7 m in front of its nose'],['grantham-somerby-3','belton-lane-lights','Grantham 3, the Belton Lane lights'],['knaresborough-2','chain-lane-mini','Knaresborough 2, Chain Lane']] as const)
  it(`a car coming on towards the learner's has gone by once it is past it, not as it leaves its way (${where}, and "nothing more was coming")`,async()=>{
    const authored=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!,route=withStops(place,authored,path),c=route.challenges.find(q=>q.id===challenge)!;
    const clear=c.place['clear']!,who=clear.when!.actor;
    const ways=new Map(ownWays(place,route.actors.map(a=>({body:a.kind==='pedestrian'?'pedestrian' as const:'car' as const,path:a.path.map(p=>({x:p.x,z:p.z}))}))).map((w,i)=>[route.actors[i]!.id,w.path]));
    const scene={actor:(q:string)=>({path:ways.get(q)??[]}),car:()=>({x:path[0]!.x,z:path[0]!.z,heading:0,speed:0,steerAngle:0}),setSignal(){},say(){},freeze(){}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {mark(p:StagePlace):number};
    const way=samples(ways.get(who)!,0,Infinity),off=(m:number)=>{const p=way[Math.min(way.length-1,Math.round(m))]!;return Math.hypot(p.x-clear.pause.at.x,p.z-clear.pause.at.z)},mark=runner.mark(clear);
    expect(off(mark+2),'metres off 2 m further on, and now').toBeGreaterThan(off(mark));
    expect(off(mark-1),'and it was nearer just before').toBeLessThan(off(mark));
  },60_000);
