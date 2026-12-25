import {expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes/index';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

type P={x:number;z:number};
const still=()=>{},from=DECISION_ROUTES.find(r=>r.id==='derby-alvaston-2')!,c=from.challenges.find(q=>q.id==='blue-peter-crossing')!,at=(z:number):P=>({x:0,z});
const [first,last]=[c.stages[0]!,c.stages.at(-1)!] as const;
/** One challenge on a straight road from z = 0 to -600, its questions at these places. */
function straight(places:Record<string,object>,more:object={},actors:object[]=[]):DecisionRoute{
  const {lights:_,...rest}=c,stages=[first,last].filter(s=>places[s.id]);
  const place=Object.fromEntries(stages.map(s=>{const {when:_w,lights:_l,...p}=c.place[s.id]!;return [s.id,{...p,...places[s.id]}]}));
  return {...from,start:{x:0,z:0,headingDeg:0},actors,challenges:[{...rest,stages,place,instructAt:at(-20),endAt:at(-200),quiet:[],starts:[],...more}]} as unknown as DecisionRoute;
}
/** A road user on a straight way, speeding up and slowing at 1.5 m/s\u00b2, held to its pace. */
const user=(path:P[],speed:number,setsOff:number)=>({started:false,present:true,travelled:0,speed:0,pace:null as number|null,path,pose:{position:path[0]!,heading:0},setTiming:still,reset:still,
  step(t:number){if(t<setsOff)return;this.started=true;const v=Math.min(speed,this.pace??speed);this.speed+=Math.max(-1.5/60,Math.min(1.5/60,v-this.speed));this.travelled+=this.speed/60}});
type User=ReturnType<typeof user>;
/** Drives it until the question of `stage` is asked (any before it answered as is right). */
function drive(route:DecisionRoute,stage:string,o:{traffic?:(t:number,car:VehicleState)=>object[];who?:User;extra?:object}){
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},asked=false,go:string|null=null,t=0;
  const scene={traffic:()=>(o.traffic?.(t,car)??[]).map(q=>({halfWidth:.9,halfLength:2.2,heading:0,speed:0,why:'',...q})),retire:still,actor:()=>o.who,setSignal:still,say:still,freeze:still,finished:still,
    car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),
    paused:(q:{stage:{id:string}}|null)=>{if(q?.stage.id===stage)asked=true;else if(q)go=q.stage.id},...o.extra} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:61},(_,i)=>at(-10*i)),LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<120&&!asked;t+=1/60){
    if(go){const s=route.challenges.flatMap(q=>q.stages).find(q=>q.id===go)!;go=null;runner.submit(s.accepted[0]!);runner.continue()}
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();o.who?.step(t);
  }
  return {asked,t,z:car.position.z,speed:car.speed};
}
/** One of the everyday traffic ahead at z = -165 until the car has stood at its line this long (s). */
function standing(long:number){
  let since=Infinity;
  return (t:number,car:VehicleState)=>{if(since===Infinity&&car.speed<.05&&car.position.z<-138)since=t;return t<since+long?[{id:'traffic-1',x:8,z:-165}]:[]};
}

it('one of the everyday traffic queued for the lane beside, its tail in the car\'s way, is let go by that lane\'s lights (Kettering 2, Windmill Avenue: the car stood half a minute, then was asked about \u201cthe lights ahead\u201d)',()=>{
  let held:P|null=null,off:number|null=null;
  const lights=[{id:'own',lane:{x:0,z:-145},heading:0},{id:'beside',lane:{x:3.5,z:-145},heading:0}],green=(l:P)=>!!held&&held.x===l.x;
  const gone=(t:number)=>{if(off===null&&green(lights[1]!.lane))off=t;return off===null?0:Math.max(0,t-off-1)*6};
  const traffic=(t:number)=>{const m=gone(t),speed=m?6:0;return m>60?[]:[{id:'traffic-1',x:3.5,z:-142.8-m,speed,why:m?'':'lights'},{id:'traffic-2',x:1.5,z:-135-m,speed,why:m?'':'behind traffic-1'}]};
  const route=straight({[first.id]:{pause:{kind:'moving',at:at(-100)},lights:'red'},[last.id]:{pause:{kind:'stop',at:at(-140)},lights:'red'}},{lights:{x:0,z:-145}});
  const r=drive(route,first.id,{traffic,extra:{signals:()=>lights.map(l=>({...l,state:green(l.lane)?'green':'red'})),holdLights:(p:P|null,aspect?:string)=>{held=p&&aspect!=='red'?p:null}}});
  expect(r.asked).toBe(true);
  expect(r.speed,'asked on the move').toBeGreaterThan(1.5);
  expect(off).not.toBeNull();
});

