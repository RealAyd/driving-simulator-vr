import {expect,it} from 'vitest';
import {decisionPath,junctionDiscs} from '../../src/decision/plan';
import {withStops} from '../../src/decision/stopLines';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {Line} from '../../src/test/drivable';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {loadScene} from './decisionDrive';

/**
 * The first scenario of a set practised by itself started where the whole drive does, up to 3 km off: minutes on the road before its
 * question came, or never, in the traffic on the way (Haddington 1, Lydgait; Chelmsford 4, 1.2 km).
 */
it('the first scenario practised by itself starts a little before it, as any other does; a whole drive where the set starts',async()=>{
  for(const [id,far] of [['haddington-1',true],['chelmsford-4',true],['birmingham-south-yardley-1',false]] as const){
    const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!,route=withStops(place,written,path),line=new Line(path),still=()=>{};
    let at={x:0,z:0,heading:0};
    const scene={car:()=>({...at,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>[],setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene),s=(runner as unknown as {s(p:object):number}).s.bind(runner),told=s(route.challenges[0]!.instructAt);
    const whole=runner.startPose(),alone=runner.startPose(0);
    expect(Math.hypot(whole.x-route.start.x,whole.z-route.start.z),id).toBeLessThan(5);
    if(!far){expect(told,id).toBeLessThan(90);expect(alone,id).toEqual(whole);continue}
    expect(told,id).toBeGreaterThan(150);
    // (30 m before it, or a little further back, where the car stands straight and clear.)
    const from=[30,32,34,36,38,40,42,44,46,48,50,52,54,56,58,60].map(back=>line.at(told-back));
    expect(Math.min(...from.map(q=>Math.hypot(alone.x-q.x,alone.z-q.z))),id).toBeLessThan(2);
    // And it goes on from there, not from the start of its way.
    at=alone;runner.begin(0);
    expect(runner.way()!.s,id).toBeGreaterThan(told-62);
  }
},60_000);

it('nor does any start on a roundabout, in a junction or just short of a bend; moving off starts at the kerb (Gillingham 3, Ipswich 1, Brentwood 1 and 3)',async()=>{
  for(const [id,which] of [['gillingham-3',0],['ipswich-1',0],['brentwood-3','hunter-zebra'],['brentwood-1','rose-valley-pull-up']] as const){
    const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!,route=withStops(place,written,path),still=()=>{},discs=junctionDiscs(place);
    const k=typeof which==='number'?which:route.challenges.findIndex(c=>c.id===which),line=new Line(path);
    const scene={car:()=>({x:0,z:0,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,traffic:()=>[],junctions:()=>discs,setSignal:still,say:still,freeze:still,paused:still,finished:still,holdLights:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene),s=(runner as unknown as {s(p:object):number}).s.bind(runner),alone=runner.startPose(k),told=s(route.challenges[k]!.instructAt),before=line.at(told-30);
    const inOne=(p:{x:number;z:number})=>discs.some(j=>Math.hypot(j.x-p.x,j.z-p.z)<j.radius);
    // (Where it would be, 30 m before: in one.)
    expect(inOne(before),`${id} ${which}`).toBe(true);
    expect(inOne(alone),`${id} ${which}`).toBe(false);
    // (And not far back.)
    expect([...Array(111).keys()].some(back=>{const q=line.at(told-30-back);return Math.hypot(q.x-alone.x,q.z-alone.z)<2}),`${id} ${which}`).toBe(true);
    for(const [n,c] of route.challenges.entries())if(/^moving off/i.test(c.title)){const p=runner.startPose(n),q=line.at(s(c.instructAt));expect(Math.hypot(p.x-q.x,p.z-q.z),`${id} ${c.id}`).toBeLessThan(10)}
  }
},120_000);
