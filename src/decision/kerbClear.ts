import type {Vec2} from '../contracts';
import data from './kerbClear.json';

/**
 * Cars parked at the kerb that would stand in the way of a decision route: of the learner's car on its planned way, or
 * of a road user on its path. Each scene's (x, z) of those taken away. Written by
 * `KERB=<route ids or all> npx vitest run tests/unit/kerbClear.test.ts`: run it when a route's way, a road user's path or
 * a scene changes (the drive checks fail until it is).
 */
const SCENES=data as unknown as Record<string,[number,number][]>;
export const kerbClear=(scene:string):Vec2[]=>(SCENES[scene]??[]).map(([x,z])=>({x,z}));
