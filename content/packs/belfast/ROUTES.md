# Belfast decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 260) from the test centre: Belfast Driving Test Centre, 66 Balmoral Road, Malone Lower, Belfast BT12 6QL
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/belfast-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 17 recorded traces, with road counts out of 17 (Balmoral Road 17, Boucher Road 17, Malone Road 17, Lisburn Road 15, Lislea Drive 14, Ormeau Road 11, Stockmans Lane 11, Stranmillis Road 11). Every road is *likely*, none *confirmed*.

## Boucher Road and Stockmans Lane (scene `belfast-route-1`, 3.0 km)

Along Balmoral Road, left at the lights down Boucher Road, along Stockmans Lane over Lisburn Road, round by the side road and back, right up Boucher Road and right into Balmoral Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Balmoral Road on to Boucher Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Pedestrian crossing (lights): Boucher Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Traffic lights, ahead: Stockmans Lane at Lisburn Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Pull up on the road off Lisburn Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Traffic lights, ahead: Stockmans Lane at the slip road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 7 | Pedestrian crossing (lights): Boucher Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Boucher Road into Balmoral Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** roundabout, mini-roundabout, emerging-left, emerging-right: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (2 of 8): the Balmoral Road and Boucher Road lights and the Stockmans Lane and Lisburn Road lights (*our reading* of the traced roads).

**Driven twice.** Boucher Road and Stockmans Lane are driven out and back, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs belfast-1`: 3.0 km; **80%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Boucher Road 1284 m, Stockmans Lane 726 m, Balmoral Road 362 m, residential-819115679 218 m, Balmoral Avenue 142 m, residential-1065317813 100 m, unclassified-818702398 77 m, primary-link-18573906 53 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
