# Dumfries decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 166) from the Dumfries test centre,
161 Brooms Road, Dumfries DG1 2SH (gov.uk's Find a driving test centre, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/dumfries-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 28 recorded traces (Brooms Road 28, Dumfries Bypass 24, Cuckoo
Bridge Roundabout 23, Edinburgh Road 20, Academy Street 18, Lockerbie Road 18, St Michael's Bridge Road 18, Annan Road
17). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages
are closed to robots and were not read.

**Start and finish.** On Brooms Road by the test centre (55.069031, -3.596374); the drive ends on Brooms Road about 70
m past the start (55.068656, -3.597317), where the planner's last leg stops.

## Annan Road and Lockerbie Road (scene `dumfries-route-1`, 2.3 km)

Brooms Road, left at the mini-roundabout on to Annan Road, right at the roundabout along Cornwall Mount, right at the
next one along St Mary's Street, ahead on to Lockerbie Road, right into Balmoral Avenue, by Braemar Avenue and
Balmoral Road left on to Annan Road, and right at the mini-roundabout on to Brooms Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, left turn: Brooms Road at the Annan Road mini-roundabout, left | A white car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Pull up on Annan Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, turn right: Cornwall Mount at the St Mary's Street roundabout, right, on to St Mary's Street | A blue car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Pedestrian stepping out: Lockerbie Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Right turn across oncoming traffic: Lockerbie Road into Balmoral Avenue | A black car coming along Lockerbie Road | Mirrors, signal right; wait; check in, go |
| 7 | Emerging left: Balmoral Road on to Annan Road | An orange car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Pedestrian stepping out: Brooms Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: a mini-roundabout (1), the pull-up and move-off pair (2, 3), a large roundabout (4), pedestrians stepping
out (5, 8), a right turn across oncoming traffic (6) and emerging left (7). **Not here: traffic lights, a crossing and
emerging right**: the junction lights are towards the town centre, off this loop; two signal crossings on Annan Road
are driven through, each within 300 m of another challenge.

**Known junctions** (3 of 8): Brooms Road at Annan Road (1), where traced roads meet, Balmoral Avenue at Lockerbie
Road (6) and Balmoral Road at Annan Road (7), each on a traced road (*our reading*: the source names roads, not
junctions).

**Real layout.** At the St Mary's Street roundabout the map has a service exit that the scene leaves out, so the
instruction says "turn right" with no exit number. The right turn into Balmoral Avenue is the second road on the
right: Balmoral Road is the first.

**Challenge positions** (lat, lon): 1 55.070217, -3.593544; 2 and 3 55.070342, -3.598176; 4 55.071782, -3.602615; 5
55.072694, -3.599031; 6 55.073147, -3.594682; 7 55.070469, -3.594929; 8 55.069108, -3.596057.

### Checker

`node tools/centres/check_route.mjs dumfries-1`: 2.3 km; **64%** on likely roads (Annan Road 583 m, Brooms Road 532 m,
Lockerbie Road 354 m); 3 of 8 at known junctions; closest challenges 302 m apart, the pull-up and move-off pair aside.
All rules met.

### Drive

`ROUTES=dumfries-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on a straight of Annan Road: the nearest junction mouth is 19 m ahead across the road, no bus stop
within 60 m, about 0.35 m from the kerb. **The waiting pauses** were each looked at in the built app on an 844 x 390
phone screen: every road user waited for is in the picture, clear of the panel.

No new examiner sentences: every instruction is one already recorded.
