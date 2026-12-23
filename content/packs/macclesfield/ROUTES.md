# Macclesfield decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 128) from the Macclesfield test centre, Unit 4 Bailey Court, Green Street, Macclesfield SK10 1JQ
(gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/macclesfield-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces (The Silk Road 30, Buxton Road 25, Green Street 24, Hibel Road 23, Cumberland Street 19, London Road 17, Park Lane and Park Street 16). So every road is *likely*, none *confirmed*. London Road is south of the scene; Cumberland Street and Park Lane are west of the loop. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** On the test centre's way in from Green Street (53.25742, -2.12026), heading out to it; the drive ends back on it (53.25793, -2.12062).

## Hibel Road and The Silk Road (scene `macclesfield-route-1`, 3.6 km)

Left up Green Street, left on to Buxton Road, right at the lights on to The Silk Road, left at the roundabout along Hibel Road, left down Churchill Way, across the Union Street roundabout, left at the next into Park Street, right at the lights along Park Green, left at the Mill Lane lights on to The Silk Road, right at the lights on to Buxton Road, right into Green Street and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Green Street on to Buxton Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Hibel Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Roundabout, left: Churchill Way at the Union Street roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Traffic lights, right: Park Street on to Park Green | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Traffic lights, ahead: The Silk Road at Brook Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 6 | Right turn across oncoming traffic: Buxton Road into Green Street | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pull up on Green Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging left (1), a signal crossing (2), a roundabout (3), traffic lights, turning right (4) and going ahead (5), a right turn across oncoming traffic (6) and the pull-up and move-off pair (7, 8). **Not here:** a mini-roundabout (none on the traced roads in reach) and emerging right.

**Known junctions** (4 of 8): Green Street at Buxton Road, met once each way (1, 6), the Hibel Road lights (2) and the lights at the end of Park Street (4) (*our reading* unless the source names it: it lists roads, not junctions).

**Real layout.** Churchill Way is on both sides of the Union Street roundabout: it is the first exit, so the car signals left. The lights at Buxton Road and The Silk Road are driven through twice but not a challenge: each time they are too close to the turn at Green Street.

**Challenge positions** (lat, lon): 1 53.25970, -2.11949; 2 53.26326, -2.12544; 3 53.25632, -2.12684; 4 53.25588, -2.12316; 5 53.25649, -2.12028; 6 53.25983, -2.11963; 7 53.25790, -2.11994; 8 53.25788, -2.11994.

### Checker

`node tools/centres/check_route.mjs macclesfield-1`: 3.6 km; **65%** on likely roads; 4 of 8 at known junctions; spacing met (closest 301 m, the pull-up and move-off pair aside). All rules met. Longest roads: The Silk Road 920 m, Churchill Way 821 m, Green Street 524 m, Hibel Road 380 m, Buxton Road 375 m, Park Green 184 m, Park Street 150 m, Driving Test Centre 97 m.

### Drive

`ROUTES=macclesfield-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run after the last change. **Listed.**

Fixed on the way (in the route), with the parked cars the app uses (the drive test had another set, and cars stood either side of the pull-up): three cars are parked on the other side of Green Street, which leaves the car's side clear to pull up. The pull-up could not move along instead: earlier is under 300 m from the right turn into Green Street, and later is at Glegg Street.

Fixed on the way (in the route): the car's line moved 0.8 m to the right on the way on to the Park Street roundabout (the car touched the pavement for a moment); background traffic is kept out of the middle of the Silk Road lights until the car has turned there (an oncoming car and the learner's stopped nose to nose), and off the narrow end of Churchill Way past the Union Street roundabout.

No new examiner sentences: every instruction is one already recorded.
