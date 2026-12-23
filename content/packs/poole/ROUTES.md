# Poole decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 39) from the test centre: Poole Driving Test Centre, 4-20 Harwell Road, Nuffield Industrial Estate, Poole BH17 0SA (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/poole-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 13 recorded traces (Harwell Road, Morris Road and Nuffield Road 13, Dorset Way and the Fleetsbridge Roundabout 11, Wimborne Road 9, Ringwood Road 8, Hatch Pond Road 7). Every road is *likely*, none *confirmed*.

## Hatch Pond Road and Nuffield Road (scene `poole-route-1`, 2.4 km)

Along Harwell Road, right on to Nuffield Road, left along Hatch Pond Road, left at the lights down Waterloo Road, first exit at the Fleetsbridge Roundabout, off by the slip to Nuffield Road and right into Harwell Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Harwell Road on to Nuffield Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Hatch Pond Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, left: Hatchpond Road on to Waterloo Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 4 | Traffic lights, ahead: Waterloo Road at the crossing before Fleetsbridge | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pull up on Nuffield Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Right turn across oncoming traffic: Nuffield Road into Harwell Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Seven challenges, not eight** (the owner's decision for loops that cannot fit eight 300 m apart): the loop is 2.4 km. **Not here: a roundabout challenge, a pedestrian crossing challenge, a mini-roundabout and emerging left**: Fleetsbridge is driven, but it is worked by lights and has no give way.

**Known junctions** (2 of 7): Harwell Road and Nuffield Road (1, 7), where two traced roads meet (*our reading*).

**Driven twice.** Only the last few metres of Harwell Road.

### Checker

`node tools/centres/check_route.mjs poole-1`: 2.4 km; **66%** on traced roads; 2 of 7 at known junctions; all rules met.
Roads: Nuffield Road 670 m, Hatch Pond Road 584 m, Waterloo Road 529 m, Harwell Road 228 m, Dorset Way 115 m, trunk-link-23217536 78 m, trunk-link-281455038 74 m, Hatchpond Road 51 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
