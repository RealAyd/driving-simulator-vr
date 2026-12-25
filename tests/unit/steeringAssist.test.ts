import {describe,expect,it} from 'vitest';
import type {Vec2} from '../../src/contracts';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';

/** Leaving a roundabout: round it to the right, then a tight turn to the left (57 degrees in 3.5 m), as a line planned through one is. */
function exit():Vec2[]{
  const path:Vec2[]=[{x:0,z:0}];let x=0,z=0,h=0;
  const go=(metres:number,radius:number)=>{for(let s=0;s<metres;s+=.5){h+=radius?.5/radius:0;x+=Math.sin(h)*.5;z-=Math.cos(h)*.5;path.push({x,z})}};
  go(15,0);go(14,12);go(3.5,-3.6);go(20,0);
  return path;
}

describe('steering along a line',()=>{
  /** How far the car is from its line at most, slowing to 4 m/s for the tight bend. */
  const furthest=(braking:number)=>{
    const path=exit(),assist=new SteeringAssist(path,LEARNER_CAR,braking);
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:6,steerAngle:0},off=0;
    for(let t=0;t<20;t+=1/60){
      const at=assist.progress(car.position.x,car.position.z);
      if(at>45)break;
      const on=assist.pointAt(at);off=Math.max(off,Math.hypot(on.x-car.position.x,on.z-car.position.z));
      const steer=assist.steer({position:car.position,heading:car.heading,steerAngle:car.steerAngle},car.speed),want=at>24?4:6;
      car=stepVehicle(car,{throttle:car.speed<want?.4:0,brake:car.speed>want+.1?.25:0,steer},LEARNER_CAR,1/60);
    }
    return off;
  };
  it('follows a bend the car will have slowed for, and does not cut it for being fast before it',()=>{
    expect(furthest(1.6)).toBeLessThan(.4);
    expect(furthest(0)).toBeGreaterThan(furthest(1.6)+.2);
  });

  // (Castle Douglas 1: at the start of the loop the car took the way out of it for the way in, turned to it, and left the road.)
  it('goes right round a small green where the way comes back to where it went in',()=>{
    const path:Vec2[]=[{x:0,z:0}];let x=0,z=0,h=0;
    const go=(metres:number,radius:number)=>{for(let s=0;s<metres;s+=.5){h+=radius?.5/radius:0;x+=Math.sin(h)*.5;z-=Math.cos(h)*.5;path.push({x,z})}};
    go(30,0);go(2*Math.PI*5.5,-5.5);go(30,0);
    const assist=new SteeringAssist(path,LEARNER_CAR,1.6);
    let car:VehicleState={position:{x:0,y:0,z:0},heading:0,speed:4,steerAngle:0},off=0,was=0,most=0;
    for(let t=0;t<30&&was<80;t+=1/60){
      const at=assist.progress(car.position.x,car.position.z),on=assist.pointAt(at);
      off=Math.max(off,Math.hypot(on.x-car.position.x,on.z-car.position.z));most=Math.max(most,at-was);was=at;
      const steer=assist.steer({position:car.position,heading:car.heading,steerAngle:car.steerAngle},car.speed);
      car=stepVehicle(car,{throttle:car.speed<3?.4:0,brake:car.speed>3.1?.25:0,steer},LEARNER_CAR,1/60);
    }
    expect(was).toBeGreaterThan(80);
    expect(most,'metres on in one step').toBeLessThan(1);
    expect(off).toBeLessThan(.5);
  });
});
