# Darlington decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 85) from the Darlington test centre,
DVSA, High Point Business Park, Yarm Road, Darlington DL1 4PW (gov.uk's Find a driving test centre, checked 22 December 2026: DVSA, High Point Business Park, Yarm Road, Darlington, DL1 4PW, the site not moved). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/darlington-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 16 recorded traces (routes last updated 27 October 2026). Its page lists
the eight roads used most, with the number of traces on each: Yarm Road 16, St Cuthberts Way 9, Neasham Road 7, Coniscliffe Road 6, Grange Road 6, Haughton Road 6, Parkgate 6, Blands Corner 5. So every road is *likely*, none *confirmed*.
Only Yarm Road is in the scene (1.2 km each way round the centre): the other seven are in and round the town centre, 2 to 4 km west, and were not placed. The route's share is Yarm Road alone, 1,891 m of 3.1 km. fskdriving.co.uk has no page for this centre; YouTube route videos were not read (titles
only would add no roads).

**Start and finish.** gov.uk's pin (54.51879, -1.51245) is in the business park's car park, south of Yarm Road; an unnamed service road joins it to Yarm Road (named "Driving Test Centre" in our copy, `osm-patches.json`). The drive starts on that road (54.51868, -1.51228), turns left on to Yarm Road (54.51962, -1.51157) and comes back in by the same road. Not checked on imagery from this machine.

## Yarm Road and Geneva Road (scene `darlington-route-1`, 3.1 km)

Out of the test centre's road and left on to Yarm Road, west over the McMullen Road roundabout, past the signal crossing to the Geneva Road lights, left down Geneva Road, left at the mini-roundabout along Harris Street, left up Estoril Road, right on to Yarm Road, east over the roundabout (second exit) and left into the test centre's road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Leaving the test centre: left on to Yarm Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Yarm Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian crossing (signals): Yarm Road | A pedestrian crossing, the lights at red | Interior mirror, slow down; wait; look both ways along the crossing, go |
| 5 | Traffic lights, left turn: Yarm Road on to Geneva Road | The lights at red, then green | Mirrors, signal left; wait at the line; look right and left, go on green |
| 6 | Mini-roundabout, turn left: Geneva Road at the Harris Street mini-roundabout | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Pedestrian stepping out: Harris Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, ahead: Yarm Road at the McMullen Road roundabout (not counted by number: Yarm Road Retail Park's entrance, which the scene leaves out, comes before the car's exit) | A grey car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix**: emerging left (1), the pull-up and move-off pair (2, 3), a signal pedestrian crossing (4), traffic lights with a left turn (5), a mini-roundabout (6), a pedestrian stepping out (7), a roundabout (8). **Not here: emerging right and a right turn across oncoming traffic**: the loop's turns off Yarm Road are at lights and a mini-roundabout, and the turn right on to Yarm Road on the way back is not asked. A second route should carry them.

### Checker

`node tools/centres/check_route.mjs darlington-1`: 3.1 km; **61%** on likely roads (Yarm Road 1,891 m); 3 of 8 at
known junctions (1, where the centre's road joins Yarm Road, 5, the Geneva Road lights, and 8, the McMullen Road roundabout: all on the traced road, our reading, not junctions the source names; the checker also counts 2, said 100 m past the roundabout); spacing met. All rules met, with the review checks (next road, gaps of 4 s and 5 s, road users reaching the car's way).

### Drive

`ROUTES=darlington-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Engine limits met (recorded, not changed): Yarm Road between the centre and Estoril Road is driven both ways; on the way out the planner takes the roundabout by its one-way link pieces, so the roundabout challenge is on the way back, where the way is on the ring.

New examiner sentences: none (every instruction is one already recorded).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
