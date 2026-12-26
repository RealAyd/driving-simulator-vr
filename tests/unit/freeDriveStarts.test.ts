import {describe,expect,it} from 'vitest';
import {openFreeDrive} from './freeDrivePlace';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {roadHalfWidth,roadsNear,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {lanesOn,leftLane} from '../../src/world/roadLanes';
import {auditDrive,auditStart} from '../stress/freeDriveAudit';

// A free drive at each of 350 test centres (tests/stress/freeDriveAll.test.ts) found the car set down in junctions, on
// roundabouts, across a kerb and on a crossing, and drives that ended at a hairpin or the map's edge, on a bollard or over a
// kerb. A place or two for each cause; each fails without its rule.
const faults=async(centre:string,seconds=90)=>{const fd=await openFreeDrive(centre);return {start:auditStart(fd),drive:auditDrive(fd,1,seconds)}};

describe('a free drive begins where a car could stand',()=>{
  for(const [centre,was] of [['Salisbury','in a side road\'s mouth'],['Fort William','on a roundabout'],['Cardigan','half on the pavement'],['Northallerton','on a crossing'],['Crawley','in the middle lane of three'],['Herne Bay','on the line between two lanes'],['Mallusk','in the lane by the middle of four'],['Birmingham (Shirley)','in the lane by the middle of four']] as const)
    it(`${centre} (it began ${was})`,async()=>{expect(auditStart(await openFreeDrive(centre))).toEqual([])},60_000);
  it('Goodmayes stays where it was: it was clear',async()=>{
    const {start}=await openFreeDrive('Goodmayes (London)');
    expect(Math.hypot(start.position.x-50.8,start.position.z+13.6)).toBeLessThan(1);
  },60_000);
});

it('signalled as the car goes into an S of a junction, it finishes that first (Morden, Woodstock Rise)',async()=>{
  // The way ahead was planned again from the middle of the junction, 6.6 m from the car: it swung round and left the road.
  const {place,net,kerb}=await openFreeDrive('Morden (London)'),assist=new FreeDriveAssist(net,kerb,LEARNER_CAR);
  let car:VehicleState={position:{x:61.4,y:0,z:260.1},heading:25/57.3,speed:0,steerAngle:0},off=0;
  for(let t=0;t<20;t+=1/60){
    assist.update(car,car.position.z<235.9?'left':'off',car.speed);
    const brake=Math.max(assist.assist.brakeFor(car,car.speed),assist.brakeForTurn(car,car.speed));
    car=stepVehicle(car,{throttle:brake>0||car.speed>8?0:1,brake,steer:assist.assist.steer(car,car.speed)},LEARNER_CAR,1/60);
    if(!surfaceAt(place,car.position.x,car.position.z))off+=1/60;
  }
  expect(off).toBeLessThan(.1);
},60_000);

describe('it keeps to the left-hand lane of a wide road (it drove beside the middle)',()=>{
  // (As long as it goes on ahead: it then moves over for a right turn.)
  for(const [centre,seconds] of [['Mallusk',17],['Birmingham (Shirley)',4]] as const)it(centre,async()=>{
    const {place,net,start,kerb}=await openFreeDrive(centre),assist=new FreeDriveAssist(net,kerb,LEARNER_CAR);
    let car:VehicleState={...start,speed:0,steerAngle:0},wide=0,off=0;
    for(let t=0;t<seconds;t+=1/60){
      assist.update(car,'off',car.speed);
      const brake=Math.max(assist.assist.brakeFor(car,car.speed),assist.brakeForTurn(car,car.speed));
      car=stepVehicle(car,{throttle:brake>0||car.speed>10?0:1,brake,steer:assist.assist.steer(car,car.speed)},LEARNER_CAR,1/60);
      const {x,z}=car.position,fx=Math.sin(car.heading),fz=-Math.cos(car.heading);
      const on=roadsNear(place.roads,x,z).map(road=>({road,s:sampleRoad(road,x,z)})).filter(q=>q.s.distance<roadHalfWidth(q.road)&&Math.abs(q.s.direction.x*fx+q.s.direction.z*fz)>.97).sort((a,b)=>a.s.distance-b.s.distance)[0];
      const dir=on&&on.s.direction.x*fx+on.s.direction.z*fz<0?-1:1;
      if(!on||on.road.oneway||lanesOn(on.road,dir)<2)continue;
      wide++;if(Math.abs(-on.s.lateral*dir-leftLane(on.road,dir))>1.2)off++;
    }
    expect(wide).toBeGreaterThan(200);
    expect(off).toBe(0);
  },60_000);
});

describe('and drives on for its 90 seconds',()=>{
  // (Isleworth began 3 m before the end of a road; Upton came to a hairpin after 132 m, with another way beside it; Swindon LGV and
  // Scunthorpe the same, further on; Bishops Stortford took roads that only end.)
  for(const centre of ['Isleworth (Fleming Way)','Upton','Swindon LGV','Scunthorpe','Bishops Stortford'])
    it(`${centre}: no end of the road`,async()=>{
      const {drive}=await faults(centre);
      expect(drive.faults.filter(f=>f.what==='the way stops at the end of a road')).toEqual([]);
      expect(drive.metres).toBeGreaterThan(300);
    },120_000);
  for(const centre of ['Plymouth','Isle of Skye (Portree)'])
    it(`${centre}: past the bollard of a traffic island`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='hits something fixed')).toEqual([])},120_000);
  // (A car parked just past a bend was taken to stand on the other side of the road, and the way went over to it.)
  for(const centre of ['Ballachulish','Gillingham'])
    it(`${centre}: round a car parked at a bend`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='hits something fixed')).toEqual([])},120_000);
  // (A way running short was worked out again halfway round a turn, and the car ran wide out of it.)
  for(const centre of ['Speke (Liverpool)','Leeds (Colton Mill)'])
    it(`${centre}: a turn is finished before the way on is worked out again`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='a wheel over the kerb')).toEqual([])},120_000);
  // (By a hairpin no car gets round, with no other way on, it drove on and off the road.)
  it('Newtownards: stops before a hairpin it cannot get round',async()=>{expect((await faults('Newtownards')).drive.faults.map(f=>f.what).filter(w=>w!=='the way stops at the end of a road')).toEqual([])},120_000);
  for(const centre of ['Llantrisant','Greenford (Horsenden Lane)'])
    it(`${centre}: round a sharp turn on the road`,async()=>{expect((await faults(centre)).drive.faults.filter(f=>f.what==='a wheel over the kerb')).toEqual([])},120_000);
});
