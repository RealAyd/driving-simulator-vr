# Merthyr Tydfil decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 149) from the Merthyr Tydfil test
centre, Merthyr Industrial Park, Pentrebach, Merthyr Tydfil CF48 4DR (gov.uk's Find a driving test centre, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/merthyr-tydfil-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 17 recorded traces (Merthyr Road 17, High
Street 16, Pentrebach Road 13, Plymouth Street 13, Avenue de Clichy 11, Brecon Road 9, Court Street 9, Bethesda Street
8; the page lists only these eight). Every road is *likely*, none *confirmed*. Older route lists for this centre leave
from an old site and are not used (named in the evidence file). High Street, Avenue de Clichy, Brecon Road, Court
Street, Bethesda Street and Plymouth Street are in the town centre, 2 to 3 km north, and are not on this route.
fskdriving.co.uk could not be read from this machine (22 December 2026); YouTube was not searched.

## Merthyr Road and Leo's Roundabout (scene `merthyr-tydfil-route-1`, 4.6 km)

Out of Merthyr Industrial Park, left along Merthyr Road through the crossing and over the first roundabout, right
round the Pentrebach Road roundabout, back along the retail park road to Leo's Roundabout, right down the A4060, over
the roundabout on to Merthyr Road and right into the industrial park. Departure 51.72008, -3.35514; return 51.71943,
-3.35421 (the estate road by the centre).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the test centre on to Merthyr Road (51.71949, -3.35237) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Merthyr Road (51.72187, -3.35605) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off (51.72189, -3.35608) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian crossing (lights): Merthyr Road (51.72478, -3.36183) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Roundabout, right: Merthyr Road at the Pentrebach Road roundabout (51.73243, -3.36863) | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Pedestrian stepping out: the retail park road (51.72966, -3.36386) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Roundabout, right: the retail park road at Leo's Roundabout (51.72797, -3.36119) | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Merthyr Road into the test centre (51.71959, -3.35231) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging left (1), the pull-up and move-off pair (2, 3), a signal crossing (4), roundabouts (5, 7), a
pedestrian stepping out (6), a right turn across traffic (8). **Not here: junction lights, a mini-roundabout and
emerging right.** No junction lights are in reach (the two sets on the map are at crossings); the one mini-roundabout
is on Dyffryn Road, untraced.

Merthyr Road between the industrial park and the first roundabout is driven both ways (the centre has one way in). The
first roundabout (Merthyr Road and the A4060) is driven twice with no challenge. The retail park road and the A4060
link have no name on the map; the notes call the first "the retail park road". Speed limits in the scene: 40 mph on
Merthyr Road and the A4060, 30 mph on the retail park road.

### Map fixes (`osm-patches.json`)

Merthyr Industrial Park's way in and estate road are named "Driving Test Centre", so the car can start and finish by
DVSA's position. The 27 m approach on to Leo's Roundabout has no name; the planner does not turn on to an unnamed road
under 40 m, so it is named as the roundabout.

### Checker

`node tools/centres/check_route.mjs merthyr-tydfil-1`: 4.6 km; **63%** on likely roads; 3 of 8 at known junctions;
spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=merthyr-tydfil-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/merthyr-tydfil/merthyr-tydfil-route-1.png`.

### Release check, 23 December 2026

All four drives, every challenge on its own, the checker and the pull-up check pass. Changed for it: the stop at Leo's Roundabout is 0.6 m further back, where the car waits when the roundabout is busy (the blue car had gone past its point).
