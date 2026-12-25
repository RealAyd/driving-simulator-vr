import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{};
/** Drives a route along `path`, its road users as `actors` say they are, until a question of `stage` is asked. */
function drive(route:DecisionRoute,path:P[],actors:Record<string,unknown>,stage:string,seconds=60,traffic:(car:VehicleState,t:number)=>unknown[]=()=>[]){
  const h=Math.atan2(path[1]!.x-path[0]!.x,-(path[1]!.z-path[0]!.z));
  let car:VehicleState={position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:h,speed:0,steerAngle:0},asked=false,t=0;
  let runner:DecisionRunner;
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:(id:string)=>actors[id],setSignal:still,say:still,freeze:still,finished:still,
    traffic:()=>traffic(car,t),
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true}} as unknown as RunnerScene;
  runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<seconds&&!asked;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
  return {asked,t,z:car.position.z};
}
const line=(a:P,b:P,n:number):P[]=>Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}));

describe('road users a question is about',()=>{
  for(const [where,beyond] of [['Derby 2, Blue Peter Island',5.5],['Boston 1, Market Place',3.6]] as const)it(`someone walking across just beyond the line does not keep the car short of it (${where}: the question never came)`,()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[clear.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'island-pedestrian',at:at(-20),delay:0}]}]};
    const walker={started:true,present:true,travelled:3,path:[{x:4,z:-100-beyond},{x:-4,z:-100-beyond}],pose:{position:{x:1,y:0,z:-100-beyond},heading:0},setTiming:still,reset:still};
    expect(drive(route,line(at(0),at(-400),40),{'island-pedestrian':walker},clear.id)).toMatchObject({asked:true});
  });

  it('"go" is not asked with a car right across in front, up to 12 s of it (Aylesbury 2, the Thame Road roundabout: 9 s, asked at 6)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='aylesbury-2')!,first=from.challenges.find(c=>c.id==='thame-roundabout')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{when:_,...place}=first.place[clear.id]!;
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[]}]};
    let stopped=Infinity;
    // (A stream of cars from the right for 9 s from when the car has stopped.)
    const crossing=(car:VehicleState,now:number)=>{
      if(car.position.z<-90&&car.speed<.05)stopped=Math.min(stopped,now);
      return stopped===Infinity||now-stopped>9?[]:[{id:'traffic-1',x:6,z:car.position.z-6,heading:-Math.PI/2,speed:6,halfWidth:.95,halfLength:2.2,goingBy:true}];
    };
    const {asked,t}=drive(route,line(at(0),at(-400),40),{},clear.id,60,crossing);
    expect(asked).toBe(true);
    expect(t-stopped).toBeGreaterThan(8.9);
  });

  it('the second car waited for at a line comes when the first has gone by (Isleworth 1, Fleming Way: both came at once)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='isleworth-fleming-way-1')!,c=from.challenges[0]!,due:Record<string,number>={};
    const user=(id:string,mark:P)=>{
      const def=from.actors.find(a=>a.id===id)!;
      let to=0,best=Infinity,s=0;
      def.path.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-def.path[i-1]!.x,p.z-def.path[i-1]!.z);const d=Math.hypot(p.x-mark.x,p.z-mark.z);if(d<best){best=d;to=s}});
      return {started:false,present:true,travelled:0,path:def.path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(at:number)=>{due[id]=(to-at)/def.speed}};
    };
    const start={x:from.start.x,z:from.start.z},stop=c.place['line']!.pause.at;
    drive({...from,start:{...start,headingDeg:0},challenges:[c]},[...line(start,c.instructAt,6),...line(c.instructAt,stop,6).slice(1)],
      {'worton-car':user('worton-car',c.place['line']!.when!.at),'blue-car':user('blue-car',c.place['left']!.when!.at)},'line',25);
    const delay=(id:string)=>c.starts.find(s=>s.actor===id)!.delay;
    expect(due['blue-car']!+delay('blue-car')-due['worton-car']!-delay('worton-car')).toBeGreaterThan(4);
  });
});
