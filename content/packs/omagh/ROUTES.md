# Omagh decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 281) from the test centre: Omagh Driving Test Centre, 2 Mullaghmena Park, Mullaghmenagh Upper, Omagh BT78 5PW
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/omagh-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces, with road counts out of 15 (Gortrush Industrial Estate 15, Mullaghmenagh Park Road 15, Derry Road Roundabout 13, Brookmount Road 11, James Street 8, Derry Road 7, Gortin Road 7, Strathroy Link Road 7). Every road is *likely*, none *confirmed*.

## Gortrush Industrial Estate and Derry Road Roundabout (scene `omagh-route-1`, 2.4 km)

Along Mullaghmenagh Park Road, right through Gortrush Industrial Estate, up the A5 to the Derry Road Roundabout, all the way round, and back into the estate.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Mullaghmenagh Park Road on to Gortrush Industrial Estate | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian stepping out: Gortrush Industrial Estate | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Gortrush Industrial Estate | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Gortrush Industrial Estate | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: Gortrush Industrial Estate | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Roundabout, all the way round: the A5 at the Derry Road Roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: the A5 into Gortrush Industrial Estate | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** lights, mini-roundabout, emerging-left, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): Mullaghmenagh Park Road at the estate road, and the Derry Road Roundabout (*our reading* of the traced roads).

**Driven twice.** The estate road and the A5, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs omagh-1`: 2.4 km; **87%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Gortrush Industrial Estate 1909 m, a5-330283874 178 m, Mullaghmenagh Park Road 102 m, Derry Road Roundabout 91 m, a5-877582085 79 m, a5-877582086 48 m, Derry Road 5 m, residential-1468027044 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
