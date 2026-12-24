# Newry decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 279) from the test centre: Newry Driving Test Centre, 51 Rathfriland Road, Carneyhough, Newry BT34 1LD
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/newry-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 16 recorded traces, with road counts out of 15 (Hilltown Road 15, Rathfriland Road 15, Temple Hill Road 12, Windsor Hill 12, Ballyholland Road 10, Crieve Road 10, Derryleckagh Road 9, Bridge Road 8). Every road is *likely*, none *confirmed*.

## Crieve Road and Windsor Hill (scene `newry-route-1`, 4.2 km)

Along Rathfriland Road, ahead at the roundabout on to Hilltown Road, right down Crieve Road, on by Rathfriland Road to Windsor Hill, round by Arthur Street and Talbot Street, back up Windsor Hill and Rathfriland Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead: Rathfriland Road at the Hilltown Road roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 2 | Right turn across oncoming traffic: the B8 into Crieve Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Roundabout, ahead: Crieve Road at the Monkshill Road roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Crieve Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Rathfriland Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Talbot Street on to Windsor Hill | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Traffic lights, ahead: Rathfriland Road at the school | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

**Not tested here:** mini-roundabout, emerging-left, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): the Hilltown Road roundabout and Crieve Road at Rathfriland Road (*our reading* of the traced roads).

**Driven twice.** Part of Windsor Hill and Rathfriland Road, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs newry-1`: 4.2 km; **81%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Rathfriland Road 1375 m, Crieve Road 1307 m, Windsor Hill 592 m, b8-817099073 342 m, Arthur Street 253 m, Hilltown Road 150 m, Talbot Street 112 m, a25-1313998017 33 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
