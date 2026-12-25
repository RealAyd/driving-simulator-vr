# Sevenoaks decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 96) from the test centre: Sevenoaks Driving Test Centre, 45 Argyle Road, Sevenoaks TN13 1HJ (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/sevenoaks-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 18 recorded traces (High Street 18, London Road 18, Argyle Road 16, Oak Lane 15, Seal Hollow Road 15, Dartford Road 14, St John's Hill 14, Tonbridge Road 14). Every road is *likely*, none *confirmed*.

## London Road and High Street (scene `sevenoaks-route-1`, 2.7 km)

Up Argyle Road, right at the lights down London Road, sharp left at the fork up the High Street, on along Dartford Road, round by The Vine and back, right into The Drive, left on to London Road and right at the lights into Argyle Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Argyle Road on to London Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Zebra crossing: London Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pull up on Dartford Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Right turn across oncoming traffic: Dartford Road into The Drive | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Emerging left: The Drive on to London Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, right: London Road on to Argyle Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**Not here: a roundabout or mini-roundabout and emerging right**: the map has no roundabout in the scene.

**Known junctions** (2 of 8): the Argyle Road, London Road and Pembroke Road lights (1, 8).

**Driven twice.** Dartford Road between The Drive and The Vine is driven both ways, in opposite lanes, and Argyle Road by the lights.

### Checker

`node tools/centres/check_route.mjs sevenoaks-1`: 2.7 km; **73%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: London Road 774 m, The Drive 496 m, Dartford Road 478 m, High Street 441 m, Argyle Road 245 m, The Vine 154 m, A224 48 m, St. Botolph's Road 4 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
