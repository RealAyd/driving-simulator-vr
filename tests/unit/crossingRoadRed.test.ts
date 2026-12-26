import {expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {withStops} from '../../src/decision/stopLines';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

type P={x:number;z:number};
/** Every light of a question's set as the car goes on its green, by where it stands. `named`: the way of a road user the question is about as well. */
async function going(id:string,challenge:string,named?:P[]){
  const authored=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(authored),path=decisionPath(place,authored,keepClear)!,stopped=withStops(place,authored,path);
  const route=!named?stopped:{...stopped,actors:[...stopped.actors,{id:'named',name:'red car',colour:'#dc2626',speed:9,path:named}],
    challenges:stopped.challenges.map(c=>c.id!==challenge?c:{...c,place:Object.fromEntries(Object.entries(c.place).map(([k,p])=>[k,{...p,when:{actor:'named',at:named.at(-1)!}}]))})};
  const lights=new TrafficSignals(place),n=route.challenges.findIndex(c=>c.id===challenge),c=route.challenges[n]!,still=()=>{};
  let car={x:0,z:0,heading:0,speed:0,steerAngle:0};
  const scene={car:()=>car,actor:(who:string)=>({path:route.actors.find(a=>a.id===who)!.path,travelled:0,started:false,speed:0,setTiming:still,reset:still}),traffic:()=>[],junctions:()=>[],signals:()=>lights.stops,
    holdLights:(at:P|null,aspect:'green'|'red'|'all-green',others:P[],red:P[])=>lights.hold(at,aspect,others,false,red),setSignal:still,say:still,freeze:still,paused:still,finished:still} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene),inside=runner as unknown as {s(p:P):number;poseAt(s:number):P&{heading:number};released:boolean;stage:string;heldKey:string;holdLights():void};
  car={...inside.poseAt(inside.s(c.place[c.stages.at(-1)!.id]!.pause.at)),speed:0,steerAngle:0};
  runner.begin(n);
  // (Answered, and told to go.)
  inside.stage=c.stages.at(-1)!.id;inside.released=true;inside.heldKey='-';inside.holdLights();
  for(let t=0;t<12;t+=1/60)lights.fixedUpdate(1/60);
  const near=(x:number,z:number)=>lights.stops.reduce((a,b)=>Math.hypot(b.lane.x-x,b.lane.z-z)<Math.hypot(a.lane.x-x,a.lane.z-z)?b:a);
  const own=near(c.lights!.x,c.lights!.z),set=lights.stops.filter(s=>s.group===own.group);
  return {own,set,near,on:(road:string)=>set.filter(s=>s.road.name===road).map(s=>s.state)};
}

it('the crossing road waits at red both ways while the learner goes, the road opposite at green (Grantham 3, Harlaxton Road: green for all four)',async()=>{
  const {own,on}=await going('grantham-somerby-3','kfc-lights');
  expect(own.state).toBe('green');
  expect(on('Harlaxton Road')).toEqual(['red','red']);
  expect(on('Trent Road')).toEqual(['green']);
},60_000);

it('a second light on the learner\'s own way out is green, and the crossing road beside it red (Airdrie 1, Bank Street: a bus came out of Broomknoll Street)',async()=>{
  const {own,on}=await going('airdrie-1','bank-street-lights');
  expect(own.state).toBe('green');
  expect(on('Bank Street')).toEqual(['green']);
  expect(on('Broomknoll Street')).toEqual(['red']);
},60_000);

it('a road that comes in askew, 123° off the learner\'s, is a crossing road too (Northwich 1, Chester Road: a bus came through, 0.9 m off)',async()=>{
  const {own,near}=await going('northwich-1','chester-road-lights');
  expect(own.state).toBe('green');
  expect(near(-91.2,467.6).state).toBe('red');
},60_000);

it('of two lines one after the other on the crossing road the first is red, and the one in the middle of the junction green (Uxbridge 1, Cowley Mill Road)',async()=>{
  const {own,near,set}=await going('uxbridge-london-1','leave-test-centre'),inner=near(-537,273),first=set.find(s=>s!==inner&&s.road.name==='Cowley Mill Road'&&Math.cos(s.heading-inner.heading)>.9)!;
  expect(own.state).toBe('green');
  expect(first.state,'the first').toBe('red');
  expect(inner.state,'the second').toBe('green');
},60_000);

it('the light the road user the question names comes through stays green, and the other way in red (Grantham 3, Harlaxton Road)',async()=>{
  const [a,b]=(await going('grantham-somerby-3','kfc-lights')).set.filter(s=>s.road.name==='Harlaxton Road'),on=(d:number)=>({x:a!.lane.x+Math.sin(a!.heading)*d,z:a!.lane.z-Math.cos(a!.heading)*d});
  const {near}=await going('grantham-somerby-3','kfc-lights',[on(-40),on(0),on(25)]);
  expect(near(a!.lane.x,a!.lane.z).state,'its own').toBe('green');
  expect(near(b!.lane.x,b!.lane.z).state,'the other').toBe('red');
},60_000);

for(const [id,challenge,where] of [['brentwood-1','wilsons-corner','Brentwood 1, Wilson\'s Corner'],['morden-london-1','centre-right','Morden 1, the way into the test centre']] as const)
  it(`lights only the road user the question names comes through are all green, as they were (${where})`,async()=>{
    expect((await going(id,challenge)).set.map(s=>s.state).filter(s=>s!=='green')).toEqual([]);
  },60_000);
