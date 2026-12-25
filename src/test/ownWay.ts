import type {Location,Vec2} from '../contracts';
import {inLane} from '../decision/inLane';
import type {KerbFootprint} from '../world/townscape';
import {drivable} from './drivable';

/**
 * A planned way (routeLanePath) as the learner's car can drive it, for a free drive, a lesson and a mock test: in its lane, off
 * the kerb, the middle line and islands' bollards (inLane), and a curve it can follow at each corner (drivable), as the
 * scenario sets' own ways are (decision/plan.ts). `standing`: what is parked or put up on the road.
 */
export const ownWay=(place:Location,path:Vec2[],standing:ReadonlyArray<Vec2&Partial<KerbFootprint>>):Vec2[]=>
  path.length<3?path:drivable(place,inLane(place,path,standing),standing);
