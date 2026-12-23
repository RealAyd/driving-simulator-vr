# Perth (Arran Road) decision route

**Evidence weak: 53% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 169) from the Perth (Arran Road) test centre, Arran Road, North Muirton Industrial Estate, Perth PH1 3DZ (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/perth-arran-road-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 24 recorded traces. Its page lists only the eight roads used most (Arran Road 24, Dunkeld Road 24, Inveralmond Roundabout 20, Crieff Road 16, Atholl Street 15, Barrack Street 15, Charlotte Street 15, Glasgow Road 12), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## Dunkeld Road, Bute Drive and Arran Road (scene `perth-arran-road-route-1`, 4.7 km)

Down Arran Road, right at the lights into Bute Drive and right up Dunkeld Road, all the way round the next roundabout and back down Dunkeld Road, left at the Gowans Terrace roundabout, back up the length of Bute Drive, right at the lights up Arran Road and right into Kilda Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right turn: Arran Road into Bute Drive | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 2 | Roundabout, first exit: Dunkeld Road into Gowans Terrace | A grey car from Dunkeld Road, on the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Pedestrian crossing: Bute Drive, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 4 | Zebra crossing: Bute Drive | A pedestrian crossing | Interior mirror, slow, stop; look both ways, go when they are across |
| 5 | Pull up on Bute Drive | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 6 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 7 | Traffic lights, right turn: Bute Drive into Arran Road | (lights red) | Mirrors, signal right; stop at the line; look, go on green |
| 8 | Right turn across oncoming traffic: Arran Road into Kilda Road | A car coming the other way | Mirrors, signal right; wait; look into the road, turn |

**Not here**: a mini-roundabout, emerging left and emerging right. Dunkeld Road, Bute Drive and Arran Road meet at lights and roundabouts.

**Known junctions** (3 of 8): the Arran Road, Bute Drive and Dunkeld Road lights (1, 7) and the Dunkeld Road and Gowans Terrace roundabout (2).

**The end.** The route ends in Kilda Road, off Arran Road, 245 m north of the centre.

### Checker

`node tools/centres/check_route.mjs perth-arran-road-1`: 4.7 km; **53%** on likely roads; 3 of 8 at known junctions; spacing met. All rules met.

### Drive

`ROUTES=perth-arran-road-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the way held 0.9 m further left where the divided part of Dunkeld Road joins the rest (it met cars coming the other way head on), and 0.6 m further right leaving the Gowans Terrace roundabout (the car cut the corner on to the pavement).
