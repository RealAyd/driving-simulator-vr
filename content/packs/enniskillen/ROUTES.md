# Enniskillen decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 267) from the test centre: Enniskillen Driving Test Centre, 22 Coa Road, Chanterhill, Enniskillen BT74 4AD
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/enniskillen-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 10 recorded traces, with road counts out of 15 (Belmore Street 15, Coa Road 15, Cornagrade Road 15, Queen Elizabeth Road 15, Irvinestown Road 12, Lower Chanterhill Road 12, Derrin Road 11, Loane Drive 11). Every road is *likely*, none *confirmed*.

## Irvinestown Road and Lower Chanterhill Road (scene `enniskillen-route-1`, 4.1 km)

Down Coa Road, ahead at the Coa Road Roundabout along Lower Chanterhill Road, right up Irvinestown Road, all the way round the Cherrymount Roundabout and back the same way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead: Coa Road at the Coa Road Roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 2 | Pedestrian stepping out: Lower Chanterhill Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Emerging right: Lower Chanterhill Road on to Irvinestown Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on Irvinestown Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Roundabout, right: Irvinestown Road at the Cherrymount Roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Pedestrian stepping out: Irvinestown Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, ahead: Lower Chanterhill Road at the Coa Road Roundabout | A red car from the right | Interior mirror, no signal; look right, give way; look right, go |

**Not tested here:** lights, mini-roundabout, emerging-left, right-turn, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (4 of 8): the Coa Road and Cherrymount roundabouts and Irvinestown Road at Lower Chanterhill Road (*our reading* of the traced roads).

**Driven twice.** Nearly all of it: the route is out and back, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs enniskillen-1`: 4.1 km; **94%** on traced roads; 4 of 8 at known junctions; all rules met.
Roads: Irvinestown Road 1967 m, Lower Chanterhill Road 1137 m, Coa Road 727 m, Coa Road Roundabout 108 m, Cherrymount Roundabout 79 m, Crannog Way 18 m, Loane Drive 9 m, Lakeside Avenue 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
