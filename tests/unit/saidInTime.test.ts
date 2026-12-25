import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {SAY_EARLIER} from '../../src/decision/sayEarlier';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';

const still=()=>{};
describe('directions given in good time',()=>{
  it('the words come sooner than their point where they were still being said as the question came (Sale 1, the Wardle Road lights)',()=>{
    const from=ALL_ROUTES.find(r=>r.id==='sale-1')!,c=from.challenges.find(x=>x.id==='wardle-lights')!,at=(z:number)=>({x:0,z}),path=Array.from({length:61},(_,i)=>at(-10*i));
    expect(c.sayEarlier).toBe(SAY_EARLIER.get('sale-1/wardle-lights'));
    const heard=(sayEarlier:number)=>{
      const place=Object.fromEntries(c.stages.map(s=>[s.id,{...c.place[s.id]!,pause:{...c.place[s.id]!.pause,at:at(-480)}}]));
      const {lights:_,...rest}=c,route={...from,start:{x:0,z:0,headingDeg:0},shifts:[],actors:[],challenges:[{...rest,sayEarlier,place,instructAt:at(-400),endAt:at(-560),starts:[],quiet:[]}]};
      let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:0,steerAngle:0},where=NaN;
      const scene={car:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,steerAngle:0}),actor:()=>undefined,setSignal:still,freeze:still,finished:still,paused:still,
        say:(t:string)=>{if(t===c.instruction)where=-car.position.z}} as unknown as RunnerScene;
      const runner=new DecisionRunner(route,path,LEARNER_CAR,scene);
      runner.begin(null);
      for(let t=0;t<90&&Number.isNaN(where);t+=1/60){car=stepVehicle(car,runner.controls(),LEARNER_CAR,1/60);runner.update()}
      return where;
    };
    expect(heard(0)).toBeGreaterThan(399);expect(heard(0)).toBeLessThan(402);
    expect(heard(40)).toBeGreaterThan(359);expect(heard(40)).toBeLessThan(362);
  });

  it('every place in the list is a scenario, and none is moved past where its road users and junction are readied',()=>{
    const ids=new Set(ALL_ROUTES.flatMap(r=>r.challenges.map(c=>`${r.id}/${c.id}`)));
    for(const [id,m] of SAY_EARLIER){expect(ids.has(id),`${id}: node tools/centres/said_earlier.mjs`).toBe(true);expect(m,id).toBeGreaterThan(0);expect(m,id).toBeLessThanOrEqual(120)}
  });
});
