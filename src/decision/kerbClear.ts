import type {Vec2} from '../contracts';
import data from './kerbClear.json';

/**
 * Cars parked at the kerb that would stand in the way of a decision route: of the learner's car on its planned way, or
 * of a road user on its path. Each scene's (x, z) of those taken away. Written by
 * `KERB=<route ids or all> npx vitest run tests/unit/kerbClear.test.ts`: run it when a route's way, a road user's path or
 * a scene changes (the drive checks fail until it is).
 * Some are chosen by hand, so keep them: irvine-route-1 (-338.2, -9.4), just past where the car pulls up (it
 * stopped 1.3 m from the kerb); tolworth-route-1 (-242.3, 239.7), beside where the car waits to turn right
 * (passing it left the car too near an oncoming one); birmingham-garretts-green-route-2 (-400.6, 353.8), just past where
 * the car pulls up (it stopped out in the road, a cyclist 0.8 m away).
 */
const SCENES=data as unknown as Record<string,[number,number][]>;
export const kerbClear=(scene:string):Vec2[]=>(SCENES[scene]??[]).map(([x,z])=>({x,z}));
