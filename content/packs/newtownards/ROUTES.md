# Newtownards decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 280) from the test centre: Newtownards Driving Test Centre, Jubilee Road, Scrabo, Newtownards BT23 4XP
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/newtownards-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 10 recorded traces, with road counts out of 15 (Comber Road 15, Jubilee Road 15, Portaferry Road 15, Castlebawn Road 13, Circular Road 13, Movilla Road 13, Bowtown Road 12, Brentwood Way 12). Every road is *likely*, none *confirmed*.

## Jubilee Road and Circular Road (scene `newtownards-route-1`, 3.5 km)

Along Jubilee Road, left at the lights up Comber Road, left along Circular Road, right on to Mill Street, left at its roundabout along Nursery Road, left at the lights back down Circular Road, right down Comber Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Jubilee Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Traffic lights, left: Jubilee Road on to Comber Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 4 | Pedestrian stepping out: Circular Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Traffic lights, ahead: Circular Road at the crossing | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 6 | Traffic lights, left: Nursery Road on to Circular Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Pedestrian stepping out: Circular Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Traffic lights, right: Circular Road on to Comber Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**Not tested here:** roundabout, mini-roundabout, emerging-left, emerging-right, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): the Jubilee Road and Circular Road lights on Comber Road (*our reading* of the traced roads).

**Driven twice.** Circular Road and Comber Road, in opposite lanes. The route ends about 650 m from the centre, on Jubilee Road by Comber Road.

### Checker

`node tools/centres/check_route.mjs newtownards-1`: 3.5 km; **84%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Circular Road 1667 m, Jubilee Road 824 m, Comber Road 405 m, Nursery Road 283 m, Mill Street 248 m, Frederick Street Roundabout 8 m, Weavers Grange 6 m, unclassified-43021809 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**

### After the review, 25 December 2026

The signal crossing of challenge 5 was missing from the scene: it is mapped 1 m from the end of a piece of Circular Road, and the area builder left out crossings that near an end. It is in the scene now, and the builder keeps a crossing where the road only carries on.
