import {describe,expect,it} from 'vitest';
import type {Pose} from '../../src/contracts';
import {centreMap} from '../../src/generator/centreMaps';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {planMock} from '../../src/test/examiner';
import {ownWay} from '../../src/test/ownWay';
import {routeLanePath} from '../../src/test/routePath';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {drivingView} from '../../src/world/roundabouts';
import {surfaceAt} from '../../src/world/roadGeometry';
import {openFreeDrive} from './freeDrivePlace';

/**
 * A learner told to pull up at the end of a mock test who drives on instead, steered and slowed by the assistance as in the app
 * (main.ts): from 60 m before the end for `on` metres (`door`: of the test from the centre itself, not from the start kept for it). What the car hit, and where it was off the road.
 */
async function driveOn(centre:string,seed:number,signal:'off'|'left'|'right',top:number,on:number,door=false):Promise<{bad:string[];metres:number}>{
  const {place,net,start,kerb,furniture,obstacles}=await openFreeDrive(centre,door?undefined:centreMap(centre)),standing=[...kerb,...furniture];
  const {legs}=planMock(net,net.locate(start.position.x,start.position.z,start.heading)!,3000,seed);
  const route=new SteeringAssist(ownWay(place,routeLanePath(legs,standing,drivingView(place).junctions,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway'),standing),LEARNER_CAR);
  const after=new FreeDriveAssist(net,standing,LEARNER_CAR),from=route.length-60,a=route.pointAt(from),b=route.pointAt(from+1),bad:string[]=[];
  route.placedAt(from);
  let car:VehicleState={position:{x:a.x,y:0,z:a.z},heading:Math.atan2(b.x-a.x,-(b.z-a.z)),speed:5,steerAngle:0},metres=0,kerbFor=0,stood=0;
  for(let t=0;t<120&&metres<on&&stood<1;t+=1/60){
    const past=after.follows(route,legs,car as Pose);
    if(past)after.updateAfter(route,legs,car as Pose,signal,car.speed);
    const steers=past?after.assist:route,brake=Math.max(steers.brakeFor(car as Pose,car.speed),past?Math.max(after.brakeForEnd(car as Pose,car.speed),after.brakeForTurn(car as Pose,car.speed)):0);
    car=stepVehicle(car,{throttle:brake>0||car.speed>top?0:1,brake,steer:steers.steer(car,car.speed)},LEARNER_CAR,1/60);
    metres+=car.speed/60;
    const at=()=>`${car.position.x.toFixed(0)},${car.position.z.toFixed(0)} ${metres.toFixed(0)} m on`,kind=surfaceAt(place,car.position.x,car.position.z)?.kind,hit=obstacles.firstCollision(car as Pose,.85,2.05);
    kerbFor=!kind||kind==='pavement'?kerbFor+1/60:0;
    if(hit&&!bad.some(b=>b.startsWith(hit)))bad.push(`${hit} ${at()}`);
    if(kerbFor>.3){bad.push(`${kind??'no road'} ${at()}`);break}
    stood=car.speed<.05?stood+1/60:0;
  }
  return {bad,metres};
}

describe('driven on past the end of a mock test',()=>{
  it('goes round the roundabout that comes right after the end, not over its island (Llantrisant, School Road; Erith)',async()=>{
    for(const [centre,signal] of [['Llantrisant','right'],['Erith (London)','off']] as const){
      const r=await driveOn(centre,1,signal,11.2,210);
      expect(r.bad,centre).toEqual([]);
      expect(r.metres,centre).toBeGreaterThan(205);
    }
  },120_000);
  it('has slowed for a bend that begins there (Newtown, Shortbridge Street)',async()=>{
    const r=await driveOn('Newtown',1,'off',11.2,210);
    expect(r.bad).toEqual([]);
    expect(r.metres).toBeGreaterThan(205);
  },60_000);
  it('goes on by the way joined there in another lane than the car is in, not by one from beside it (Elgin, Alexandra Road)',async()=>{
    const r=await driveOn('Elgin',2,'left',11.2,150);
    expect(r.bad).toEqual([]);
    expect(r.metres).toBeGreaterThan(145);
  },60_000);
  it('rounds a corner the route ends at, and goes on (Stevenage, High Street; Mallusk)',async()=>{
    for(const [centre,seed] of [['Stevenage',4],['Mallusk',1]] as const){
      // (Mallusk from the centre's door, where its way ends at such a corner.)
      const r=await driveOn(centre,seed,'off',7,210,centre==='Mallusk');
      expect(r.bad,centre).toEqual([]);
      expect(r.metres,centre).toBeGreaterThan(205);
    }
  },120_000);
  it('does not swerve for a way that begins beside its own (Swansea, East Bank Way; Maidstone, Loose Road)',async()=>{
    for(const [centre,signal] of [['Swansea','right'],['Maidstone','off']] as const)expect((await driveOn(centre,1,signal,7,210)).bad,centre).toEqual([]);
  },120_000);
  it('has stopped before the edge of the area where the road ends there (Halifax, Pellon New Road)',async()=>{
    expect((await driveOn('Halifax',3,'off',11.2,210)).bad).toEqual([]);
  },60_000);
  it('keeps to its way on the bend out of a turning it signalled for (Doncaster, Thorne Road; Canterbury, St George\'s Roundabout)',async()=>{
    for(const [centre,seed] of [['Doncaster',6],['Canterbury',1]] as const){
      const r=await driveOn(centre,seed,'right',11.2,210);
      expect(r.bad,centre).toEqual([]);
      expect(r.metres,centre).toBeGreaterThan(205);
    }
  },120_000);
});
