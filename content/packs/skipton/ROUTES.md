# Skipton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 165) from the Skipton test centre,
Foundry House, Carleton Road, Skipton BD23 2BE (gov.uk's Find a driving test centre, read 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/skipton-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Carleton Road 15, Keighley Road 15, Skipton
Bypass 14, Otley Road 12, Rotary Way 12, Newmarket Street 11, Grassington Road 10, Broughton Road 9). So every road is
*likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots
and were not read. routepov.com last updated these traces on 21 February 2025, for the same address as today's.

**Start and finish.** On Carleton Road by the test centre (53.955716, -2.023964); the drive ends on Carleton Road
about 45 m past the start (53.955873, -2.023346), where the planner's last leg stops.

## Keighley Road and Rotary Way (scene `skipton-route-1`, 5.4 km)

Carleton Road, right at the lights on to Keighley Road, south past Cawder Lane and the Skipton Road roundabout, right
on to Rotary Way (the bypass), right at the next roundabout along Eller Lane, left at the mini-roundabout, and up
Carleton Road to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right turn: Carleton Road, right at the lights on to Keighley Road | The lights at red, then green | Mirrors, signal right; stop at the line; look right and left, go on green |
| 2 | Pull up on Keighley Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Keighley Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Roundabout, turn right (second exit): The end of Keighley Road, right, the second exit, on to Rotary Way | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Roundabout, turn right (second exit): Rotary Way at Eller Lane, right, the second exit, on to Eller Lane | A blue car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Mini-roundabout, left turn: Eller Lane at the Carleton Road mini-roundabout, left | A black car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Pedestrian stepping out: Carleton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: traffic lights turning right (1), the pull-up and move-off pair (2, 3), pedestrians stepping out (4, 8),
two large roundabouts (5, 6) and a mini-roundabout (7). **Not here: a crossing, emerging left or right and a right
turn across oncoming traffic**: every junction on the loop is lights or a roundabout. The crossings are in the town,
which the planner cannot reach from Keighley Road through the Swadford Street roundabout.

**Known junctions** (4 of 8): the Carleton Road lights at Keighley Road (1) and Keighley Road at Rotary Way (5), where
traced roads meet; Rotary Way at Eller Lane (6) and Eller Lane at Carleton Road (7), each on a traced road (*our
reading*: the source names roads, not junctions).

**Challenge positions** (lat, lon): 1 53.955465, -2.019922; 2 and 3 53.952307, -2.019215; 4 53.947590, -2.014929; 5
53.937749, -2.013019; 6 53.950624, -2.031347; 7 53.952357, -2.025989; 8 53.954786, -2.024782.

### Checker

`node tools/centres/check_route.mjs skipton-1`: 5.4 km; **86%** on likely roads (Keighley Road 2,157 m, Rotary Way
1,756 m, Carleton Road 716 m); 4 of 8 at known junctions; closest challenges 315 m apart, the pull-up and move-off
pair aside. All rules met.

### Drive

`ROUTES=skipton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on a straight of Keighley Road: the nearest junction mouth is 45 m ahead across the road, no bus
stop or parked car within 60 m, 0.4 m from the kerb. **The waiting pauses** were each looked at in the built app on an
844 x 390 phone screen: every road user waited for is in the picture, clear of the panel.

Fixed on the way: the pull-up and the Keighley Road pedestrian were moved 20 m on: in traffic pattern 14 the car
coming round at Eller Lane ran into a background car queueing out of the same exit.

No new examiner sentences: every instruction is one already recorded.
