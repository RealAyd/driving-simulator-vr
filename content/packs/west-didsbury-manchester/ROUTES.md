# West Didsbury (Manchester) decision route

**Evidence weak: 55% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 12) from the West Didsbury (Manchester) test centre, Unit 11, Christie Park, West Didsbury, Manchester M21 7QY (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/west-didsbury-manchester-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces are the one first-hand source. Its page lists only the eight roads used most (Barlow Moor Road 30, Christie Way 30, Derwent Avenue 30, Princess Road 25, Wilmslow Road 15, Kingsway 14, Manchester Road 12, Wilbraham Road 12). 55% of this route is on those. Burton Road and Palatine Road are named only by lesson pages (none first-hand), so they are not counted, so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## Barlow Moor Road, Palatine Road and Burton Road (scene `west-didsbury-manchester-route-1`, 4.0 km)

From Christie Way by Derwent Avenue to Barlow Moor Road, over the Princess Road lights, left at the lights up Palatine Road, left along Lapwing Lane, left down Burton Road, right along Barlow Moor Road and back over the Princess Road lights.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, ahead: Barlow Moor Road at Princess Road | (lights red) | Mirrors; stop at the line; look, go on green |
| 2 | Pedestrian crossing: Barlow Moor Road, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 3 | Traffic lights, left turn: Barlow Moor Road into Palatine Road | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 4 | Pull up on Palatine Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 5 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 6 | Someone stepping out on Burton Road | A pedestrian crossing the road | Interior mirror, stop; wait until they are across, go |
| 7 | Emerging right: Burton Road on to Barlow Moor Road | A silver car from the right | Mirrors, signal right; look both ways, give way; look again, go |
| 8 | Traffic lights, ahead: Barlow Moor Road at Princess Road, on the way back | (lights red) | Mirrors; stop at the line; look, go on green |

**Not here**: a roundabout, a mini-roundabout, emerging left and a right turn across traffic. The roads round the centre meet at lights.

**Known junctions** (2 of 8): the Barlow Moor Road and Princess Road lights, going out (1) and coming back (8). It is one junction, about 150 m across, with a stop line on each side, so the evidence file has a point on each side.

**The end.** The route ends on Barlow Moor Road, west of the lights, about 260 m from the centre.

### Checker

`node tools/centres/check_route.mjs west-didsbury-manchester-1`: 4.0 km; **55%** on likely roads; 2 of 8 at known junctions; spacing met. All rules met.

### Drive

`ROUTES=west-didsbury-manchester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **not finished**. **Not listed.**

Fixed on the way (in the route): the start moved clear of a car parked on Christie Way.
