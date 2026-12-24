# Wakefield decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 68) from the Wakefield test centre,
Mothers Way, Silkwood Park, Ossett WF5 9TR (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/wakefield-evidence.json`, December 2026. A practice route,
not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Albert Drive, Mothers Way and The Wilfred 15,
Flanshaw Lane, Flanshaw Way and Wakefield Road 14, Goldsmith Avenue and Horbury Road 10). So every road is *likely*,
none *confirmed*.

## Dewsbury Road and Flanshaw Lane (scene `wakefield-route-1`, 3.7 km)

From Mothers Way along The Wilfred, right on to Albert Drive, second exit at the roundabout down Goldsmith Avenue, left
on to Wakefield Road and along Dewsbury Road, left at the lights up Flanshaw Lane, left along Flanshaw Way and Albert
Drive, right into The Wilfred and left into Mothers Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: The Wilfred on to Albert Drive | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Goldsmith Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pedestrian stepping out: Dewsbury Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pull up on Dewsbury Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Flanshaw Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Flanshaw Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across traffic: Albert Drive into The Wilfred | An oncoming grey car | Mirrors, signal right; wait for the grey car; check The Wilfred, turn |

**The mix**: emerging right (1), a right turn across oncoming traffic (8), pedestrians stepping out (2, 3, 6, 7), the
pull-up and move-off pair (4, 5). **Not here: a lights challenge, a roundabout or mini-roundabout challenge, emerging
left and a pedestrian crossing.** The Albert Drive roundabout and the lights at Goldsmith Avenue and at Flanshaw Lane
are driven with no challenge at them: roundabout and lights scenarios are not in this batch's tools. A second route
should carry them, and the Flushdyke side of Albert Drive.

The instruction for challenge 8 ("Take the next road on the right, please") is said after Jane's Hill, the road on
the right before The Wilfred.

### Checker

`node tools/centres/check_route.mjs wakefield-1`: 3.7 km; **70%** on likely roads (Flanshaw Lane 940 m, Flanshaw Way
461 m, Albert Drive 435 m, The Wilfred 273 m, Goldsmith Avenue 225 m, Wakefield Road 173 m, Mothers Way 106 m); 4 of 8
at known junctions (1 and 8 at Albert Drive and The Wilfred, 2 by the Albert Drive and Goldsmith Avenue roundabout, 7
by Flanshaw Lane and Flanshaw Way); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=wakefield-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**

Fixed on the way (in the route): the loop was first driven the other way round (Flanshaw Way first), 3 of 6: turning
right from Wakefield Road into Goldsmith Avenue the car put a wheel on the pavement for a moment (the map has that
right turn as a hairpin across the central reservation). Driven clockwise the car takes the left filter from Goldsmith
Avenue instead.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the cyclist sets off a little later.
