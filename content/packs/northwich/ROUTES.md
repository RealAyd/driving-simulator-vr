# Northwich decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 161) from the Northwich test centre,
4 Felix Road, Winnington, Northwich CW8 4BU (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/northwich-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 26 recorded traces (Moss Road 26, Penrhyn Road 25, Winnington Lane
24, Chester Road 23, Chester Way 17, Davenham Roundabout 14, Beach Road 13, School Lane 12). So every road is *likely*,
none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were
not read.

**Start and finish.** On Felix Road by the test centre (53.259585, -2.525993); the drive ends on Felix Road about 40 m
past it (53.259928, -2.525835), where the planner's last leg stops.

## Moss Road and Winnington Lane (scene `northwich-route-1`, 3.1 km)

Felix Road and Penrhyn Road, left on to Moss Road, left at the lights on to Chester Road, up the one-way Castle Street,
through the Chester Way lights, along Winnington Street and Winnington Lane, left at the lights into Moss Road, and left
into Penrhyn Road back to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Penrhyn Road on to Moss Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, left turn: Moss Road, left at the lights on to Chester Road | The lights at red, then green | Mirrors, signal left; stop at the line; look right and left, go on green |
| 3 | Pedestrian crossing (signals): Castle Street | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 4 | Traffic lights, ahead: Castle Street, the lights at Chester Way | The lights at red, then green | Interior mirror, slow down and stop; look right and left, go on green |
| 5 | Pull up on Winnington Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, left turn: Winnington Lane, left at the lights into Moss Road | The lights at red, then green | Mirrors, signal left; stop at the line; look right and left, go on green |
| 8 | Left turn, someone crossing the side road: Moss Road into Penrhyn Road | A pedestrian crossing the end of Penrhyn Road | Mirrors, signal left; wait; look in and left mirror, go |

**The mix**: emerging left (1), traffic lights turning left (2, 7) and ahead (4), a signal crossing (3), the pull-up and
move-off pair (5, 6) and a left turn with someone crossing the side road (8). **Not here: a roundabout, a
mini-roundabout, emerging right and a right turn across oncoming traffic**: the loop has no roundabout on it (the
Davenham Roundabout, on 14 traces, is outside the scene), and Castle Street is one way, so the loop can only be driven
anticlockwise and every turn is a left.

**Known junctions** (4 of 8 challenges, at 3 places): Penrhyn Road at Moss Road (1, 8), the Moss Road lights at Chester
Road (2) and the Winnington Lane lights at Moss Road (7), where traced roads meet (*our reading*: the source names
roads, not junctions).

**Challenge positions** (lat, lon): 1 53.259356, -2.527429; 2 53.255620, -2.526983; 3 53.256922, -2.521910;
4 53.258651, -2.518164; 5 and 6 53.262434, -2.523640; 7 53.263335, -2.528710; 8 53.259430, -2.527593.

### Checker

`node tools/centres/check_route.mjs northwich-1`: 3.1 km; 75% on likely roads. **67% counting only the traced roads
themselves**: the checker reads Winnington Street (255 m) as Winnington Lane. 4 of 8 at known junctions; closest
challenges 302 m apart, the pull-up and move-off pair aside. All rules met.

### Drive

`ROUTES=northwich-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on a straight of Winnington Lane: the nearest junction mouth is 26 m behind it across the road, no
bus stop within 60 m, about 0.4 m from the kerb. **The waiting pauses** were each looked at in the built app on an 844
x 390 phone screen: every road user waited for is in the picture, clear of the panel.

Fixed on the way: the pull-up was moved 150 m on. With the app's own parked cars, traffic pattern 14 had a car just
ahead of the learner turning into Penrhyn Road too, stopped in the junction for the same pedestrian.

No new examiner sentences: every instruction is one already recorded.
