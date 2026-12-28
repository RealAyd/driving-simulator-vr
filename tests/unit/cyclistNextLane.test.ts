import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';

// Loughborough 1, Ward's End (as traced): three lanes that come together at the junction. The car, in the right-hand one, sped up to 10.5 m/s
// to pass a cyclist in the left-hand one, and the two came to the same spot: they stood .24 m apart.
describe('a cyclist ahead in the next lane',()=>{
  const at=(x:number,z:number):Vec2=>({x,z}),RAD=Math.PI/180;
  const path=[at(-75.26,208.52),at(-62.44,191.19),at(-51.61,176.47),at(-42.61,164.85),at(-40.63,162.06),at(-38.72,158.88),at(-36.54,156.33),at(-31.08,154),at(-10,147)];
  const joins=[at(-57.41,180.06),at(-52.46,172.33),at(-47.07,164.62),at(-44.7,162.15),at(-41.88,160.23),at(-40.04,158.79),at(-38.2,156.17),at(-35.94,151.76)];
  /** What the pedals do, the cyclist's way as given. */
  const pedals=(way:readonly Vec2[])=>{
    const real=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,first=real.challenges[0]!,still=()=>{};
    const far={...first,instructAt:at(-14,148.4),endAt:at(-10,147),quietUntil:undefined,lights:undefined,starts:[],place:Object.fromEntries(first.stages.map(q=>[q.id,{...first.place[q.id]!,when:undefined,pause:{kind:'stop' as const,at:at(-12,147.7)}}]))};
    const route={...real,start:{...path[0]!,headingDeg:37},challenges:[far],actors:[]} as unknown as typeof real;
    const scene={car:()=>({x:-62.44,z:191.19,heading:37*RAD,speed:8.5,steerAngle:0}),actor:()=>undefined,signals:()=>[],
      traffic:()=>[{id:'cycle',x:-57.41,z:180.06,heading:33*RAD,speed:5.73,halfWidth:.3,halfLength:.9}],trafficWay:()=>way,
      holdLights:still,setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
    runner.begin(null);runner.controls();
    return {...runner.controls(),by:runner.heldBy};
  };
  it('is stayed behind where its way comes into the car\'s',()=>{
    expect(pedals(joins)).toMatchObject({throttle:0,by:'traffic cycle'});
  });
  it('is stayed behind where the car\'s way runs between two points of its way (6 m apart where a road parts in two: Hendon 4, Watford Way)',()=>{
    const gap=[...joins.slice(0,2),at(-47.2,167.2),at(-37.2,163),at(-33,158)];
    // (No point of it near the car's way, but the line between two of them crosses it.)
    expect(Math.min(...gap.flatMap(g=>path.slice(1).flatMap((p,i)=>[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].map(k=>Math.hypot(path[i]!.x+(p.x-path[i]!.x)*k-g.x,path[i]!.z+(p.z-path[i]!.z)*k-g.z)))))).toBeGreaterThan(1.6);
    expect(pedals(gap)).toMatchObject({throttle:0,by:'traffic cycle'});
  });
  it('is passed where its lane goes on beside the car\'s',()=>{
    expect(pedals(path.slice(1).map(p=>at(p.x-2.6,p.z-1.9))).throttle).toBeGreaterThan(0);
  });
});
