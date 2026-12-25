# Ballymena decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 259) from the test centre: Ballymena Driving Test Centre, Pennybridge Industrial Estate, Larne Road, Ballymena BT42 3ER
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/ballymena-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces, with road counts out of 15 (Bridge Street 15, Larne Road 15, Larne Road Link 15, Pennybridge Industrial Estate 15, Henry Street 14, North Road 14, Parkway 14, Woodtown Road 14). Every road is *likely*, none *confirmed*.

## Larne Road Link and Larne Road (scene `ballymena-route-1`, 3.7 km)

Out of Pennybridge Industrial Estate, round on to Larne Road Link, ahead at the Ballykeel and Braidwater roundabouts, Bridge Street, Henry Street, back along Larne Road and right into the estate.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, left: Larne Road at the Larne Road roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Roundabout, left (first exit): Larne Road Link at the Ballykeel Roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Traffic lights, ahead: Larne Road Link at the retail park | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Traffic lights, left: Larne Road Link on to Bridge Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Pedestrian crossing (lights): Larne Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Pull up on Larne Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Larne Road into Pennybridge Industrial Estate | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** mini-roundabout, emerging-left, emerging-right: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (3 of 8): the Larne Road roundabout, Bridge Street, and the estate's own junction (*our reading* of the traced roads).

**Driven twice.** None but the estate road by the centre.

### Checker

`node tools/centres/check_route.mjs ballymena-1`: 3.7 km; **96%** on traced roads; 3 of 8 at known junctions; all rules met.
Roads: Larne Road Link 1382 m, Larne Road 1215 m, Pennybridge Industrial Estate 534 m, Henry Street 224 m, Bridge Street 174 m, tertiary-934246950 44 m, Ballykeel Roundabout 31 m, Braidwater Roundabout 29 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
