import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

it('making room for traffic it is face to face with, the car backs along the way it came, not straight off a bend (Castle Douglas 1: on to the pavement)',()=>{
  // North, a quarter turn to the right of 8 m radius, then east.
  const bend=Array.from({length:37},(_,i)=>({x:8-8*Math.cos(i*Math.PI/72),z:-60-8*Math.sin(i*Math.PI/72)}));
  const path=[...Array.from({length:240},(_,i)=>({x:0,z:-i/4})),...bend,...Array.from({length:800},(_,i)=>({x:8.2+i/4,z:-68}))];
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,far={x:200,z:-68},first=from.challenges[0]!;
  const route={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,starts:[],quiet:[],instructAt:{x:150,z:-68},endAt:{x:205,z:-68},place:Object.fromEntries(first.stages.map(s=>[s.id,{...first.place[s.id]!,when:undefined,pause:{kind:'stop',at:far}}]))}]} as unknown as typeof from;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},backed=0,off=0;
  const none=()=>{};
  // Across the way just past the bend, waiting for the car: neither can get by.
  const facing={id:'traffic-1',x:12,z:-68,heading:-Math.PI/2,speed:0,halfWidth:.9,halfLength:2.2,why:'learner'};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[facing],retire:none,waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<60;t+=1/60){
    const was=car.position;
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(car.speed>=0)continue;
    backed+=Math.hypot(car.position.x-was.x,car.position.z-was.z);
    off=Math.max(off,Math.min(...path.map(p=>Math.hypot(p.x-car.position.x,p.z-car.position.z))));
  }
  expect(backed).toBeGreaterThan(5);
  expect(off).toBeLessThan(.5);
});

// (Its count runs from up to 5 m short of where it stopped: tried a metre apart.)
it.each([60,61,62,63,64])('its own backing is not getting anywhere: the one in its way goes in time for 45 s all the same (Fraserburgh 1: 68 s), met %i m on',m=>{
  const path=Array.from({length:1200},(_,i)=>({x:0,z:-i/4})),far={x:0,z:-280};
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,first=from.challenges[0]!;
  const route={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,starts:[],quiet:[],instructAt:{x:0,z:-230},endAt:{x:0,z:-285},place:Object.fromEntries(first.stages.map(s=>[s.id,{...first.place[s.id]!,when:undefined,pause:{kind:'stop',at:far}}]))}]} as unknown as typeof from;
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},t=0,stopped=NaN,gone=NaN,backed=0;
  const none=()=>{},facing={id:'traffic-1',x:0,z:-m,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why:'learner'};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[facing],retire:(_:string,inView?:boolean)=>{if(inView!==false&&Number.isNaN(gone))gone=t},waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(;t<120&&Number.isNaN(gone);t+=1/60){
    const was=car.position.z;
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(car.position.z<-30&&Math.abs(car.speed)<.1&&Number.isNaN(stopped))stopped=t;
    // (It comes on as the car makes room, as that one did: no rolling up to where it stood again.)
    if(car.speed<0){backed+=car.position.z-was;facing.z+=car.position.z-was}
  }
  expect(backed,'far enough to have begun the count again').toBeGreaterThan(5);
  expect(gone-stopped).toBeLessThan(45);
});
