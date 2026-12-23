# Armagh decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 256) from the test centre: Armagh Driving Test Centre, 47 Hamiltonsbawn Road, Ballynahome More, Armagh BT60 1HW
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/armagh-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 17 recorded traces, with road counts out of 14 (Hamiltonsbawn Road 14, Killylea Road 14, Upper English Street 14, Ballycrummy Road 13, Barrack Hill 13, Cathedral Road 13, College Hill 13, Windmill Hill 13). Every road is *likely*, none *confirmed*.

## Hamiltonsbawn Road and Barrack Hill (scene `armagh-route-1`, 2.0 km)

Down Hamiltonsbawn Road to Barrack Hill, left by the side road to Georges Street, right back on to Barrack Hill and up Hamiltonsbawn Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Hamiltonsbawn Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Pedestrian crossing (lights): Barrack Hill | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Barrack Hill | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Georges Street on to Barrack Hill | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: Barrack Hill | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Hamiltonsbawn Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**Not tested here:** roundabout, mini-roundabout, emerging-left, right-turn: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 7): Hamiltonsbawn Road and Barrack Hill (*our reading* of the traced roads).

**Driven twice.** Most of it: the route is out and back on Hamiltonsbawn Road and Barrack Hill, in opposite lanes. It ends about 200 m short of the centre.

### Checker

`node tools/centres/check_route.mjs armagh-1`: 2.0 km; **85%** on traced roads; 2 of 7 at known junctions; all rules met.
Roads: Barrack Hill 940 m, Hamiltonsbawn Road 760 m, residential-91781335 202 m, Georges Street 77 m, Orangefield Gardens 9 m, Ballynahone Avenue 6 m, residential-60241236 4 m, residential-505047448 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