it('a road user the car is to give way to waits short of its point while the car stands short of its line for somebody else (Hendon 2: it came on and was 8 m past)',()=>{
  // (Everyday traffic stands ahead of the line until 40 s; the road user sets off as the car comes to a stand behind it.)
  const ring=user([{x:70,z:-145},{x:-70,z:-145}],9,14),mark={x:10,z:-145},past:number[]=[];
  const route=straight({[last.id]:{pause:{kind:'stop',at:at(-140)},when:{actor:'ring-car',at:mark}}},{},[{...from.actors.find(a=>a.kind!=='pedestrian')!,id:'ring-car',speed:9,path:ring.path,waits:undefined}]);
  const r=drive(route,last.id,{who:ring,traffic:t=>{past.push(ring.travelled);return t<40?[{id:'traffic-1',x:0,z:-144}]:t<50?[{id:'traffic-1',x:0,z:-144-8*(t-40),speed:8}]:[]}});
  expect(r.asked).toBe(true);
  expect(r.t).toBeGreaterThan(40);
  expect(ring.travelled-60).toBeGreaterThan(-.1);
  expect(ring.travelled-60).toBeLessThan(2);
});

it('and while an earlier question of the same stop is still to come',()=>{
  const cyclist=user([{x:4,z:-60},{x:4,z:-300}],7,1),mark={x:4,z:-130};
  const route=straight({[first.id]:{pause:{kind:'stop',at:at(-140)}},[last.id]:{pause:{kind:'stop',at:at(-140)},when:{actor:'rider',at:mark}}},{quiet:[{x:0,z:-165,radius:12}]},[{...from.actors.find(a=>a.kind!=='pedestrian')!,id:'rider',speed:7,path:cyclist.path,waits:undefined}]);
  const r=drive(route,last.id,{who:cyclist,traffic:standing(5.5)});
  expect(r.asked).toBe(true);
  expect(cyclist.travelled-70).toBeLessThan(2);
});

it.each([['starts it itself (Stafford 2, Mahogany Drive)',true],['finds it on its way (Enfield Innova 2, Longcroft Drive)',false]])('nor does the cyclist of the next scenario go by before the question at the kerb has been asked: that one %s',(_what,next)=>{
  // (Pulled up, then moving off. The question at the kerb waited for traffic ahead to clear, and the cyclist was 10 m past.)
  const cyclist=user([{x:4,z:-120},{x:4,z:-300}],7,1e9),step=cyclist.step.bind(cyclist),stop={kind:'stop',at:at(-140)};let due=1e9,clock=0;
  const rider=Object.assign(cyclist,{setTiming:(d:number)=>{due=d},reset:()=>{clock=0},step:()=>{if((clock+=1/60)>due)step(1e9)}}),starts=[{actor:'rider',at:at(-139),delay:0}];
  const before=straight({[last.id]:{pause:stop}},{id:'pull-up',stages:[{...last,id:'only'}],endAt:at(-139),quiet:[{x:0,z:-165,radius:12}],starts:next?[]:starts},[{...from.actors.find(a=>a.kind!=='pedestrian')!,id:'rider',speed:7,path:rider.path,waits:undefined}]);
  const after=straight({[last.id]:{pause:stop,when:{actor:'rider',at:{x:4,z:-130}}}},{instructAt:at(-138),starts:next?starts:[]}).challenges[0]!,pullUp=before.challenges[0]!;
  const r=drive({...before,challenges:[{...pullUp,place:{only:pullUp.place[last.id]!}},after]},last.id,{who:rider,traffic:standing(5.5)});
  expect(r.asked).toBe(true);
  expect(Math.abs(rider.travelled-10)).toBeLessThan(2);
});

it('at a roundabout still busy the car waits at its own line, not a step short of it, where nothing is asked until the roundabout is clear (Grantham 1, Somerby Hill: the car to give way to was 12 m past)',()=>{
  const route=straight({[last.id]:{pause:{kind:'stop',at:at(-140)}}}),round={x:0,z:-156.5,radius:15};
  const r=drive(route,last.id,{traffic:t=>[{id:'traffic-1',x:9+3*Math.sin(t),z:-160,speed:3}],extra:{junctions:()=>[round]}});
  expect(r.asked).toBe(true);
  expect(r.t).toBeLessThan(30);
  expect(Math.abs(r.z+140)).toBeLessThan(1.2);
});
