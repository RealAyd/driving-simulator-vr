# Chippenham decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 69) from the Chippenham test centre,
Unit 11, Cavalier Court, Bumpers Farm, Chippenham SN14 6LH (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/chippenham-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 41 recorded traces (Bumpers Way 39, West Cepen Way 38, Bristol
Road 37, Bumpers Farm 34, Bath Road 25, New Road 23, Langley Road and Malmesbury Road 22). So every road is *likely*,
none *confirmed*. Bath Road, New Road and Langley Road are in the town, outside the scene.

## Bristol Road and Woodlands Road (scene `chippenham-route-1`, 3.8 km)

North up Bumpers Way to the Bumpers Farm roundabout, third exit on to Bristol Road towards the town, through the two
mini-roundabouts into Hungerdown Lane, left along Redland, left on to Brook Street, left on to Woodlands Road, left on
to Bristol Road and back west through the mini-roundabouts to the Bumpers Farm roundabout, first exit into Bumpers Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Bumpers Way, before the roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pedestrian stepping out: Bristol Road, after the roundabout | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Bristol Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging left: Brook Street on to Woodlands Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Emerging left: Woodlands Road on to Bristol Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Bristol Road, east of Park Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Bristol Road, by Middlefield Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging left (5, 6), pedestrians stepping out (1, 2, 7, 8), the pull-up and move-off pair (3, 4). **Not
here: lights, a roundabout or mini-roundabout challenge, emerging right, a right turn across traffic and a pedestrian
crossing.** The Bumpers Farm roundabout (signalled) and the Hungerdown Lane mini-roundabouts are driven with no
challenge at them: a roundabout scenario is not in this batch's tools. The checker prints challenges 1 and 2 as
"roundabout" because they are within reach of the ring: they are pedestrian challenges on its approach and exit. A
second route should carry the roundabout, the mini-roundabouts and the Hungerdown Lane zebra.

**The end.** The estate has one way out, and the centre's car park has no named road the planner can turn into: the
route ends on Bumpers Way about 125 m past the roundabout, heading back to the centre (280 m further on).

### Checker

`node tools/centres/check_route.mjs chippenham-1`: 3.8 km; **65%** on likely roads (Bristol Road 1749 m, Bumpers Way
518 m, Bumpers Farm 163 m); 2 of 8 at known junctions (1 and 2, within 60 m of where Bumpers Way and Bristol Road meet
the Bumpers Farm roundabout); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=chippenham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**

Fixed on the way (in the route): the pull-up moved from Redland (cars parked at the kerb where the car would stop) to
Bristol Road.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
