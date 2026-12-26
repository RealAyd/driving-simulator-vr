import {describe,expect,it} from 'vitest';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

// Durham 3, St John's Road: with no question at the give way line, the car came out in front of one 28 m off at 10.7 m/s.
describe('a give way line that no question is about',()=>{
  /** North up a side road to a main road at z -100, then left (west) along it. Cars come from the right, `gaps` metres apart, the first
   * `first` metres off as the car sets off. When it was over the line, how near any was then along the road, and how near any came. */
  const out=(first:number,gaps:number,count:number,lines:number[],question=false,stands?:{x:number;z:number;until:number})=>{
    const from=ALL_ROUTES[0]!,c=from.challenges[0]!,far={x:-600,z:-101.5};
    const place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,question?{pause:{kind:'stop' as const,at:{x:0,z:-94.5}},state:'',frame:v.frame}:{...v,pause:{...v.pause,at:far}}]));
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],shifts:[],challenges:[{...c,place,instructAt:question?{x:0,z:-40}:far,endAt:question?{x:-50,z:-101.5}:{x:-650,z:-101.5},quiet:[],starts:[]}]};
    const bend=Array.from({length:7},(_,i)=>{const a=i/6*Math.PI/2;return {x:-6*(1-Math.cos(a)),z:-95.5-6*Math.sin(a)}});
    const path=[...Array.from({length:10},(_,i)=>({x:0,z:-i*10})),...bend,...Array.from({length:70},(_,i)=>({x:-10-i*10,z:-101.5}))];
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0;
    const cars=()=>Array.from({length:count},(_,i)=>({id:`traffic-${i}`,x:first+i*gaps-10*t,z:-101.5,heading:-Math.PI/2,speed:10})).concat(stands&&t<stands.until?[{id:'stands',x:stands.x,z:stands.z,heading:-Math.PI/2,speed:0}]:[]),still=()=>{},asked:string[]=[],answers:string[][]=[];
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:(p:{stage:{id:string;accepted:string[][]}}|null)=>{if(p){asked.push(p.stage.id);answers.push(p.stage.accepted[0]!)}},finished:still,traffic:cars} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,path,LEARNER_CAR,scene,[],lines);
    runner.begin(null);
    let over=NaN,next=Infinity,answered=0,last=0;const held=new Set<string>();
    for(;t<60&&car.position.x>-60;t+=1/60){
      while(answers.length){runner.submit(answers.pop()!);runner.continue();answered++;last=t}
      car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
      if(answered&&Number.isNaN(over))held.add(runner.heldBy.split(' (')[0]!);
      if(Number.isNaN(over)&&car.position.z-2.05<-98.5){over=t;next=Math.min(...cars().filter(q=>q.x>-2).map(q=>q.x))}
    }
    return {over,next,asked,held,last,stages:c.stages.map(x=>x.id)};
  };
  it('is waited at while someone comes along the road it goes out on to',()=>{
    const free=out(9999,1,1,[98]);
    expect(free.over).toBeGreaterThan(0);
    // One that would be there just as the car came out; and three, one after another.
    for(const count of [1,3]){
      const r=out(free.over*10+15,25,count,[98]);
      expect(r.over,`${count}: it goes`).toBeGreaterThan(free.over+.5);
      expect(r.next,`${count}: the next one`).toBeGreaterThan(36);
    }
  });
  it('is gone over in a gap long enough, not once nobody at all is in sight',()=>{
    expect(out(9999,1,1,[98]).over).toBeLessThan(25);
    const r=out(150,75,12,[98]);
    expect(r.over).toBeLessThan(40);
    expect(r.next).toBeGreaterThan(25);
  });
  it('is not gone over with one standing just past it, where the car would stand behind it out on the road',()=>{
    const free=out(9999,1,1,[98]).over,until=free+12;
    expect(out(9999,1,1,[98],false,{x:-9,z:-101.5,until}).over).toBeGreaterThan(until);
    expect(out(9999,1,1,[98],false,{x:-9,z:-101.5,until:999}).over,'not for good').toBeLessThan(free+30);
  });
  it('does not hold the car for good, however many come',()=>{
    const r=out(60,30,200,[98]),free=out(9999,1,1,[98]);
    expect(r.over).toBeGreaterThan(free.over+10);
    expect(r.over).toBeLessThan(free.over+30);
  });
  it('is a question\'s own where one stops the car there: asked once, and no second wait after the answer',()=>{
    for(const lines of [[],[98]]){
      const r=out(300,30,200,lines,true);
      expect(r.asked).toEqual(r.stages);
      expect(r.held.has('line')||r.held.has('junction busy')).toBe(false);
      expect(r.over-r.last).toBeLessThan(6);
    }
  });
});
