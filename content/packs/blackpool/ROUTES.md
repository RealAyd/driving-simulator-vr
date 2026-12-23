# Blackpool decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 102) from the Blackpool test centre,
Unit 8, The Pavilions, Avroe Crescent, Blackpool FY4 2DP (gov.uk's centre finder, read 22 December 2026: the centre
moved here, all tests from 15 April 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/blackpool-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces, last updated 30 October 2026, so taken from
the current site (Amy Johnson Way, Avroe Crescent and Squires Gate Lane 15 of 15, The Pavilions 13, Midgeland Road 10,
Progress Way 9, Common Edge Road and School Road 6). So every road is *likely*, none *confirmed*.

## Amy Johnson Way and Common Edge Road (scene `blackpool-route-1`, 3.5 km)

From The Pavilions along Avroe Crescent, right on to Amy Johnson Way, right into Amy Johnson Way's southern loop and
east along it, on to Vickers Way, left at the lights on to Common Edge Road, north through the School Road lights, left
at the lights on to Squires Gate Lane, west along it, left at the lights into Amy Johnson Way, ahead at its roundabout
and right back into Avroe Crescent. The route ends on Avroe Crescent, about 80 m short of The Pavilions.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Avroe Crescent on to Amy Johnson Way | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Amy Johnson Way into its southern loop | A red car coming along Amy Johnson Way (it turns into Canberra Court behind the car) | Mirrors, signal right; wait; check in, go |
| 3 | Pull up on Amy Johnson Way | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, left turn: Vickers Way on to Common Edge Road | A pedestrian crossing the road turned into, the lights red | Mirrors, signal left, slow; wait; check, go on green |
| 6 | Pedestrian stepping out: Common Edge Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Traffic lights and pedestrian crossing, left turn: Common Edge Road on to Squires Gate Lane | A pedestrian on the signal crossing of the left turn lane, the lights red | Mirrors, signal left, slow; wait; check, go on green |
| 8 | Roundabout, ahead (second exit): Amy Johnson Way | A black car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix**: emerging right (1), a right turn across oncoming traffic (2), the pull-up and move-off pair (3, 4), traffic
lights (5, 7), a signal pedestrian crossing (7), someone stepping out (6) and a roundabout (8). **Not here: a
mini-roundabout and emerging left**: the scene's mini-roundabouts are on service roads off the traced roads (and one on
Redwood Boulevard, north of Progress Way), and every junction this loop leaves by a left turn has lights. The right
turn back into Avroe Crescent is 110 m past the roundabout, inside the 300 m spacing, so it is driven without a
challenge.

**Known junctions** (3 of 8): Avroe Crescent's end on Amy Johnson Way (1), the Common Edge Road, Squires Gate Lane and
Progress Way lights (7), and the Amy Johnson Way roundabout (8): each *our reading* (roads on the traces meet there;
the roundabout is on the stretch of Amy Johnson Way every trace drives).

### Checker

`node tools/centres/check_route.mjs blackpool-1`: 3.5 km; **82%** on likely roads (Amy Johnson Way 1012 m, Common
Edge Road 803 m, Squires Gate Lane 777 m, Avroe Crescent 240 m, The Pavilions 44 m; Vickers Way, 537 m, is on no
trace); 3 of 8 at known junctions; spacing met (closest 305 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=blackpool-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the stops at the two sets of lights moved back to where the car stands at a red
light, about 4.5 m short of the stop line (placed nearer the line, the car never reached the stop and the drive stood
there); the blue car's path on Amy Johnson Way started past the cars parked at the kerb on the bend; the red car turns
right into Canberra Court behind the waiting car, before the next cars parked on its side; the cyclist passes 2.5 m out
from the car pulled up (2.1 m was under the 2.2 m the drive check asks for).

Not asked of the learner here: the Common Edge Road and School Road lights, the Squires Gate Industrial Estate lights
and the Amy Johnson Way lights are driven through with no challenge (the car waits at red by itself).

The pedestrian's pause on Common Edge Road is 38 m off (at 53 m they were too small to see on a phone); **6 of 6** after that.
The way is eased 0.3 m right round the corner at (-544, -178) in the scene, where the car's middle touched the pavement.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
