import {describe,expect,it} from 'vitest';
import type {Pose} from '../../src/contracts';
import {centreMap} from '../../src/generator/centreMaps';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {SteeringAssist} from '../../src/vehicle/steeringAssist';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {surfaceAt} from '../../src/world/roadGeometry';
import {auditDrive} from '../stress/freeDriveAudit';
import {openFreeDrive} from './freeDrivePlace';

/**
 * A free drive with assisted steering at 25 mph from where it begins, the signal given (or cancelled) at these seconds: what the car
 * hit and where it was off the road, how far it went and how long it stood (s).
 */
async function drive(centre:string,signals:ReadonlyArray<readonly [number,'off'|'left'|'right']>,seconds:number){
  const {place,net,start,kerb,furniture,obstacles}=await openFreeDrive(centre,centreMap(centre)),assist=new FreeDriveAssist(net,[...kerb,...furniture],LEARNER_CAR),bad:string[]=[];
  let car:VehicleState={position:{...start.position},heading:start.heading,speed:0,steerAngle:0},over=0,metres=0,stood=0;
  for(let t=0;t<seconds&&!bad.length;t+=1/60){
    const signal=signals.filter(([at])=>t>=at).at(-1)?.[1]??'off',a=assist.assist;
    assist.update(car as Pose,signal,car.speed);
    const brake=Math.max(a.brakeFor(car as Pose,car.speed),assist.brakeForEnd(car as Pose,car.speed),assist.brakeForTurn(car as Pose,car.speed));
    car=stepVehicle(car,{throttle:brake>0||car.speed>11.2?0:1,brake,steer:a.steer(car,car.speed)},LEARNER_CAR,1/60);metres+=car.speed/60;if(t>5&&car.speed<.05)stood+=1/60;
    const kind=surfaceAt(place,car.position.x,car.position.z)?.kind,hit=obstacles.firstCollision(car as Pose,.85,2.05),at=`${car.position.x.toFixed(0)},${car.position.z.toFixed(0)} at ${t.toFixed(0)} s`;
    over=!kind||kind==='pavement'?over+1/60:0;
    if(hit)bad.push(`${hit} ${at}`);else if(over>.3)bad.push(`${kind??'no road'} ${at}`);
  }
  return {bad,metres,stood};
}

describe('a signal given or cancelled on a roundabout in a free drive',()=>{
  const TWICE=[[5,'right'],[19.2,'off'],[30.6,'right']] as const;
  it('takes the car round it, not over its island (Crawley, Horsham Road; Dorchester; Doncaster, Thorne Road)',async()=>{
    for(const centre of ['Crawley','Dorchester','Doncaster']){
      const r=await drive(centre,TWICE,50);
      expect(r.bad,centre).toEqual([]);
      expect(r.metres,centre).toBeGreaterThan(200);
    }
  },120_000);
  it('leaves it in lane, clear of the island between the ways in and out (Edinburgh, Riccarton Mains Road)',async()=>{
    expect((await drive('Edinburgh (Currie)',[[5,'right'],[23.8,'off']],45)).bad).toEqual([]);
  },60_000);
  it('whose way the car has gone by is waited with, and asked for again further on (Upton)',async()=>{
    expect((await drive('Upton',TWICE,60)).bad).toEqual([]);
  },60_000);
  it('waits its turn while the way is kept up: a turning comes with room to slow for it (Peebles, George Street; Fraserburgh, South Harbour Road)',async()=>{
    const ONE=[[5,'right'],[23.8,'off'],[35.5,'right'],[49.8,'off'],[55.2,'left']] as const;
    expect((await drive('Fraserburgh',ONE,75)).bad).toEqual([]);
    const THREE=[[5,'left'],[14.6,'off'],[25.6,'left'],[43.1,'off'],[48.8,'right'],[67.4,'off'],[76.9,'right'],[92.9,'off'],[106.1,'right'],[122.1,'off'],[128.4,'right'],[143.6,'off'],[156.2,'right'],[173.8,'off'],[178.8,'left'],[197.1,'off'],[205.3,'left']] as const;
    expect((await drive('Peebles',THREE,216)).bad).toEqual([]);
  },120_000);
  it('stops where its way ends, not swerving at the last for that of the road it comes to (Hydebank, Hospital Road)',async()=>{
    const r=await drive('Hydebank',[[5.01,'right'],[23.78,'off'],[35.58,'right'],[49.85,'off'],[55.21,'left']],70);
    expect(r.bad).toEqual([]);
    expect(r.metres).toBeGreaterThan(200);
  },60_000);
  it('keeps its place through a string of streets a few metres long, and stops where the road ends (Speke, Church Road)',async()=>{
    const ONE=[[5,'right'],[23.8,'off'],[35.5,'right'],[49.8,'off'],[55.2,'left'],[71.8,'off'],[81,'right'],[90.1,'off'],[102.1,'left'],[119.8,'off'],[124.6,'right'],[136.7,'off'],[142.3,'left'],[150.7,'off'],[161.8,'left']] as const;
    expect((await drive('Speke (Liverpool)',ONE,170)).bad).toEqual([]);
  },90_000);
});

