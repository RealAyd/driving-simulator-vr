# Elgin decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 177) from the Elgin test centre, Crown Buildings, 21 Trinity Road, Elgin IV30 1UE (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/elgin-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 33 recorded traces. Its page lists only the eight roads used most (Boroughbriggs Road 30, North Street 28, Alexandra Road 27, Lesmurdie Road 20, Hay Street 19, Reiket Lane 19, Cumming Street 17, Haugh Road 17), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## Alexandra Road, Cumming Street and North Street (scene `elgin-route-1`, 3.5 km)

Along Boroughbriggs Road, left down Haugh Road, along Alexandra Road, up Cumming Street and North Street, round by Morriston Road and back down North Street and Cumming Street, right along Alexandra Road and up Haugh Road to Boroughbriggs Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, left: Boroughbriggs Road into Haugh Road | A black car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pull up on Alexandra Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 3 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 4 | Pedestrian crossing: North Street, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 5 | Traffic lights, right turn: Morriston Road into North Street | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 6 | Someone stepping out on North Street | A pedestrian crossing the road | Interior mirror, stop; wait until they are across, go |
| 7 | Roundabout, right: Cumming Street on to Alexandra Road | A blue car coming round | Mirrors, signal right; look right, give way; look right, go |
| 8 | Mini-roundabout, right: Haugh Road into Boroughbriggs Road | A white car from the right | Mirrors, signal right; look right, give way; look right, go |

**Not here**: emerging left and emerging right. The junctions on these roads are roundabouts, mini-roundabouts and lights; the loop has no give way at a side road worth a challenge.

**Known junctions** (4 of 8): the Boroughbriggs Road and Haugh Road mini-roundabout (1, 8), Cumming Street and North Street (6) and the Cumming Street and Alexandra Road roundabout (7).

**The end.** The route ends on Boroughbriggs Road just past the mini-roundabout, 200 m west of the centre.

### Checker

`node tools/centres/check_route.mjs elgin-1`: 3.5 km; **84%** on likely roads; 4 of 8 at known junctions; spacing met. All rules met.

### Drive

`ROUTES=elgin-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the way held 0.8 m further left where the divided part of Haugh Road joins the rest (a car squeezed past the waiting learner); the camera at the North Street crossing lowered so the instruction does not cover the person crossing.
