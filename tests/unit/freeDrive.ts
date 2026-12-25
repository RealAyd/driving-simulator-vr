import type {Location} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {closeRoadEnds} from '../../src/world/roadEnds';
import {kerbFootprints,layoutTownscape} from '../../src/world/townscape';
import {StaticObstacles} from '../../src/world/obstacles';
import {RoadNetwork} from '../../src/test/route';
import {FreeDriveAssist} from '../../src/test/freeDriveAssist';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../../src/vehicle/kinematics';
import {loadCentre} from './trafficDrive';

/**
 * A free drive with assisted steering, headless (the harness for freeDriveEnds.test.ts): a test centre's streets as the
 * app opens them (the pack, its start, road ends closed), the accelerator held to 25 mph, the assistance steering and
 * braking as in the app (main.ts: bends, and the end of a road that only ends), no signal or signals at random.
 * Stopped at the end of a road, the car is turned round where it stands and drives on (on a one-way road, from the
 * start again).
 */
export interface FreeDriveReport{
  metres:number;
  /** Each time the car's middle left the road (off carriageway and pavement, for 0.3 s: what ends a free drive in the
   * app): where, and how much of the way ahead was left. The drive ends there. */
  offRoad:string[];
  /** Each time the car's middle was over the kerb, on the pavement (for 0.3 s): a corner cut. */
  kerb:string[];
  /** Each thing hit: an edge barrier or hedge, a parked car. */
  hits:string[];
  /** Times the assistance stopped the car before the end of a road. */
  stops:number;
}

/** Sees each step (to find out why the car left the road). */
export type Watch=(step:{t:number;car:VehicleState;assist:FreeDriveAssist;signal:'off'|'left'|'right';surface:string;brake:number})=>void;

export async function freeDriveCentre(id:string):Promise<{location:Location;net:RoadNetwork;drive:(seed:number,signals:boolean,seconds:number,watch?:Watch)=>FreeDriveReport}>{
  const location=await loadCentre(id);
  centralReservations(location);closeRoadEnds(location);
  const net=new RoadNetwork(location);
  const layout=layoutTownscape(location)!,kerb=kerbFootprints(layout);
  const obstacles=new StaticObstacles([...location.blocks,...layout.colliders.filter(c=>c.kind==='parked-vehicle')]);
  const nearest=(x:number,z:number)=>{
    let best:{road:Location['roads'][number];d:number;along:number}|null=null;
    for(const road of location.roads){const q=sampleRoad(road,x,z);if(!best||q.distance<best.d)best={road,d:q.distance,along:q.along}}
    return best!;
  };
  const drive=(seed:number,signals:boolean,seconds:number,watch?:Watch):FreeDriveReport=>{
    let state=seed*977>>>0;
    const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
    const sp=location.spawn;
    let car:VehicleState={position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0};
    let assist=new FreeDriveAssist(net,kerb,LEARNER_CAR);
    const report:FreeDriveReport={metres:0,offRoad:[],kerb:[],hits:[],stops:0};
    let signal:'off'|'left'|'right'='off',next=5,offFor=0,kerbFor=0,stoodFor=0,lastHit='';
    const dt=1/60;
    for(let t=0;t<seconds;t+=dt){
      if(signals&&t>=next){signal=signal==='off'?(rand()<.5?'left':'right'):'off';next=t+(signal==='off'?4+rand()*10:8+rand()*12)}
      assist.update(car,signal,car.speed);
      const a=assist.assist;
      const brake=Math.max(a.brakeFor(car,car.speed),assist.brakeForEnd(car,car.speed),assist.brakeForTurn(car,car.speed));
      car=stepVehicle(car,{throttle:brake>0||car.speed>11.2?0:1,brake,steer:a.steer(car,car.speed)},LEARNER_CAR,dt);
      report.metres+=car.speed*dt;
      const where=()=>{const n=nearest(car.position.x,car.position.z);return `${car.position.x.toFixed(0)},${car.position.z.toFixed(0)} (${n.road.name??n.road.id}, ${n.along.toFixed(0)} m along, ${n.d.toFixed(1)} m off its middle)`};
      const hit=obstacles.firstCollision(car,.9,2.15);
      if(hit&&hit!==lastHit)report.hits.push(`${hit} at ${where()}, ${t.toFixed(0)} s`);
      lastHit=hit??'';
      const surface=surfaceAt(location,car.position.x,car.position.z)?.kind??'none';
      const how=()=>`${where()} at ${(car.speed*2.237).toFixed(0)} mph, ${t.toFixed(0)} s, signal ${signal}, ${(a.length-a.progress(car.position.x,car.position.z)).toFixed(0)} m of path left`;
      watch?.({t,car,assist,signal,surface,brake});
      kerbFor=surface==='pavement'?kerbFor+dt:0;
      if(kerbFor>.3&&kerbFor-dt<=.3)report.kerb.push(how());
      offFor=surface==='none'?offFor+dt:0;
      // Off the road: recorded, and the drive ends there (as the app's free drive does).
      if(offFor>.3){report.offRoad.push(how());break}
      // Stopped before the end of a road: turned round where it stands (the learner's own doing in the app).
      stoodFor=car.speed<.05&&assist.roomToEnd(car)<1.5?stoodFor+dt:0;
      if(stoodFor>1){
        report.stops++;stoodFor=0;
        // (On the road it is on: where two roads meet, the one it faces along.)
        const fwd={x:Math.sin(car.heading),z:-Math.cos(car.heading)};
        let on:{road:Location['roads'][number];along:number;dot:number}|null=null;
        for(const road of location.roads){
          const q=sampleRoad(road,car.position.x,car.position.z),dot=q.direction.x*fwd.x+q.direction.z*fwd.z;
          if(q.distance<=roadHalfWidth(road)&&(!on||Math.abs(dot)>Math.abs(on.dot)))on={road,along:q.along,dot};
        }
        const n=on!,p=pointAtAlong(n.road,n.along),dir=n.dot>=0?-1:1;
        const d={x:p.direction.x*dir,z:p.direction.z*dir},lane=roadHalfWidth(n.road)/2;
        // (A one-way road cannot be driven back along: from the start again.)
        car=n.road.oneway?{position:{x:sp.position.x,y:0,z:sp.position.z},heading:sp.headingDeg*Math.PI/180,speed:0,steerAngle:0}
          :{position:{x:p.x+d.z*lane,y:0,z:p.z-d.x*lane},heading:Math.atan2(d.x,-d.z),speed:0,steerAngle:0};
        assist=new FreeDriveAssist(net,kerb,LEARNER_CAR);signal='off';next=t+6;
        // (On the way it is about to drive, out past a car parked just there: not set down close behind that.)
        if(!n.road.oneway){assist.update(car,'off',0);const on=assist.assist.pointAt(0);car={...car,position:{x:on.x,y:0,z:on.z}}}
      }
    }
    return report;
  };
  return {location,net,drive};
}
