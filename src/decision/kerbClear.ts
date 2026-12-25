import type {Vec2} from '../contracts';
import data from './kerbClear.json';

/**
 * Cars parked at the kerb, and posts (keep-left bollards, lamps, signs), that would stand in the way of a decision route: of
 * the learner's car on its planned way, or of a road user on its path. Each scene's (x, z) of those taken away. Written by
 * `KERB=<route ids or all> npx vitest run tests/unit/kerbClear.test.ts`: run it when a route's way, a road user's path or
 * a scene changes (the drive checks fail until it is).
 * Four are chosen by hand, so keep them: tolworth-route-1 (-242.3, 239.7), beside where the car waits to turn right
 * (passing it left the car too near an oncoming one); birmingham-garretts-green-route-2 (-400.6, 353.8), just past where
 * the car pulls up (it stopped out in the road, a cyclist 0.8 m away);
 * bodmin-route-3 (-437.8, -789.4), 12 m before a give way line (still out past it, the car waited astride the middle);
 * enniskillen-route-1 (633.4, -311.8), a speed limit sign's post the car's front corner caught on the mini-roundabout, and stood there for good.
 */
const SCENES=data as unknown as Record<string,[number,number][]>;
export const kerbClear=(scene:string):Vec2[]=>(SCENES[scene]??[]).map(([x,z])=>({x,z}));
