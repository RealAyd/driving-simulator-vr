# Basingstoke decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 125) from the Basingstoke test centre, Brighton Hill Centre, Basingstoke RG22 4LR
(gov.uk's Find a driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/basingstoke-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Brighton Way 25, Winchester Road 22, Sullivan Road 20, Brighton Hill Roundabout and New Road 17, Grove Road 16, Hackwood Road 15, Hatch Warren Way 14). So every road is *likely*, none *confirmed*. New Road, Grove Road and Hackwood Road are in and beyond the town centre, outside the scene. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** On Brighton Hill, the estate road beside the test centre (51.24521, -1.11294), heading north-east to Sullivan Road; the drive comes back along Sullivan Road and ends on Brighton Hill (51.24491, -1.11335).

## Brighton Hill and Hatch Warren Way (scene `basingstoke-route-1`, 3.9 km)

Out of Brighton Hill and left on to Sullivan Road, right at the Brighton Way mini-roundabout, up Brighton Way to the Brighton Hill Roundabout, round to The Harrow Way, east to the Viables Roundabout, down Hatch Warren Way, right into Sullivan Road, all the way along it, and left into Brighton Hill.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, right: Sullivan Road at the Brighton Way mini-roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Traffic lights, right: Brighton Way on to The Harrow Way | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Pedestrian crossing (lights): The Harrow Way | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pedestrian stepping out: Hatch Warren Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Right turn across oncoming traffic: Hatch Warren Way into Sullivan Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pull up on Sullivan Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Pedestrian stepping out: Sullivan Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: a mini-roundabout, turning right (1), traffic lights at a roundabout, turning right (2), a signal crossing (3), pedestrians stepping out (4, 8), a right turn across oncoming traffic (5) and the pull-up and move-off pair (6, 7). **Not here:** emerging left and right. The way out of Brighton Hill on to Sullivan Road is one, but it is 110 m before the mini-roundabout, too close for both; the mini-roundabout is on two traced roads, so it was kept.

**Known junctions** (3 of 8): the mini-roundabout where Sullivan Road meets Brighton Way (1), the Brighton Hill Roundabout, which the source names (2), and Hatch Warren Way at Sullivan Road (5) (*our reading* unless the source names it: it lists roads, not junctions).

**Real layout.** The Brighton Hill Roundabout has lights on its approaches and on its ring; the challenge is the stop line at the top of Brighton Way. The Harrow Way is the fifth exit, so the examiner says to turn right rather than counting. The Viables Roundabout is driven round but not a challenge: it comes too soon after the crossing on The Harrow Way (under 300 m).

**Challenge positions** (lat, lon): 1 51.24603, -1.11377; 2 51.24924, -1.11146; 3 51.24906, -1.10054; 4 51.24671, -1.10100; 5 51.24444, -1.10298; 6 51.24775, -1.10345; 7 51.24778, -1.10345; 8 51.24790, -1.10925.

### Checker

`node tools/centres/check_route.mjs basingstoke-1`: 3.9 km; **73%** on likely roads; 3 of 8 at known junctions; spacing met (closest 302 m, the pull-up and move-off pair aside). All rules met. Longest roads: Sullivan Road 1558 m, The Harrow Way 846 m, Hatch Warren Way 509 m, Brighton Way 421 m, Brighton Hill Roundabout 234 m, Viables Roundabout 189 m, Brighton Hill 104 m, Winchester Road 16 m.

The checker's share counts the 104 m on Brighton Hill, the test centre's own estate road, as Brighton Way (it compares names without "Way" and "Hill"). Without it the share is 70%.

### Drive

`ROUTES=basingstoke-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run after the last change. **Listed.**

Fixed on the way (in the route): the instruction for the Brighton Hill lights is given 70 m earlier than first planned, so that a car ahead has cleared the lights before the scene stops. The pull-up was moved 200 m on along Sullivan Road, from 6 m short of the mouth of Tallis Gardens to a stretch clear of junctions and parked cars.

No new examiner sentences: every instruction is one already recorded.
