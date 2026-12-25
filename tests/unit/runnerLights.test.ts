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

describe('a question that says the lights are red',()=>{
  it('shows them red with a car ahead of the learner\'s, let through until then (Worcester 1, Berkeley Way: green, and someone stepping out)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='worcester-1')!,c=from.challenges[0]!,asked=c.stages[0]!.id,line={x:0,z:-100};
    const place=Object.fromEntries(Object.entries(c.place).map(([k,v])=>[k,{...v,when:undefined,pause:k===asked?{kind:'moving' as const,at:{x:0,z:-60}}:{kind:'stop' as const,at:{x:0,z:-97}}}]));
    const route={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...c,place,lights:line,instructAt:{x:0,z:-20},endAt:{x:0,z:-150},quiet:[],starts:[]}]} as unknown as DecisionRoute;
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},shown='',at:string|null=null,driving='';
    const still=()=>{};
    const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,signals:()=>[],
      traffic:()=>[{id:'ahead',x:0,z:-90,heading:0,speed:3}],holdLights:(_:unknown,aspect?:string)=>{shown=aspect??''},paused:(p:unknown)=>{if(p)at=shown}} as unknown as RunnerScene;
    const runner=new DecisionRunner(route,Array.from({length:71},(_,i)=>({x:0,z:-i*10})),LEARNER_CAR,scene);
    runner.begin(null);
    for(let t=0;t<40&&at===null;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);driving=shown;runner.update()}
    expect(driving).toBe('green');
    expect(at).toBe('red');
  });
});
