# Cookstown decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 264) from the test centre: Cookstown Driving Test Centre, Sandholes Road, Coolkeeghan, Cookstown BT80 9AR
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/cookstown-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 10 recorded traces, with road counts out of 15 (Dungannon Road 15, Sandholes Road 15, Westland Road South 15, Orritor Road 14, Drum Road 13, Fountain Road 12, Lomond Heights 12, Loran Way 12). Every road is *likely*, none *confirmed*.

## Drum Road and Dungannon Road (scene `cookstown-route-1`, 3.2 km)

Up Sandholes Road, right along Drum Road, right down Killymoon Street, over the lights on to Dungannon Road, on to the A29 and right at the roundabout back along Sandholes Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Sandholes Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Drum Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Mini-roundabout, ahead: Drum Road at Westland Road South | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pedestrian stepping out: Drum Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Traffic lights, ahead: Killymoon Street at Dungannon Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 7 | Pedestrian stepping out: Dungannon Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Sandholes Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**Not tested here:** roundabout, emerging-left, emerging-right, right-turn, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): Drum Road at Sandholes Road and at Westland Road South (*our reading* of the traced roads).

**Driven twice.** None.

### Checker

`node tools/centres/check_route.mjs cookstown-1`: 3.2 km; **82%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Sandholes Road 1362 m, Drum Road 864 m, Dungannon Road 427 m, A29 288 m, Killymoon Street 234 m, Kings Bridge 38 m, Westland Road South 8 m, Castle Road 4 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
