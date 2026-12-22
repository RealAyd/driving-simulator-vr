# Bradford (Heaton) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 70) from the Bradford (Heaton) test
centre, 15 Farfield Street, Heaton, Bradford BD9 5AS (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bradford-heaton-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Farfield Street and Scotchman Road 15, Heaton
Road 13, Toller Lane 12, Bradford Road 10, Bingley Road, Duckworth Lane and Emm Lane 8). So every road is *likely*,
none *confirmed*. Bradford Road and Bingley Road are outside the scene.

## Toller Lane and Heaton Road (scene `bradford-heaton-route-1`, 2.5 km)

North-west up Farfield Street, left along Scotchman Road, left down Toller Lane, through the lights and on to the
Duckworth Lane junction, left along Lilycroft Road, left at the lights up Heaton Road, left along Scotchman Road and
left into Farfield Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Farfield Street on to Scotchman Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging left: Scotchman Road on to Toller Lane | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Pedestrian stepping out: Toller Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Lilycroft Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pull up on Lilycroft Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Heaton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Scotchman Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging left (1, 2), pedestrians stepping out (3, 4, 7, 8), the pull-up and move-off pair (5, 6). **Not
here: a lights challenge, a roundabout or mini-roundabout, emerging right, a right turn across traffic and a pedestrian
crossing.** The route drives through the Toller Lane lights and turns left at the Lilycroft Road and Heaton Road
lights with no challenge at them: a lights scenario is not in this batch's tools. The area has no roundabout. A second
route (clockwise, by Heaton Road first) should carry the lights, emerging right and the right turn into Farfield Street.

### Checker

`node tools/centres/check_route.mjs bradford-heaton-1`: 2.5 km; **74%** on likely roads (Scotchman Road 725 m, Toller
Lane 513 m, Heaton Road 413 m, Farfield Street 216 m); 2 of 8 at known junctions (1 at Farfield Street and Scotchman
Road, 2 at Scotchman Road and Toller Lane); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=bradford-heaton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**
