import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {boxGap} from '../../src/decision/runner';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

/** A straight street north, one question at its far end. */
function street(){
  const path=Array.from({length:1200},(_,i)=>({x:0,z:-i/4}));
  const from=ALL_ROUTES.find(r=>r.id==='derby-alvaston-2')!,far={x:0,z:-250},first=from.challenges[0]!;
  const route={...from,start:{x:0,z:0,headingDeg:0},actors:[],challenges:[{...first,starts:[],quiet:[],instructAt:{x:0,z:-240},endAt:{x:0,z:-255},place:Object.fromEntries(first.stages.map(s=>[s.id,{...first.place[s.id]!,when:undefined,pause:{kind:'stop',at:far}}]))}]} as unknown as typeof from;
  return {route,path};
}
/** The car going north meets one that backs for it from 12 m off at 1.6 m/s, as far as `back`, then stands. */
function meet(back:number,seconds:number,tucksIn:boolean){
  const {route,path}=street();
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},least=Infinity,backed=0;
  const none=()=>{},them={id:'traffic-1',x:0,z:-12,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why:'backing for learner'};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[them],retire:none,waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<seconds;t+=1/60){
    const gone=them.z>-12-back;
    if(gone){them.z-=1.6/60;least=Math.min(least,car.position.z-them.z-4.35)}
    else if(tucksIn){them.x=3.2;them.why='letting learner by'}
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(gone&&car.speed<0)backed++;
  }
  return {car,them,least,backed};
}

/** One standing 14 m on, the side of it 0.8 m from the car's way, saying `why`; the car's fastest beside it. */
function beside(why:string){
  const {route,path}=street();
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},fastest=0;
  const none=()=>{},them={id:'traffic-1',x:2.6,z:-14,heading:Math.PI,speed:0,halfWidth:.9,halfLength:2.2,why};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[them],retire:none,waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<20;t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();if(Math.abs(car.position.z+14)<4)fastest=Math.max(fastest,car.speed)}
  return {car,fastest};
}

describe('One met on a narrow street backs to make room (Plymouth 1: it never had any, the car close behind it)',()=>{
  it('the car waits, leaving it the 6 m it tucks in with, and goes by once it has',()=>{
    const {car,least,backed}=meet(24,40,true);
    expect(least).toBeGreaterThan(6);
    expect(backed).toBe(0);
    expect(car.position.z).toBeLessThan(-60);
  });
  it('goes by one that stands to let it by, 0.8 m off, at a walking pace; not by one that has not said so (Cambridge 1: it stood off, and the bus backed again)',()=>{
    const by=beside('letting learner by');
    expect(by.car.position.z).toBeLessThan(-25);
    expect(by.fastest).toBeLessThan(2.5);
    expect(beside('learner').car.position.z).toBeGreaterThan(-10);
  });
  it('but not for ever: once that one can get no further, the car comes on',()=>{
    const {car}=meet(6,12,false);
    expect(car.position.z).toBeLessThan(-5);
  });
});

/** Two that wait for each other: one stands 12 m on, `gap` metres to the side of the car's way, turned `turned` (radians), its reason the car,
 * and stays there once asked to; how near the car's body came to it, and how often it was asked. */
function forTheCar(gap:number,turned:number,stays:boolean,why='learner'){
  const {route,path}=street();
  let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},nearest=Infinity,asked=0,fastest=0;
  const across=Math.abs(Math.cos(turned))*.9+Math.abs(Math.sin(turned))*2.2;
  const none=()=>{},them={id:'traffic-1',x:.9+gap+across,z:-12,heading:turned,speed:0,halfWidth:.9,halfLength:2.2,why};
  const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:car.steerAngle}),actor:none,traffic:()=>[them],letsBy:()=>{asked++;return stays},retire:none,waveOn:none,setSignal:none,say:none,freeze:none,finished:none,paused:none} as unknown as RunnerScene;
  const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
  runner.begin(null);
  for(let t=0;t<22;t+=1/60){
    car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update();
    if(Math.abs(car.position.z+12)<4){nearest=Math.min(nearest,boxGap({x:car.position.x,z:car.position.z,heading:car.heading,halfWidth:.9,halfLength:2.15},them));fastest=Math.max(fastest,car.speed)}
  }
  return {car,nearest,fastest,asked};
}

describe('One that stands for the car at a junction, the car held by it: each waited for the other (Newry 1, Talbot Street; Fraserburgh 1, Broad Street)',()=>{
  it('is gone by at a walking pace with room for both, facing the car or across it',()=>{
    for(const [gap,turned] of [[.45,Math.PI],[.45,Math.PI*.6]] as const){
      const {car,nearest,fastest}=forTheCar(gap,turned,true);
      expect(car.position.z,`turned ${turned.toFixed(1)}`).toBeLessThan(-22);
      expect(nearest).toBeGreaterThan(.35);
      expect(fastest).toBeLessThan(3);
    }
  });
  it('not where there is less room than that, nor one that waits for somebody else, nor one that does not stay',()=>{
    expect(forTheCar(.3,Math.PI,true)).toMatchObject({asked:0});
    expect(forTheCar(.3,Math.PI,true).car.position.z).toBeGreaterThan(-10);
    expect(forTheCar(.45,Math.PI,true,'waiting for traffic-2').car.position.z).toBeGreaterThan(-10);
    expect(forTheCar(.45,Math.PI,false).car.position.z).toBeGreaterThan(-10);
  });
});
