import {expect,it} from 'vitest';
import {ownWays} from '../../src/actors/ownWays';
import {metresToMeet,samples} from '../../src/decision/gap';
import {withPassedTraffic} from '../../src/decision/passing';
import {decisionPath,junctionDiscs} from '../../src/decision/plan';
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

it('one beside the learner\'s car already is not waited for any longer (Colchester 2, Weir Lane)',async()=>{
  const authored=ALL_ROUTES.find(r=>r.id==='colchester-2')!,{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!,route=withStops(place,authored,path);
  const clear=route.challenges.find(q=>q.id==='weir-right')!.place['clear']!,a=route.actors.find(q=>q.id===clear.when!.actor)!,way=ownWays(place,[{body:'car',path:a.path.map(p=>({x:p.x,z:p.z}))}])[0]!.path;
  const scene={actor:()=>({path:way}),car:()=>({x:path[0]!.x,z:path[0]!.z,heading:0,speed:0,steerAngle:0}),setSignal(){},say(){},freeze(){}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {mark(p:StagePlace):number};
  const at=samples(way,0,Infinity)[Math.round(runner.mark(clear))]!;
  expect(Math.hypot(at.x-clear.pause.at.x,at.z-clear.pause.at.z),'metres off, middle to middle').toBeLessThan(4.5);
},60_000);

for(const [id,challenge,where] of [['knaresborough-2','chain-lane-mini','Knaresborough 2, Chain Lane: 5 m short of it'],['bredbury-manchester-2','essex-mini','Bredbury 2, Essex Road: 7 m short']] as const)
  it(`a car from the left that goes first for being on the mini-roundabout already is on it when the question comes, and not yet in the learner's way (${where})`,async()=>{
    const authored=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!,route=withPassedTraffic(withStops(place,authored,path),()=>1,path);
    const wait=route.challenges.find(q=>q.id===challenge)!.place['approach']!,discs=junctionDiscs(place);
    const a=route.actors.find(q=>q.id===wait.when!.actor)!,way=ownWays(place,[{body:'car',path:a.path.map(p=>({x:p.x,z:p.z}))}])[0]!.path;
    const scene={actor:()=>({path:way}),junctions:()=>discs,car:()=>({x:path[0]!.x,z:path[0]!.z,heading:0,speed:0,steerAngle:0}),setSignal(){},say(){},freeze(){}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene) as unknown as {mark(p:StagePlace):number;s(p:{x:number;z:number}):number};
    const mark=runner.mark(wait),at=samples(way,0,Infinity)[Math.round(mark)]!,s=runner.s(wait.pause.at);
    // (Its front, 2.2 m ahead of its middle, over the edge.)
    expect(Math.min(...discs.map(j=>Math.hypot(j.x-at.x,j.z-at.z)-j.radius)),'metres from its middle to the edge').toBeLessThan(2.2);
    expect(metresToMeet(samples(path,s,s+20),way,mark),'metres it still has to the learner\'s way').toBeGreaterThan(.9);
    // (It is on its way as it was, only asked about later: hurried there, it ran into everyday traffic turning in to where it came from.)
    const paced=(runner as unknown as {pacedTo:Map<StagePlace,number>}).pacedTo.get(wait)!;
    expect(metresToMeet(samples(path,s,s+20),way,paced),'metres to go from where it is paced to').toBeGreaterThanOrEqual(Math.floor(a.speed*1.2));
  },60_000);
