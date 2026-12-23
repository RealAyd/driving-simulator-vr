# Gosforth decision route

One "Decisions only" practice route (the build-all order, row 35) from the Gosforth test centre, Sandy Lane, Gosforth, Newcastle upon Tyne, NE3 5HB
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/gosforth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 6 recorded traces (routepov.com), a small number. Roads used most: Great North Road, Killingworth Way and Sandy Lane 6, Great Lime Road and Station Road 4, Church Avenue, Church Road and Front Street 3.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Sandy Lane and Great North Road (scene `gosforth-route-1`, 3.4 km): ready

Right out of the test centre on to Sandy Lane, west to the Great North Road lights, right up Great North Road, right into Havannah Drive and round its loop, left back on to Great North Road, and left at the lights on to Sandy Lane towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: the test centre's road on to Sandy Lane | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Sandy Lane | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Traffic lights, right: Sandy Lane on to Great North Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Right turn across oncoming traffic: Great North Road into Havannah Drive | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging left: Havannah Drive on to Great North Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Traffic lights, left: Great North Road on to Sandy Lane | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Pull up on Sandy Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix:** emerging right and left (1, 5), a signal crossing (2), a right turn and a left turn at lights (3, 6), a right turn across traffic (4) and the pull-up and move-off pair (7, 8). Not here: a roundabout (Sandy Lane's, with Killingworth Way and Great Lime Road, is large and signalled, east of the test centre and off the loop) and a mini-roundabout (none near).

### Checker

`node tools/centres/check_route.mjs gosforth-1`: 3.4 km; **81%** on likely roads (Sandy Lane 1615 m, Great North Road 1135 m, Havannah Drive 481 m, primary-link-638752978 65 m, service-451586939 57 m, secondary-link-638752975 45 m, Pinewood Avenue 6 m, unclassified-23156895 3 m); 2 of 8 at known junctions
(Sandy Lane at Great North Road). All rules met.

### Drives

`ROUTES=gosforth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=gosforth-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
