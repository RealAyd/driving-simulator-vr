import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{};
/** Drives a route along `path`, its road users as `actors` say they are, until a question of `stage` is asked. */
function drive(route:DecisionRoute,path:P[],actors:Record<string,unknown>,stage:string,seconds=60,traffic?:(t:number)=>object[]){
  const h=Math.atan2(path[1]!.x-path[0]!.x,-(path[1]!.z-path[0]!.z));
  let car:VehicleState={position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:h,speed:0,steerAngle:0},asked=false;
  let runner:DecisionRunner,t=0;
  const scene={...(traffic?{traffic:()=>traffic(t)}:{}),car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:(id:string)=>actors[id],setSignal:still,say:still,freeze:still,finished:still,
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true}} as unknown as RunnerScene;
  runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<seconds&&!asked;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
  return {asked,z:car.position.z,t};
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

  describe('the answer to go, with the road user it names gone by, comes',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,quiet=[{x:0,z:-120,radius:30}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'island-pedestrian',at:{x:-3,z:-106}}}},instructAt:at(-20),endAt:at(-150),quiet,starts:[{actor:'island-pedestrian',at:at(-20),delay:0}]}]};
    const gone={started:true,present:true,travelled:7,path:[{x:4,z:-106},{x:-4,z:-106}],pose:{position:{x:-3.5,y:0,z:-106},heading:-Math.PI/2},setTiming:still,reset:still};
    const asked=(traffic:(t:number)=>object[])=>drive(route,line(at(0),at(-400),40),{'island-pedestrian':gone},go.id,60,traffic);
    const car=(x:number,z:number,heading:number,speed:number)=>({id:'traffic-1',x,z,heading,speed,halfWidth:.9,halfLength:2.2,why:''});
    const none=asked(()=>[]);
    it('at once with everyday traffic driving away (Bletchley 1, Rickley Lane: 3 s for a car leaving, and the grey one was 20 m off by then)',()=>{
      expect(none.asked).toBe(true);
      expect(asked(()=>[car(0,-115,0,8)]).t).toBeLessThan(none.t+.1);
    });
    it('not with one coming towards the car, for a few seconds at most',()=>{
      const one=asked(()=>[car(3,-125,Math.PI,8)]);
      expect(one.asked).toBe(true);
      expect(one.t-none.t).toBeGreaterThan(5);
      expect(one.t-none.t).toBeLessThan(7);
    });
    it('not with one about to come across, however many come one behind another (Aberdeen South 1, the Wellington Road roundabout)',()=>{
      const one=asked(t=>t<none.t+12?[car(12,-106,-Math.PI/2,6)]:[]);
      expect(one.asked).toBe(true);
      expect(one.t-none.t).toBeGreaterThan(11);
      expect(asked(()=>[car(12,-106,-Math.PI/2,6)]).asked,'nor for ever').toBe(true);
    });
  });

  it('someone held at their point, and the car stopped a little short of its line for them: neither waits for the other for good (Chichester 2, the Oving Road lights)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='chichester-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='oving-lights')!,at=(z:number)=>({x:0,z});
    const clear=first.stages.at(-1)!,{lights:__,...place}=first.place[clear.id]!,def=from.actors.find(a=>a.id==='oving-pedestrian')!;
    const path=[{x:4,z:-101},{x:-4,z:-101}],walker={started:true,present:true,travelled:3.6,pace:null as number|null,path,pose:{position:{x:.4,y:0,z:-101},heading:0},setTiming:still,reset:still};
    const route:DecisionRoute={...from,actors:[{...def,path}],start:{x:0,z:0,headingDeg:0},shifts:[],challenges:[{...first,stages:[clear],place:{[clear.id]:{...place,when:{actor:def.id,at:{x:-.3,z:-101}},pause:{kind:'stop',at:at(-100)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[]}]};
    let was=0;
    const walks=(now:number)=>{walker.travelled=Math.min(8,walker.travelled+def.speed*(walker.pace===null?1:walker.pace/def.speed)*(now-was));walker.pose.position.x=4-walker.travelled;was=now;return []};
    const run=drive(route,line(at(0),at(-400),40),{[def.id]:walker},clear.id,60,walks);
    expect(run.z).toBeGreaterThan(-98);
    expect(run.asked).toBe(true);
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
