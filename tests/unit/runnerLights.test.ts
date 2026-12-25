import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute} from '../../src/decision/route';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

/** Drives a straight road north with its one scenario 600 m on, past red lights that no scenario is about. */
function past(lines:{z:number;group:string}[]){
  const from=ALL_ROUTES.find(r=>r.id==='brentwood-1')!,{lights:_,...first}=from.challenges[0]!,far={x:0,z:-600};
  const place=Object.fromEntries(Object.entries(first.place).map(([k,v])=>[k,{...v,pause:{...v.pause,at:far}}]));
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,place,instructAt:far,endAt:{x:0,z:-650},quiet:[],starts:[]}]};
  const stops=lines.map((l,i)=>({id:`${l.group}-${i}`,group:l.group,lane:{x:0,z:l.z},heading:0,state:'red'}));
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0};
  const still=()=>{},red:number[]=[];
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,paused:still,finished:still,signals:()=>stops,
    // (As the app's lights: the whole set of the line held, the others as they were.)
    holdLights:(at:{x:number;z:number}|null)=>{const g=stops.find(s=>at&&s.lane.z===at.z)?.group;for(const s of stops)s.state=s.group===g?'green':'red'}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<90&&car.position.z>-300;t+=1/60){
    const nose=car.position.z-2.15;
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);
    for(const s of stops)if(s.state==='red'&&nose>s.lane.z&&car.position.z-2.15<=s.lane.z)red.push(s.lane.z);
    runner.update();
  }
  return {red,z:car.position.z};
}

describe('red lights the car has stood at a while, that change for it',()=>{
  it('stay green past a second line of the same set just beyond the first (Loughborough 1, King Street: it turned red in front of the car)',()=>{
    const r=past([{z:-100,group:'a'},{z:-105,group:'a'}]);
    expect(r.red).toEqual([]);
    expect(r.z).toBeLessThan(-250);
  });
  it('are let go once past: another set further on is stopped for',()=>{
    const r=past([{z:-100,group:'a'},{z:-160,group:'b'}]);
    expect(r.red).toEqual([]);
    expect(r.z).toBeLessThan(-250);
  });
});

/** Drives up to red lights a scenario is about, a car standing at their line: what they show when the question on the way to them is asked. */
function asked(ahead:boolean){
  const from=ALL_ROUTES.find(r=>r.id==='cardiff-llanishen-1')!,first=from.challenges[0]!,at=(z:number)=>({x:0,z});
  const place={...first.place,approach:{...first.place['approach']!,pause:{kind:'moving' as const,at:at(-100)},lights:'red' as const},line:{...first.place['line']!,pause:{kind:'stop' as const,at:at(-126)}}};
  const route:DecisionRoute={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,place,lights:at(-130),instructAt:at(-20),endAt:at(-180),quiet:[],starts:[]}]};
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},shown='',question:string|null=null;
  const still=()=>{};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,
    signals:()=>[{id:'a-0',group:'a',lane:at(-130),heading:0,state:shown||'red'}],
    traffic:()=>ahead?[{id:'traffic-1',x:0,z:-127,heading:0,speed:2}]:[],
    holdLights:(_:unknown,aspect:string)=>{shown=aspect},
    paused:(q:{stage:{id:string}}|null)=>{if(q)question??=`${q.stage.id}: ${shown}`}} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<60&&!question;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
  return question;
}

describe('red lights a question is about, on the way to them',()=>{
  it('are red when it is asked, with a car still before the line (Cardiff 1, Parc Ty Glas: green, and the words said red)',()=>{
    expect(asked(true)).toBe('approach: red');
    expect(asked(false)).toBe('approach: red');
  });
});
