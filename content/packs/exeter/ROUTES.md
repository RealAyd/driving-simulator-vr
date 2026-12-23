# Exeter decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 49) from the test centre: Exeter Driving Test Centre, Thorverton Road, Marsh Barton, Exeter EX2 8FS (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/exeter-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces (Silverton Road, Thorverton Road and Topsham Road among those on all 15; Bad Homburg Way and Hennock Road 13). Every road is *likely*, none *confirmed*.

## Hennock Road and Bad Homburg Way (scene `exeter-route-1`, 2.7 km)

Out of Thorverton Road, right on to Silverton Road, along Hennock Road East, right at the lights up Hennock Road, all the way round its roundabout and back, over the lights on to Bad Homburg Way, left at the Yeoford Way roundabout, along Yeoford Way, back up Silverton Road and right into Thorverton Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Thorverton Road on to Silverton Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Hennock Road East on to Hennock Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Roundabout, right: Hennock Road at the Hennock Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on Hennock Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Bad Homburg Way | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Roundabout, left: Bad Homburg Way at the Yeoford Way roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Silverton Road into Thorverton Road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not here: a pedestrian crossing challenge, a mini-roundabout and emerging left**: the signal crossings are inside the Hennock Road lights, where the lights challenge is.

**Known junctions** (3 of 8): Thorverton Road and Silverton Road (1, 8) and the Hennock Road and Bad Homburg Way lights (2), where two traced roads meet (*our reading*).

**Driven twice.** Hennock Road between the lights and its roundabout (about 370 m) is driven out and back, in opposite lanes. This is what makes the loop long enough: earlier it was blocked at 1.85 km.

### Checker

`node tools/centres/check_route.mjs exeter-1`: 2.7 km; **79%** on traced roads; 3 of 8 at known junctions; all rules met.
Roads: Hennock Road 736 m, Bad Homburg Way 676 m, Silverton Road 467 m, Hennock Road East 337 m, Thorverton Road 215 m, Yeoford Way 146 m, secondary-655951956 16 m, secondary-456200819 14 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
