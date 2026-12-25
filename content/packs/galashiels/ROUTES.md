# Galashiels decision route

**Evidence weak: 58% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 176) from the Galashiels test centre, 1 Croft Street, Galashiels TD1 3BH (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/galashiels-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 19 recorded traces. Its page lists only the eight roads used most (Abbotsford Road 18, Currie Road 15, Melrose Road 15, Kingsknowes Roundabout 14, Tweedbank Roundabout 13, Croft Street 12, Melrose Gait 12, Station Brae 12), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## Abbotsford Road, Melrose Road and Currie Road (scene `galashiels-route-1`, 3.2 km)

Down Croft Street and Thornbank Street, right up Abbotsford Road, by Braw Lads Brae to the Paton Street Roundabout, over the A7 to the Gala Water Roundabout and up Currie Road, right at the Station Brae Roundabout, along Melrose Road, right down Glenfield Crescent and Glenfield Road West, west along Currie Road to the Gala Water Roundabout, and back by the A7 and Braw Lads Brae.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Thornbank Street on to Abbotsford Road | A car on Abbotsford Road | Mirrors, signal right; look both ways, give way; look again, go |
| 2 | Roundabout, ahead (second exit): the Paton Street Roundabout | A black car from Huddersfield Street, on the right | Mirrors; look right, give way; look right, go |
| 3 | Roundabout, right (second exit): Currie Road into Station Brae | A blue car coming round | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on Melrose Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 5 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 6 | Right turn: Glenfield Crescent into Glenfield Road West | Someone crossing the side road | Mirrors, signal right; wait; look right, go |
| 7 | Someone stepping out on Currie Road | A pedestrian crossing the road | Interior mirror, stop; wait until they are across, go |
| 8 | Roundabout, first exit: Currie Road at the Gala Water Roundabout | A grey car from Currie Road north, on the right | Mirrors, signal left; look right, give way; look right, go |

**Not here**: traffic lights, a mini-roundabout, a crossing, emerging left and a right turn across traffic. The loop is roundabouts and give ways, all right turns; it meets no lights and no marked crossing.

The map does not say who gives way at the junction of 6, so nothing asked there depends on it.

**Known junctions** (3 of 8): Thornbank Street and Abbotsford Road (1; our reading), the Station Brae Roundabout (3) and the Gala Water Roundabout (8).

**The end.** The route ends about 40 m from the centre.

### Checker

`node tools/centres/check_route.mjs galashiels-1`: 3.2 km; **58%** on likely roads; 3 of 8 at known junctions; spacing met. All rules met.

### Drive

`ROUTES=galashiels-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the way held 1.5 m, 1.2 m and 0.9 m further left past three splitter bollards (Braw Lads Brae, the A7 and Currie Road), where it ran near the middle of the road; 1.2 m further right past a parked car on Currie Road; the camera at Glenfield Crescent turned so a corner house does not hide the car coming.
