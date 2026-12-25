import {degToRad} from '../contracts';
import type {Location} from '../contracts';
import {RoadNetwork} from '../test/route';
import {all,type Steps} from './steps';

/**
 * Streets from map data: the place's start moved to one facing somewhere to go. Before its streets are laid out: the
 * parked cars keep clear of the start, and one left out changes where all those after it stand. (The app and the drive
 * checks both use this, so the checks meet the cars the learner does.)
 */
export const settleSpawn=(l:Location):void=>all(settleSteps(l));
export function* settleSteps(l:Location):Steps{
  if(l.roads.length<20)return;
  const net=new RoadNetwork(l);
  yield* net.reachSteps();
  const b=net.startNear(l.spawn.position.x,l.spawn.position.z,degToRad(l.spawn.headingDeg));
  const on=net.locate(b.x,b.z,b.heading);
  l.spawn={position:{x:b.x,z:b.z},headingDeg:(b.heading*180/Math.PI+360)%360,roadId:on?.road.id??l.spawn.roadId};
}
