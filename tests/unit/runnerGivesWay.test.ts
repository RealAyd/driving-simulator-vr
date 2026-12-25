import {describe,expect,it} from 'vitest';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

// Durham 3, St John's Road: with no question at the give way line, the car came out in front of one 28 m off at 10.7 m/s.
describe('a give way line that no question is about',()=>{
  /** North up a side road to a main road at z -100, then left (west) along it. Cars come from the right, `gaps` metres apart, the first
   * `first` metres off as the car sets off. When it was over the line, how near any was then along the road, and how near any came. */
  const out=(first:number,gaps:number,count:number,lines:number[])=>{
    const from=ALL_ROUTES[0]!,c=from.challenges[0]!,far={x:-600,z:-101.5};
    const place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:far}}]));
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,place,instructAt:far,endAt:{x:-650,z:-101.5},quiet:[],starts:[]}]};
    const bend=Array.from({length:7},(_,i)=>{const a=i/6*Math.PI/2;return {x:-6*(1-Math.cos(a)),z:-95.5-6*Math.sin(a)}});
    const path=[...Array.from({length:10},(_,i)=>({x:0,z:-i*10})),...bend,...Array.from({length:70},(_,i)=>({x:-10-i*10,z:-101.5}))];
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0;
    const cars=()=>Array.from({length:count},(_,i)=>({id:`traffic-${i}`,x:first+i*gaps-10*t,z:-101.5,heading:-Math.PI/2,speed:10})),still=()=>{};
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,traffic:cars} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene,[],lines);
    runner.begin(null);
    let over=NaN,next=Infinity;
    for(;t<60&&car.position.x>-60;t+=1/60){
      car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
      if(Number.isNaN(over)&&car.position.z-2.05<-98.5){over=t;next=Math.min(...cars().filter(q=>q.x>-2).map(q=>q.x))}
    }
    return {over,next};
  };
  it('is waited at while someone comes along the road it goes out on to',()=>{
    const free=out(9999,1,1,[98]);
    expect(free.over).toBeGreaterThan(0);
    // One that would be there just as the car came out; and three, one after another.
    for(const count of [1,3]){
      const r=out(free.over*10+15,25,count,[98]);
      expect(r.over,`${count}: it goes`).toBeGreaterThan(free.over+.5);
      expect(r.next,`${count}: the next one`).toBeGreaterThan(40);
    }
  });
  it('is gone over in a gap long enough, not once nobody at all is in sight',()=>{
    expect(out(9999,1,1,[98]).over).toBeLessThan(25);
    const r=out(150,75,12,[98]);
    expect(r.over).toBeLessThan(40);
    expect(r.next).toBeGreaterThan(25);
  });
});