describe('a free drive with no signal given',()=>{
  // (It lasts 90 s; at each of these the car had come to a stop at the end of a road before that.)
  it('goes on while there is a road that leads on, not into one that ends (Hexham, Benbecula Island, Hydebank, Cambridge)',async()=>{
    for(const centre of ['Hexham','Benbecula Island','Hydebank','Cambridge (Brookmount Court)']){
      const r=await drive(centre,[],95);
      expect(r.bad,centre).toEqual([]);
      expect(r.stood,centre).toBe(0);
    }
  },120_000);
  it('does not turn back round the tip of an island with another way that leads on (Norwich, Green Lane; Blackpool, Squires Gate Lane)',async()=>{
    for(const [centre,seconds] of [['Norwich (Peachman Way)',60],['Blackpool',90]] as const){
      const wide=auditDrive(await openFreeDrive(centre,centreMap(centre)),1,seconds).faults.filter(f=>/kerb|leaves the road/.test(f.what));
      expect(wide.map(f=>f.where),centre).toEqual([]);
    }
  },120_000);
  it('does turn back there where the car keeps to its way round, though that way runs close by the edge after it (Bishops Stortford)',async()=>{
    const {net,kerb,furniture}=await openFreeDrive('Bishops Stortford',centreMap('Bishops Stortford')),assist=new FreeDriveAssist(net,[...kerb,...furniture],LEARNER_CAR);
    // (Before the island, and round its tip.)
    let car:VehicleState={position:{x:-583,y:0,z:-692},heading:Math.atan2(1,-3),speed:5,steerAngle:0},near=Infinity;
    for(let t=0;t<20;t+=1/60){
      assist.update(car as Pose,'off',car.speed);
      const a=assist.assist,brake=Math.max(a.brakeFor(car as Pose,car.speed),assist.brakeForEnd(car as Pose,car.speed),assist.brakeForTurn(car as Pose,car.speed));
      car=stepVehicle(car,{throttle:brake>0||car.speed>11.2?0:1,brake,steer:a.steer(car,car.speed)},LEARNER_CAR,1/60);
      near=Math.min(near,Math.hypot(car.position.x+588,car.position.z+649));
    }
    expect(near).toBeLessThan(3);
  },120_000);
  it('tries such a turn a little each frame, not all at once (felt as a hitch)',async()=>{
    const {net,start,kerb,furniture}=await openFreeDrive('Norwich (Peachman Way)',centreMap('Norwich (Peachman Way)')),assist=new FreeDriveAssist(net,[...kerb,...furniture],LEARNER_CAR);
    const steer=SteeringAssist.prototype.steer,each:number[]=[];let steered=0;
    SteeringAssist.prototype.steer=function(...a){steered++;return steer.apply(this,a)};
    try{for(let i=0;i<180;i++){steered=0;assist.update({position:{...start.position},heading:start.heading},'off',0);each.push(steered)}}
    finally{SteeringAssist.prototype.steer=steer}
    expect(Math.max(...each)).toBe(1);
    expect(each.at(-1)).toBe(0);
  },120_000);
  it('works out a way along more than a kilometre of road without going over all that is parked at every point of it (felt as a hitch: Chichester)',async()=>{
    const {net,kerb,furniture}=await openFreeDrive('Chichester',centreMap('Chichester'));let read=0;
    // (What is parked, each look at one counted.)
    const parked=[...kerb,...furniture].map(c=>Object.defineProperty({...c},'x',{enumerable:true,get(){read++;return c.x}})),assist=new FreeDriveAssist(net,parked,LEARNER_CAR);
    assist.update({position:{x:1511,y:0,z:-902},heading:-.04},'off',9);
    expect(assist.assist.length).toBeGreaterThan(1000);
    expect(read/parked.length).toBeLessThan(400);
  },120_000);
});
