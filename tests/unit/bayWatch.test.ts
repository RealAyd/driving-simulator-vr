import {describe,expect,it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {Manoeuvre} from '../../src/test/manoeuvres';
import {BayDemo,STOP_LINE,baySide,bayReference,pointPast,type BayRefId} from '../../src/test/bayCoach';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {BAY_REVERSE_LOOKAHEAD} from '../../src/world/carPark';
import carParkJson from '../../content/locations/practice-car-park.json';

const carPark=parseLocation(carParkJson);
const parked=carPark.blocks.filter(b=>b.kind==='parked-vehicle').map(b=>b.position);
const ALL_ROUND=['left-shoulder','left-door','interior','right-door','right-shoulder'];

/** Watch: the model bay park driven by BayDemo (pedals, gear, looks) and the assistance (steering), judged as a learner's. */
function watch(kind:'forward-bay'|'reverse-bay'){
  let time=0,lookingUntil=0;
  const looks:Array<{time:number;target:string}>=[];
  const sp=carPark.spawn;
  let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
  let gear:'drive'|'reverse'='drive';
  const assist=new SteeringAssist([{x:car.position.x,z:car.position.z},{x:car.position.x,z:car.position.z-50}],LEARNER_CAR);
  const m=new Manoeuvre(kind,{location:carPark,parked,now:()=>time,looks:()=>looks,traffic:()=>[],
    learner:()=>({x:car.position.x,z:car.position.z,heading:car.heading,speed:car.speed,indicator:'off'}),
    say:()=>{},show:()=>{},
    setPath:(f,r,t)=>{if(f)assist.setPath(f);assist.setReversePath(r,t?BAY_REVERSE_LOOKAHEAD:2.5)}});
  const demo=new BayDemo();
  const refs:BayRefId[]=[];
  let stoppedMirror:number|null=null,done=false;
  for(let i=0;i<60*240&&!done;i++){
    const dt=1/60;
    m.update(dt);
    const at={x:car.position.x,z:car.position.z,heading:car.heading},bay=m.bay;
    const fit=m.fit(),s=m.along;
    const ref=bay&&fit?bayReference(kind,m.phase,bay,s,at,fit):null;
    if(ref&&refs.at(-1)!==ref.id)refs.push(ref.id);
    const mirrorPast=bay&&m.phase==='approach'?pointPast(bay,s,at,`${baySide(s)}-mirror`)-(bay.width/2+STOP_LINE*bay.width):null;
    if(m.phase==='reverse'&&stoppedMirror===null&&bay)stoppedMirror=pointPast(bay,s,at,`${baySide(s)}-mirror`)-(bay.width/2+STOP_LINE*bay.width);
    const o=demo.update({kind,phase:m.phase,fit,mirrorPast,speed:car.speed,gear,t:time,looking:time<lookingUntil,side:baySide(s)});
    if(o.gear)gear=o.gear;
    if(o.look==='all-round'){for(const [k,target] of ALL_ROUND.entries())looks.push({time:time+.5*k,target});lookingUntil=time+2.5}
    else if(o.look){looks.push({time,target:o.look});lookingUntil=time+.8}
    if(o.done)done=true;
    const reverse=gear==='reverse';
    const steer=reverse?assist.steerReverse(car,car.speed):assist.steer(car,car.speed);
    car=stepVehicle(car,{throttle:o.throttle,brake:o.brake,steer:Math.max(-1,Math.min(1,steer)),reverse},LEARNER_CAR,dt);
    time+=dt;
  }
  return {m,refs,done,stoppedMirror,time};
}

describe('Watch: the model bay park',()=>{
  it('reverse bay park: stops with the mirror on the line, reverses in with no faults, each reference point in turn',()=>{
    const {m,refs,done,stoppedMirror}=watch('reverse-bay');
    expect(done).toBe(true);
    expect(m.phase).toBe('after');
    expect(m.faults).toEqual([]);
    expect(refs).toEqual(['stop-line','full-lock','parallel','stop']);
    // (Stopped within 40 cm of the line.)
    expect(Math.abs(stoppedMirror!)).toBeLessThan(.4);
  },30_000);
  it('forward bay park: steers in at the line, in and back out with no faults, each reference point in turn',()=>{
    const {m,refs,done}=watch('forward-bay');
    expect(done).toBe(true);
    expect(m.faults).toEqual([]);
    expect(refs).toEqual(['turn-line','full-lock','parallel','stop']);
    expect(m.notes.join(' ')).toMatch(/In the bay: .*0 corrections/);
  },30_000);
});

describe('reference points',()=>{
  const bay=carPark.bays.find(b=>b.practice)!;
  it('reversing: the stopping line is the second line past the bay, on the side the bay is on',()=>{
    const h=bay.headingDeg*Math.PI/180;
    // In the aisle, driving along the row (towards the bay's right): the bay on the car's left.
    const car={x:bay.position.x,z:bay.position.z,heading:h+Math.PI/2};
    const fit={left:0,right:0,back:5,inside:-5,angle:90,facing:'in' as const,across:0};
    const r=bayReference('reverse-bay','approach',bay,1,car,fit)!;
    expect(r.carPoint).toBe('left-mirror');
    expect(r.cue).toBe('Stop as your mirror meets the line');
    expect(bayReference('reverse-bay','reverse',bay,1,car,fit)!.cue).toBe('Full lock left');
    expect(bayReference('reverse-bay','reverse',bay,-1,car,{...fit,angle:5,back:.3})!.id).toBe('stop');
    expect(bayReference('reverse-bay','after',bay,1,car,fit)).toBeNull();
  });
});
