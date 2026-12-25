# Nottingham (Chilwell) decision route

**50% of the route is on traced roads, under 60%.** Swiney Way and Ranson Road, about 1.9 km, are the way back and are not named by the source; Derby Road, Bramcote Lane, Toton Lane and Bramcote Avenue are 2 km and more to the north.

One "Decisions only" practice route (the build-all order, row 32) from the Nottingham (Chilwell) test centre, Unit 24, Eldon Business Park, Eldon Road, Beeston, NG9 6DZ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/nottingham-chilwell-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 25 recorded traces (routepov.com). Roads used most: Eldon Road and Nottingham Road 25, Derby Road 21, High Road 20, Bramcote Lane and Toton Lane 17, Stapleford Lane 16, Bramcote Avenue 15.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Nottingham Road and High Road (scene `nottingham-chilwell-route-1`, 3.9 km): ready

Up Eldon Road, left at the lights along Nottingham Road, right at the lights up High Road and Stapleford Lane, right at the lights on to Swiney Way, and back along Ranson Road into Eldon Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Eldon Road on to Nottingham Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Traffic lights, ahead: Nottingham Road at Barton Lane | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 3 | Traffic lights, right: Nottingham Road on to High Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Traffic lights, right: Stapleford Lane on to Swiney Way | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Pull up on Swiney Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian crossing (lights): Swiney Way | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Roundabout, ahead: Swiney Way at the Ranson Road roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |

**The mix:** lights left, ahead and right (1, 2, 3, 4), the pull-up and move-off pair (5, 6), a signal crossing (7) and a roundabout (8). Not here: a mini-roundabout (none near) and emerging: every junction on the loop has lights or a roundabout. The two right turns are at lights.

### Checker

`node tools/centres/check_route.mjs nottingham-chilwell-1`: 3.9 km; **50%** on likely roads (Swiney Way 1382 m, Nottingham Road 950 m, Ranson Road 521 m, High Road 427 m, Stapleford Lane 420 m, Eldon Road 177 m, Barton Lane 7 m, Portland Road 4 m); 2 of 8 at known junctions
(Nottingham Road at Eldon Road; Nottingham Road at High Road). All rules met.

### Drives

`ROUTES=nottingham-chilwell-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=nottingham-chilwell-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).

### After the review, 25 December 2026

Challenges 6 and 7 are 240 m apart, not 300: the place to pull up moved 70 m on, off the bend and past the bus stop, and the crossing after it is where it is.
