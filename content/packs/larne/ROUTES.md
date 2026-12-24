# Larne decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 272) from the test centre: Larne Driving Test Centre, Ballyboley Road, Ballyloran, Larne BT40 2SY
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/larne-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces, with road counts out of 15 (Antiville Road 15, Ballyboley Road 15, Ballyloran Industrial Estate 15, Old Glenarm Road 14, Pound Street 14, Ballymena Road 11, Donaghy's Lane 11, Linn Road 11). Every road is *likely*, none *confirmed*.

## Antiville Road and Pound Street (scene `larne-route-1`, 3.5 km)

Along Ballyboley Road and Donaghy's Lane, first exit at the Antiville roundabout down Ballymena Road, Pound Street, left up Meetinghouse Street and Lower Cairncastle Road, The Roddens, back along Antiville Road and right into Donaghy's Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Ballyboley Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Roundabout, left: Antiville Road at the Antiville roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Pedestrian stepping out: Pound Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pull up on Lower Cairncastle Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging left: Lower Cairncastle Road on to The Roddens | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Antiville Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Antiville Road into Donaghy's Lane | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** lights, mini-roundabout, emerging-right, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (3 of 8): the Antiville roundabout, Antiville Road at Donaghy's Lane, and Ballymena Road at Pound Street (*our reading* of the traced roads).

**Driven twice.** Donaghy's Lane, in opposite lanes.

### Checker

`node tools/centres/check_route.mjs larne-1`: 3.5 km; **78%** on traced roads; 3 of 8 at known junctions; all rules met.
Roads: Antiville Road 1049 m, Ballymena Road 925 m, Lower Cairncastle Road 538 m, Ballyboley Road 437 m, Donaghy's Lane 196 m, Pound Street 165 m, Meetinghouse Street 159 m, The Roddens 53 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
