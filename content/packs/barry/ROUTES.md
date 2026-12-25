# Barry decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 188) from the Barry test centre,
Unit 16, Business Support Centre, Hood Road, Innovation Quarter, The Waterfront, Barry, CF62 5QN (gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/barry-evidence.json`. A practice route, not an official one. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source: routepov.com's 3 recorded traces (Ffordd Y Mileniwm 3, Gladstone Bridge 3, Harbour Road 3, Hood Road 3, Barry Docks Link Road 2, Cardiff Road 2, Colcot Road 2, Ffordd y Mileniwm 2; the page lists only its most used roads).
Every road counted is on those traces; none has a second source. 

## Ffordd y Mileniwm and Broad Street (scene `barry-route-1`, 5.4 km): held

Barry, Ffordd y Mileniwm and Broad Street: eight challenges on a loop from the test centre on Hood Road: right at the lights on to Ffordd y Mileniwm, a signal crossing, round a block on Barry Island (Plymouth Road, Amherst Crescent, Bromfield Road, Clive Road) and back, the lights by the shops, pulling up and moving off, the Heol Ceiniog roundabout, left at the Gladstone Bridge roundabout on to Broad Street, and left at the lights on to Island Road.
Departure 51.39966, -3.27902; return 51.39970, -3.27894.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Hood Road on to Ffordd Y Mileniwm (51.39908, -3.27771) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Ffordd Y Mileniwm (51.39511, -3.27868) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Traffic lights, ahead: Ffordd Y Mileniwm at Ffordd Y Mileniwm (51.39576, -3.27905) | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Pull up on Ffordd Y Mileniwm (51.39945, -3.27586) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off (51.39946, -3.27582) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, ahead: Ffordd y Mileniwm at the Heol Ceiniog roundabout (51.40098, -3.27108) | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Roundabout, left: Gladstone Bridge at the Gladstone Bridge roundabout (51.40263, -3.27467) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Traffic lights, left: Broad Street on to Island Road (51.39969, -3.28234) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix.** Lights turning right (1), ahead (3) and left (8), a signal crossing (2), the pull-up and move-off pair (4, 5), and roundabouts ahead (6) and left (7). Not here: a right turn across traffic, emerging left or right, and a mini-roundabout. 

### Checker

`node tools/centres/check_route.mjs barry-1`: 5.4 km; **68%** on traced roads; 2 of 8 at known junctions; no NOT MET.

### Drives

`ROUTES=barry-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=barry-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: the drive alone, the right answers, traffic pattern 14 and Skip ahead pass (25 December 2026). Traffic pattern 4 does not: beyond the Heol Ceiniog roundabout a passing car comes 0.24 m from the learner's, which is standing (0.25 m is the least).

**Held, no button** (`HELD_ROUTES` in `src/decision/routes/index.ts`), until the owner has looked at it: only 3 traces cover these roads.

Route map: `content/sources/pass2/barry/barry-route-1.png`.
