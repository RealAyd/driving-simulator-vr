import {expect,it} from 'vitest';
import type {Road} from '../../src/contracts';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {openFreeDrive} from './freeDrivePlace';
import {centreMap} from '../../src/generator/centreMaps';
import listed from '../../content/freeDriveWays.json';

/**
 * Some free drives were over after 550 to 970 m, the road at an end at the edge of the area, where another way goes on for longer: with no
 * signal on that one is taken (content/freeDriveWays.json). A signal for the way left out is followed all the same.
 */
it('the free drives of Exeter LGV, Warwick, Rochdale and Rotherham go on past the road that soon runs out',async()=>{
  let signalled=0;
  for(const [centre,least] of [['Exeter LGV',1500],['Warwick (Wedgenock House)',700],['Rochdale (Manchester)',1500],['Rotherham',1500]] as const){
    const {place,start,net,kerb,furniture}=await openFreeDrive(centre,centreMap(centre)),assist=new FreeDriveAssist(net,[...kerb,...furniture],LEARNER_CAR),dt=1/60;
    let car:VehicleState={position:{...start.position},heading:start.heading,speed:0,steerAngle:0},metres=0,stood=0;
    for(let t=0;t<300&&metres<least&&stood<2;t+=dt){
      const pose={position:car.position,heading:car.heading};
      assist.update(pose,'off',car.speed);
      const a=assist.assist,keep=Math.max(a.brakeFor(pose,car.speed),assist.brakeForEnd(pose,car.speed),assist.brakeForTurn(pose,car.speed)),over=car.speed-11.2,brake=Math.max(keep,over>.2?Math.min(1,over*.4):0);
      car=stepVehicle(car,{throttle:brake>0||car.speed>10.9?0:Math.min(1,(11.2-car.speed)*.5),brake,steer:a.steer(car,car.speed)},LEARNER_CAR,dt);
      metres+=car.speed*dt;stood=t>5&&car.speed<.1?stood+dt:0;
    }
    expect(Math.round(metres),centre).toBeGreaterThanOrEqual(least);
    // Every way listed is a road of the place; and where a junction before it has it on one side, a signal takes it.
    for(const key of listed[place.id as keyof typeof listed]){
      const id=key.split('|')[0],road=net.location.roads.find(r=>r.id===id);
      expect(road,key).toBeDefined();
      const into=(turn:'left'|'right'|null)=>net.location.roads.some((from:Road)=>(from.oneway?[1] as const:[1,-1] as const).some(way=>from!==road&&net.wayAhead({road:from,dir:way,along:way>0?0:net.length(from)},turn,40,0).legs[1]?.road===road));
      if(into('left')||into('right'))signalled++;
    }
  }
  expect(signalled).toBeGreaterThan(0);
},120_000);
