import type {Pose} from '../contracts';
import {LEARNER_CAR,stepVehicle,type VehicleState} from '../vehicle/kinematics';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {surfaceAt} from '../world/roadGeometry';
import {ownWay} from './ownWay';
import type {RoadNetwork,RouteLeg} from './route';
import {routeLanePath} from './routePath';

/** The way in to a sharp turn and out of it that is driven (metres), at this speed (m/s), for so long at most (seconds). */
const REACH=26,SLOW=2.4,LONGEST=60;
/** Half the car (metres), its corners this much in from them: a tyre on the edge is not on the pavement. */
const HALF_WIDTH=.8,HALF_LENGTH=1.7;
const tried=new WeakMap<RoadNetwork,Map<string,boolean>>();

/**
 * Whether the learner's car gets round where a route turns back on itself, with the steering help and slowly, all of it on the road:
 * tried by driving it. Two turnings one just after the other round the island of a split mouth are often too tight between their
 * kerbs; as sharp a turn on a wide road is not.
 */
export function canTurn(net:RoadNetwork,legs:readonly RouteLeg[]):boolean{
  const known=tried.get(net)??new Map<string,boolean>(),key=legs.map(l=>`${l.road.id}|${l.dir}|${Math.round(l.from)}|${Math.round(l.to)}`).join(' ');
  tried.set(net,known);
  let can=known.get(key);
  if(can===undefined)known.set(key,can=drives(net,legs));
  return can;
}
function drives(net:RoadNetwork,legs:readonly RouteLeg[]):boolean{
  const place=net.place,on=(x:number,z:number)=>{const s=surfaceAt(place,x,z);return !s||s.kind==='carriageway'},first=legs[0]!,last=legs.at(-1)!;
  // (Only as much of the first and the last as the turn needs.)
  const way=[{...first,from:Math.abs(first.to-first.from)>REACH?first.to-first.dir*REACH:first.from},...legs.slice(1,-1),{...last,to:Math.abs(last.to-last.from)>REACH?last.from+last.dir*REACH:last.to}];
  const path=ownWay(place,routeLanePath(way,[],net.location.junctions,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway'),[]);
  if(path.length<3)return false;
  const a=path[0]!,b=path[1]!,assist=new SteeringAssist(path,LEARNER_CAR);
  let car:VehicleState={position:{x:a.x,y:0,z:a.z},heading:Math.atan2(b.x-a.x,-(b.z-a.z)),speed:SLOW,steerAngle:0},wide=0;
  for(let t=0;t<LONGEST;t+=1/20){
    if(assist.length-assist.progress(car.position.x,car.position.z)<3)return true;
    car=stepVehicle(car,{throttle:car.speed<SLOW?.3:0,brake:car.speed>SLOW+.3?.2:0,steer:assist.steer(car as Pose&{steerAngle:number},car.speed)},LEARNER_CAR,1/20);
    const f={x:Math.sin(car.heading),z:-Math.cos(car.heading)};
    const off=[-1,1].some(i=>[-1,1].some(j=>!on(car.position.x+f.x*HALF_LENGTH*i-f.z*HALF_WIDTH*j,car.position.z+f.z*HALF_LENGTH*i+f.x*HALF_WIDTH*j)));
    if(off&&(wide+=1/20)>.3)return false;
  }
  return false;
}
