import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {asDriven,loadScene} from './decisionDrive';

/**
 * Knaresborough 1, York Road left into Wetherby Road (as traced): a turn so tight that the car goes round it .9 m wide of its way, at full lock. A car had
 * just stopped beside it, 1.5 m clear of that way; and the learner's car, which looked along its way only, touched it at 3.5 m/s.
 */
describe('the car off its way in a tight turn',()=>{
  const RAD=Math.PI/180;
  /** What the pedals do there, with a car standing at `x`, `z`. */
  const pedals=async(x:number,z:number,pose={x:-758.7,z:-299.7,heading:156*RAD})=>{
    const authored=ALL_ROUTES.find(r=>r.id==='knaresborough-1')!,route=await asDriven(authored),{place,keepClear}=await loadScene(authored),path=decisionPath(place,route,keepClear)!,still=()=>{};
    const near=path.findIndex(p=>Math.hypot(p.x+741,p.z+305.8)<3),way=path.slice(near,near+60) as Vec2[],end=way.at(-1)!,back=way.at(-3)!,first=route.challenges[0]!;
    const far={...first,instructAt:back,endAt:end,quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,lights:undefined,pause:{kind:'stop' as const,at:back}}]))};
    const start=way[0]!,on=way[1]!,test={...route,start:{...start,headingDeg:Math.atan2(on.x-start.x,start.z-on.z)/RAD},challenges:[far],actors:[],clear:undefined,shifts:undefined} as unknown as typeof route;
    let car={x:start.x,z:start.z,heading:Math.atan2(on.x-start.x,start.z-on.z),speed:3,steerAngle:0};
    const scene={car:()=>car,actor:()=>undefined,signals:()=>[],traffic:()=>[{id:'stopped',x,z,heading:311*RAD,speed:0,halfWidth:.9,halfLength:2.2,why:'lights'}],
      holdLights:still,setSignal:still,say:still,freeze:still,paused:still,finished:still,retire:still,waveOn:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(test,way,LEARNER_CAR,scene);
    runner.begin(null);runner.controls();
    // (Along its way as far as there, so that it knows where on it it is.)
    for(const p of way){if(Math.hypot(p.x-pose.x,p.z-pose.z)<1.4)break;car={...car,x:p.x,z:p.z};runner.controls()}
    car={...pose,speed:3.4,steerAngle:-.6};runner.controls();
    return {...runner.controls(),by:runner.heldBy};
  };
  it('stops for one standing where its own body would come, not its way alone',async()=>{
    expect(await pedals(-756.6,-294.4)).toMatchObject({throttle:0,by:'traffic stopped'});
  },60_000);
  it('goes on by one that stands clear of both',async()=>{
    expect((await pedals(-752.6,-291)).by).not.toBe('traffic stopped');
  },60_000);
});
