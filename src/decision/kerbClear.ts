import type {Vec2} from '../contracts';
import data from './kerbClear.json';

/**
 * Cars parked at the kerb, and posts (keep-left bollards, lamps, signs), that would stand in the way of a decision route: of
 * the learner's car on its planned way, or of a road user on its path. Each scene's (x, z) of those taken away. Written by
 * `KERB=<route ids or all> npx vitest run tests/unit/kerbClear.test.ts`: run it when a route's way, a road user's path or
 * a scene changes (the drive checks fail until it is).
 * Some are chosen by hand, so keep them: tolworth-route-1 (-242.3, 239.7), beside where the car waits to turn right
 * (passing it left the car too near an oncoming one); birmingham-garretts-green-route-2 (-400.6, 353.8), just past where
 * the car pulls up (it stopped out in the road, a cyclist 0.8 m away); birmingham-south-yardley-route-1 (291.2, -620.3), at the
 * stop line of the Coventry Road lights (the car waited beside it, on the wrong side of the road); cardiff-llanishen-route-3
 * (-112.8, 343.8), opposite Lambourne Crescent (a bus passing the waiting car went through it); bodmin-route-1
 * (-248.5, 111.9) and bodmin-route-3 (-437.8, -789.4), 12 to 15 m before a give way line (still out past it, the car waited astride the middle); enniskillen-route-1
 * (633.4, -311.8), a speed limit sign's post the car's front corner caught on the mini-roundabout, and stood there for good;
 * kirkcaldy-route-1 (-600.6, 550.9) and (-605.8, 552.8), which hid the pedestrian stepping out in Miller Street.
 * Where a parked car a few metres off had the car standing out over the middle at a line, at a pull-up or for someone crossing
 * (25 December 2026): huddersfield-route-1 (79.2, -272.8); birmingham-kingstanding-route-3 (-792.1, -766.5);
 * cambridge-brookmount-court-route-1 (-558.9, -215.4), (-551.8, -228.3); chesterfield-route-2 (141.7, 142), (139.4, 147);
 * norwich-peachman-way-route-1 (161.9, 907.6), (116.2, 940.3); stevenage-route-2 (433, -225.6), (422.2, -228.2), (-492.8, -192.3);
 * heckmondwike-route-1 (321.3, 9.6), (299.8, 13.3); larne-route-1 (-90, -231.4), (-85.1, -241.6); ludlow-route-1 (-412, 90.4);
 * abergavenny-route-1 (146.4, 467.1); ullapool-route-1 (-283.1, 369.7), (-289.4, 349.3), (-293.2, 337.8);
 * newton-abbot-route-1 (17.2, 288.1), (-14.6, -275.7); huntly-route-1 (134.1, -73.2), (129.7, -64.3), (-140.2, -96.4).
 */
const SCENES=data as unknown as Record<string,[number,number][]>;
export const kerbClear=(scene:string):Vec2[]=>(SCENES[scene]??[]).map(([x,z])=>({x,z}));
