# Barnstaple decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 151) from the Barnstaple test centre,
Unit 1A, Benning Court (off Riverside Road), Pottington Industrial Estate, Barnstaple EX31 1AB (gov.uk's Find a
driving test centre, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/barnstaple-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 10 recorded traces (Barnstaple Western
Bypass 10, Benning Court 10, Pilland Way 10, Riverside Road 10, Upcott Avenue 10, Pilton Causeway 9, Ashleigh Road 7,
Braunton Road 7; the page lists only these eight). Every road is *likely*, none *confirmed*. Older route lists for
this centre leave from an old site and are not used (named in the evidence file). fskdriving.co.uk could not be read
from this machine (22 December 2026); YouTube was not searched.

## Braunton Road and Pilton Causeway (scene `barnstaple-route-1`, 4.1 km)

Out of Benning Court, right along Riverside Road, left on to the Western Bypass, right at the lights along Braunton
Road and Rolle Street, left at the first roundabout and on at the second to Pilton Causeway, left along Pilton Quay
and Fair View, right at the lights along Braunton Road, left down Pilland Way, right along Riverside Road and left
into Benning Court. Departure 51.08489, -4.08311; return 51.08505, -4.08297 (the route ends in Benning Court, at the
centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Benning Court on to Riverside Road (51.08559, -4.08305) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Riverside Road (51.08451, -4.07890) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off (51.08450, -4.07886) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, right: the Western Bypass on to Braunton Road (51.08556, -4.07357) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Roundabout, left: Rolle Street at the Rolle Street roundabout (51.08281, -4.06201) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pedestrian stepping out: Pilton Quay (51.08528, -4.06245) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Traffic lights, right: Fair View on to Braunton Road (51.08398, -4.06579) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 8 | Emerging right: Pilland Way on to Riverside Road (51.08452, -4.07870) | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: emerging right (1, 8), the pull-up and move-off pair (2, 3), lights (4, 7), a roundabout (5), a
pedestrian stepping out (6). **Not here: a mini-roundabout, emerging left, a pedestrian crossing and a right turn
across traffic at a junction without lights.** No mini-roundabout is in reach; the crossings on the route are part of
the Bypass lights. Both lights challenges are right turns.

Braunton Road between the two sets of lights and part of Riverside Road are driven both ways.

### Map fixes (`osm-patches.json`)

The B3149 between Rolle Street and the roundabout (three pieces, 47 m) and the 18 m of the A39 where Pilton Quay joins
have no name on the map; the planner does not turn on to an unnamed road under 40 m, so each is named as the road it
carries on.

### Checker

`node tools/centres/check_route.mjs barnstaple-1`: 4.1 km; **80%** on likely roads; 6 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=barnstaple-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/barnstaple/barnstaple-route-1.png`.
