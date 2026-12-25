import {describe,expect,it} from 'vitest';
import {PassingVehicle} from '../../src/actors/passingVehicle';
import type {PassingVehicleActorDef} from '../../src/contracts';
import {actorDefs} from '../../src/decision/actors';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{};
/** Drives a route along `path`, its road users as `actors` say they are, until a question of `stage` is asked. */
function drive(route:DecisionRoute,path:P[],actors:Record<string,unknown>,stage:string,seconds=60,traffic?:(t:number)=>object[],each?:(z:number)=>void){
  const h=Math.atan2(path[1]!.x-path[0]!.x,-(path[1]!.z-path[0]!.z));
  let car:VehicleState={position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:h,speed:0,steerAngle:0},asked=false;
  let runner:DecisionRunner,t=0;
  const scene={...(traffic?{traffic:()=>traffic(t)}:{}),car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:(id:string)=>actors[id],setSignal:still,say:still,freeze:still,finished:still,
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true}} as unknown as RunnerScene;
  runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<seconds&&!asked;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();each?.(car.position.z)}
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

  it('one coming up behind is not set down near the learner\'s car (Llantrisant 1: a cyclist from nowhere in the mirror, a car\'s length off)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[at(150),at(-300)];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-100)},when:{actor:'cyclist',at:at(-90)}}},instructAt:at(-20),endAt:at(-150),quiet:[],starts:[{actor:'cyclist',at:at(-60),delay:0}]}]};
    let put=NaN;
    const cyclist={started:false,present:true,travelled:0,path,pose:{position:{x:999,y:0,z:999},heading:0},setTiming:still,reset:still,startFrom:(on:number)=>{put=150-on}};
    drive(route,line(at(0),at(-400),40),{cyclist},go.id,30);
    expect(put,'metres north of the car, at -60 as it is set down').toBeGreaterThan(-60+39);
    expect(put).toBeLessThan(-60+45);
  });

  it('someone on foot stands on the pavement long before they set off, in nobody\'s way (they came from nowhere, 75 m ahead of the car)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,{lights:_,...first}=from.challenges.find(c=>c.id==='blue-peter-crossing')!,at=(z:number)=>({x:0,z});
    const go=first.stages.at(-1)!,{when:__,lights:___,...place}=first.place[go.id]!,path=[{x:6,z:-306},{x:-6,z:-306}];
    const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[{id:'walker',name:'person',colour:'#15803d',speed:1.4,kind:'pedestrian',path}],
      challenges:[{...first,stages:[go],place:{[go.id]:{...place,pause:{kind:'stop',at:at(-300)},when:{actor:'walker',at:{x:-5,z:-306}}}},instructAt:at(-200),endAt:at(-350),quiet:[],starts:[{actor:'walker',at:at(-270),delay:0}]}]};
    const shown=(offRoad:boolean)=>{
      const walker=new PassingVehicle({...actorDefs(route).find(d=>d.id==='walker') as PassingVehicleActorDef,delaySeconds:1e9});walker.offRoad=offRoad;
      let seen=NaN,solid=false;
      drive(route,line(at(0),at(-500),50),{walker},go.id,30,undefined,z=>{if(z>-268){if(walker.seen&&Number.isNaN(seen))seen=z;solid||=walker.present}});
      return {seen,solid};
    };
    const on=shown(true);
    expect(on.seen).toBeLessThan(-40);
    expect(on.seen,'over 200 m off').toBeGreaterThan(-100);
    expect(on.solid,'there to be given way to').toBe(false);
    expect(shown(false).seen,'one whose way begins in the road').toBeNaN();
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
