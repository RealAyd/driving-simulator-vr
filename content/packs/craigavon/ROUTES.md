# Craigavon decision route

**Evidence weak: 59% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, 23 December 2026, row 265) from the test centre: Craigavon Driving Test Centre, 3 Diviny Drive, Carn Industrial Estate, Craigavon BT63 5RY
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/craigavon-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces, with road counts out of 12 (Carn Road 12, Carn Roundabout 12, Diviny Drive 12, Seagoe Road 12, Brownlow Road 8, Mandeville Road 8, Moyraverty West Road 8, Drumnacanvy Road 7). Every road is *likely*, none *confirmed*. The source and the map spell Diviny Drive "Divinity Drive"; the test centre's official address (nidirect.gov.uk) is 3 Diviny Drive, so our copy of the map is put right (`osm-patches.json`).

## Carn Road and Charlestown Road (scene `craigavon-route-1`, 2.8 km)

Right out of Diviny Drive on to Carn Road, along Charlestown New Road and Charlestown Road, back on Carn Road to the Carn Roundabout, all the way round, and back along Carn Road to Diviny Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Diviny Drive on to Carn Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Left turn: Charlestown New Road into Charlestown Road | A pedestrian crossing the end of it | Mirrors, signal left; wait; look in and check the left mirror, turn |
| 3 | Pedestrian stepping out: Charlestown Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Charlestown Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Roundabout, right: Carn Road at the Carn Roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Pull up on Carn Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Carn Road into Diviny Drive | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** lights, mini-roundabout, emerging-left, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): Diviny Drive and Carn Road, and the Carn Roundabout (*our reading* of the traced roads).

**Driven twice.** Carn Road between the roundabout and Charlestown Road, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs craigavon-1`: 2.8 km; **59%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Carn Road 1056 m, Charlestown Road 807 m, Charlestown New Road 340 m, Diviny Drive 295 m, Carn Roundabout 287 m, b2-24874399 5 m, Carn Court Road 3 m, Craigavon Spur 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
