# Bolton (Manchester) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 19) from the Bolton test centre,
Weston Street, Bolton BL3 2AW (gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/bolton-manchester-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 26 recorded traces, all starting at 143 Weston Street (Weston
Street 23, Manchester Road 19, Grecian Crescent 16, Fletcher Street 15, St Peter's Way 12, Raikes Lane 11, Bolton Road
and Bridgeman Place 9). So every road is *likely*, none *confirmed*.

## Weston Street and Manchester Road (scene `bolton-manchester-route-1`, 2.7 km)

East along Weston Street through the Bradford Road lights, left up Manchester Road, left into Orlando Street, sharp left
into Moncrieffe Street, right on to Lever Street, left into Grecian Crescent and back down to the Weston Street
mini-roundabout.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Weston Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, ahead: Weston Street at Bradford Road and Nelson Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 3 | Emerging left: Weston Street on to Manchester Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Signal crossing: Manchester Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 5 | Pull up on Orlando Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Left turn, someone crossing the side road: Lever Street into Grecian Crescent | A pedestrian crossing its mouth | Mirrors, signal left; wait; look in, go |
| 8 | Pedestrian stepping out: Grecian Crescent | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: pedestrians stepping out (1, 8), lights (2), emerging left (3), a signal crossing (4), the pull-up and
move-off pair (5, 6), a turn with someone crossing (7). **Not here: a roundabout, emerging right and a right turn.**

**Known junctions**: Weston Street at Manchester Road (3), where two traced roads meet. The checker counts 3 of 8 because
challenges 1 and 8 are given within 50 m of the Grecian Crescent, Weston Street and Rishton Lane mini-roundabout (two
traced roads meet there, by the centre); the mini-roundabout itself carries no challenge.

### Checker

`node tools/centres/check_route.mjs bolton-manchester-1`: 2.7 km; **62%** on likely roads (Weston Street 788 m,
Manchester Road 526 m, Grecian Crescent 347 m); 3 of 8 at known junctions as counted above; spacing met (closest 300 m,
the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=bolton-manchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): a quiet circle at the Orlando Street and Moncrieffe Street turn until the car is
through (traffic pattern 14 had a car waiting there in the car's way).
