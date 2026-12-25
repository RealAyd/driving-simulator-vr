# Southall (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 93) from the Southall (London) test
centre, 295 Allenby Road, Southall UB1 2HD (checked on gov.uk's Find a driving test centre, 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/southall-london-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 27 recorded traces from 295 Allenby Road (Ruislip Road 27,
Allenby Road 25, The Broadway 24, Uxbridge Road 22, Western Avenue 21, Greenford Road 18, Church Road and Mornington
Road 14). So every road is *likely*, none *confirmed*. fskdriving.co.uk and YouTube were not read in this pass.

## Allenby Road and Ruislip Road (scene `southall-london-route-1`, 2.7 km)

North up Allenby Road, right on to Ruislip Road, south-east along it past Mornington Road to The Broadway, right into
Mansell Road, round by Ellesmere Road, Portland Crescent and Mansell Road again, right on to Fermoy Road, left on to
Mornington Road and right at the mini-roundabout back on to Allenby Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Allenby Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Allenby Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Signal crossing: Ruislip Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 5 | Pedestrian stepping out: Ruislip Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Right turn across oncoming traffic: The Broadway into Mansell Road | A white car oncoming | Mirrors, signal right; wait; check the side road, turn |
| 7 | Crossroads, right turn across oncoming traffic: Mansell Road into Fermoy Road | A blue car coming from the road ahead | Mirrors, signal right; wait; look right and left, go |
| 8 | Mini-roundabout, turn right: Mornington Road to Allenby Road | A black car coming round from the right | Mirrors, signal right; look right, give way; look right, go |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning right, wait for the car coming the other way (7).

**The mix**: the pull-up and move-off pair (1, 2), pedestrians stepping out (3, 5), a signal crossing with its lights
(4), a right turn across oncoming traffic (6), emerging right (7) and a mini-roundabout (8). **Not here: a roundabout
and emerging left**: the nearest roundabout is where Ruislip Road meets Lady Margaret Road, 400 m west of the loop,
and every give way on this loop is a right turn.

**Known junctions** (2 of 8): Mornington Road's end on Ruislip Road (5, given beside it) and the Allenby Road and
Mornington Road mini-roundabout (8), each where two traced roads meet (*our reading*). The Allenby Road end on Ruislip
Road, also known, is driven but not assessed: the signal crossing 40 m on and the spacing rule leave no room for it.

**Start and finish.** Leaves from Allenby Road by the centre (-235, 246 in the scene) heading north; ends on Allenby
Road about 50 m short of the centre, coming up from the mini-roundabout (the planner ends a route at the last junction
it takes).

### Checker

`node tools/centres/check_route.mjs southall-london-1`: 2.7 km; **67%** on likely roads (Allenby Road 796 m, Ruislip
Road 757 m, Mornington Road 186 m, The Broadway 48 m); 2 of 8 at known junctions; spacing met (closest 302 m, the
pull-up and move-off pair aside); the review checks (next-road wording, gaps, the road user waited for) pass. All
rules met.

### Drive

`ROUTES=southall-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**
(run after the last change). **Listed.**

Fixed on the way (in the route): the pull-up moved from beside cars parked on the far kerb to a clear stretch before
Bycroft Road, which the cyclist turns into, and then 8 m back, 12 m clear of Braund Avenue; the first pedestrian moved clear of a parked car; the quiet circle at the
Mansell Road turn made smaller, so a car waiting in Mansell Road's mouth is not held inside it (traffic pattern 14).
