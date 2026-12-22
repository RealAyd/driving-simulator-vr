# Melton Mowbray decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 171) from the Melton Mowbray test centre, Phoenix House, Nottingham Road, Melton Mowbray LE13 0UL (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/melton-mowbray-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 7 recorded traces, few of them. Its page lists only the eight roads used most (Nottingham Road 7, Pork Pie Way 7, Saxby Road 6, Burton Road 5, Burton Street 5, Norman Way 4, Scalford Road 4, Wilton Road 4), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## Nottingham Road and Scalford Road (scene `melton-mowbray-route-1`, 3.1 km)

Down Nottingham Road, left at the lights on to Norman Way, left up Scalford Road, left along Tennyson Way and Kipling Drive, left down Nottingham Road and right at the lights into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left turn: Nottingham Road into Norman Way | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 2 | Pull up on Scalford Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 3 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 4 | Someone stepping out on Scalford Road | A pedestrian crossing the road | Interior mirror, stop; wait until they are across, go |
| 5 | Zebra crossing: Tennyson Way | A pedestrian crossing | Interior mirror, slow, stop; look both ways, go when they are across |
| 6 | Emerging left: Kipling Drive on to Nottingham Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Someone stepping out on Nottingham Road | A pedestrian crossing the road | Interior mirror, stop; wait until they are across, go |
| 8 | Right turn across oncoming traffic: Nottingham Road into the test centre | A car coming the other way | Mirrors, signal right; wait; look into the road, turn |

**Not here**: a roundabout, a mini-roundabout and emerging right. The loop meets neither kind of roundabout, and it is driven anticlockwise, so its give way is a left turn; Pork Pie Way, traced on every route, has the roundabouts, about 1 km south of the loop.

**Known junctions** (2 of 8): the Nottingham Road and Norman Way lights (1) and the lights at the test centre (8; our reading: the way in meets a traced road).

**The end.** The route ends inside the test centre.

### Checker

`node tools/centres/check_route.mjs melton-mowbray-1`: 3.1 km; **71%** on likely roads; 2 of 8 at known junctions; spacing met. All rules met.

### Drive

`ROUTES=melton-mowbray-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): background traffic kept off the end of Tennyson Way and its narrow stretch, where parked cars leave no room to meet it (one drive never finished); the pedestrian moved out from behind the panel and the zebra into the picture (camera frames).
