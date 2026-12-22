# Crewe decision route

**Evidence weak: 50% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 132) from the Crewe test centre, 6 Nile
Street, Crewe CW2 7LL (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/crewe-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 45 recorded traces. Its page lists only the eight roads used most
(Nantwich Road 38, Crewe Road 37, West Street 29, Nelson Street 25, Brooklyn Street 23, Edleston Road 22, Middlewich
Road 22, Nile Street 22), so a road outside those eight counts as untraced here even if tests use it. Every road is
*likely*, none *confirmed*.

## Nantwich Road and Edleston Road (scene `crewe-route-1`, 2.8 km)

West along Nile Street, left down Walthall Street, left along Nantwich Road, left at the lights up Edleston Road, over
the Oak Street lights, right round High Street and Cross Street, west along Oak Street and Wistaston Road, left down
Walthall Street, left along Stalbridge Road and right down Nelson Street to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Nile Street on to Walthall Street | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging left: Walthall Street on to Nantwich Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Traffic lights, left turn: Nantwich Road into Edleston Road | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 4 | Pedestrian crossing: Edleston Road, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 5 | Traffic lights, ahead: Edleston Road at Oak Street | (lights red) | Interior mirror, stop at the line; go on green |
| 6 | Pull up on Walthall Street | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 7 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 8 | Right turn across oncoming traffic: Stalbridge Road into Nelson Street | A grey car coming the other way | Mirrors, signal right; wait; look into the road, turn |

**The mix**: emerging left (1, 2), lights (3, a left turn; 5, ahead), a signal crossing (4), the pull-up and move-off
pair (6, 7), a right turn across traffic (8). **Not here: a roundabout, a mini-roundabout and emerging right**: the
loop has no roundabout of either kind (the scene's two mini-roundabouts are in the town centre, north of it), and it is
driven anticlockwise, so its give ways are left turns.

**Known junctions** (2 of 8): Nile Street by the centre, at Nelson Street (1), and the lights where Nantwich Road
meets Edleston Road, just past Brooklyn Street (3): where two traced roads meet (*our reading*).

**The end.** The route ends where Nelson Street meets Nile Street, at the centre's corner.

### Checker

`node tools/centres/check_route.mjs crewe-1`: 2.8 km; **50%** (50.3% unrounded: just over the bar) on likely roads
(Edleston Road 821 m, Nantwich Road 298 m, Nile Street 187 m, and Nelson Street); 2 of 8 at known junctions; spacing met (closest 300 m, the pull-up and
move-off pair aside). All rules met.

### Drive

`ROUTES=crewe-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the way held 0.5 m to the left round the corner from High Street into Cross Street
(a wheel on the pavement) and 0.4 m to the left waiting to turn into Nelson Street (the oncoming car, out round cars
parked on Stalbridge Road, passed within 2.2 m) (`shifts`); the Oak Street lights held until the car is over the far
stop line (it was marked as running a red light there); the pull-up put on the north end of Walthall Street, clear of
two cars parked there in the app; three cars parked on Stalbridge Road left out (`src/decision/kerbClear.json`: they pushed the
oncoming car over to the learner's side); background traffic kept off the side road beside the last challenge.

**To know**: the route starts on Nile Street 65 m east of the centre's corner. Started 30 m nearer, the share is 49.8%
(shown as 50% by the checker, but under the bar). A loop with Brooklyn Street (traced) instead of Walthall Street's south end is shorter than eight
challenges need; the planner cannot turn left from Edleston Road at the Oak Street crossroads, so the way goes round by
High Street and Cross Street.
