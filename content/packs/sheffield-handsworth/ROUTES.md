# Sheffield (Handsworth) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 42) from the Handsworth test centre,
Orgreave Way, Handsworth, Sheffield S13 9LT (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/sheffield-handsworth-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 40 recorded traces from the current site (Retford Road 40, Orgreave Way 37, Handsworth
Road 29, Market Street and Orgreave Drive 27, Beaver Hill Road 25, Rotherham Road 23, Mosborough Parkway 21).
drivingtesttips.biz's lists start from the former Richmond Park Road site, so they count only for roads further out:
with them Retford Road, Beaver Hill Road and Market Street are *confirmed*; Orgreave Way *likely*.

**Start and finish.** Out along Orgreave Way (53.368500, -1.363935, facing south-west) and right on to Retford Road; back
right off Retford Road into Orgreave Way (53.368393, -1.364251). Map route line:
`content/sources/pass2/sheffield-handsworth/sheffield-handsworth-1.png`.

## Beaver Hill Road and Retford Road (scene `sheffield-handsworth-route-1`, 4.4 km)

North-west along Retford Road, left down Beaver Hill Road to Woodhouse, left on to Market Street and Station Road, north
by Furnace Lane, left at the lights on to Retford Road and back west to Orgreave Way.

| # | Challenge | Direction given at (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre, emerging right: Orgreave Way on to Retford Road | 53.368190, -1.364671 | A red car from the right | Mirrors, signal right; look right, give way; look right, left, right, go |
| 2 | Pedestrian stepping out: Beaver Hill Road | 53.369328, -1.371134 | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Beaver Hill Road | 53.365344, -1.371863 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | 53.364895, -1.371880 | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging, left turn: Beaver Hill Road on to Market Street | 53.358941, -1.365903 | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Traffic lights, left turn: Furnace Lane on to Retford Road | 53.365566, -1.352657 | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Pedestrian crossing at the traffic lights: Retford Road by Coalbrook Road | 53.366275, -1.358084 | A pedestrian on the crossing | Interior mirror, slow; wait at the line; look both ways, go on green |
| 8 | Right turn across oncoming traffic: Retford Road into Orgreave Way | 53.367321, -1.364565 | A grey car coming south-east | Mirrors, signal right; wait; check Orgreave Way, turn |

New examiner sentences: none.

**The mix**: emerging right (1) and left (5), a pedestrian stepping out (2), the pull-up and move-off pair (3, 4), lights
(6), a signal crossing (7), a right turn (8). **Not here: a roundabout or a mini-roundabout**: none on this loop
(Mosborough Parkway's roundabouts are 2 km south-east, for route 2).

**Checked against the review findings.** The pull-up on Beaver Hill Road is 94 m past the Flockton Crescent bus stop and
110 m short of the Fire Service Training Centre stops, with no side road within 10 m either side and no zig-zags; no
cars parked at the kerb there in the scene. Orgreave Way is the first road on the right after the last direction (Old
Retford Road, between, is on the left). The red, blue and grey cars each cross the car's way; the pedestrian at the
signal crossing is on the far (north) footway when the lights turn green. No speed is stated.

**Known junctions** (3 of 8, our reading where two traced roads meet): Orgreave Way and Retford Road (1, 8) and Beaver
Hill Road and Market Street (5).

### Checker

`node tools/centres/check_route.mjs sheffield-handsworth-1`: 4.4 km; **69%** on confirmed or likely roads (Beaver Hill
Road 1454 m, Retford Road 1339 m, Orgreave Way 169 m, Market Street 70 m; Station Road 775 m and Furnace Lane 506 m are
not on the traces' top list); 3 of 8 at known junctions; spacing met (closest 440 m, the pull-up and move-off pair aside).
All rules met.

### Drive

`ROUTES=sheffield-handsworth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the start moved 35 m up Orgreave Way (starting where the way back ends, the car counted
every challenge as passed); with traffic, a car queuing at the red crossing on Retford Road held the car to a crawl where
the decision is taken on the move, so the crossing's approach is kept clear.
