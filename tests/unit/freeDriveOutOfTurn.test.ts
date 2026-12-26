import {expect,it} from 'vitest';
import {openFreeDrive} from './freeDrivePlace';
import {centreMap} from '../../src/generator/centreMaps';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {surfaceAt} from '../../src/world/roadGeometry';

/**
 * Just out of a turn at a junction the way ahead ran short and was worked out again: the road that crosses there was the nearer, and
 * the assisted steering swerved for it, over the kerb (free drives at Exeter, Bad Homburg Way, and Aylesbury, Coldharbour Way).
 */
it('out of a turn the car keeps to the way it is on, not to a road that crosses there: no wheel over the kerb',async()=>{
  const centre='Aylesbury',fd=await openFreeDrive(centre,centreMap(centre));
  // (Up the road from there, as the drive came.)
  for(const [x,z,degrees] of [[-559.17,-611.05,165],[-555.99,-600.04,162]] as const){
    const assist=new FreeDriveAssist(fd.net,[...fd.kerb,...fd.furniture],LEARNER_CAR);
    let car:VehicleState={position:{x,y:0,z},heading:degrees*Math.PI/180,speed:0,steerAngle:0};
    const over:string[]=[];let past=false;
    for(let t=0;t<45;t+=1/60){
      const pose={position:car.position,heading:car.heading},a=assist.assist;
      assist.update(pose,'off',car.speed);
      const slow=Math.max(a.brakeFor(pose,car.speed),assist.brakeForEnd(pose,car.speed),assist.brakeForTurn(pose,car.speed));
      car=stepVehicle(car,{throttle:slow>0?0:Math.min(1,Math.max(0,(11.2-car.speed)*.5)),brake:slow,steer:a.steer(car,car.speed)},LEARNER_CAR,1/60);
      past||=Math.hypot(car.position.x+380,car.position.z+459)<6;
      const fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
      for(const [f,s] of [[1.35,-.78],[1.35,.78],[-1.35,-.78],[-1.35,.78]] as const){
        const p={x:car.position.x+fx*f-fz*s,z:car.position.z+fz*f+fx*s},on=surfaceAt(fd.place,p.x,p.z)?.kind;
        if(on!=='carriageway')over.push(`${p.x.toFixed(0)},${p.z.toFixed(0)} ${on}`);
      }
    }
    expect(over,`from ${x}, ${z}`).toEqual([]);
    expect(past,`from ${x}, ${z}`).toBe(true);
  }
},120_000);
