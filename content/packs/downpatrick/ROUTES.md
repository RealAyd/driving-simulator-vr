# Downpatrick decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 266) from the test centre: Downpatrick Driving Test Centre, Cloonagh Road, Flying Horse Road, Downpatrick BT30 6DU
(a DVA centre holding car tests: nidirect.gov.uk's Driving and vehicle test centres page, read 23 December 2026). Built from OpenStreetMap
data and the published evidence in `content/sources/pass2/downpatrick-evidence.json`. A practice route, not a confirmed test route. How it was
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces, with road counts out of 14 (Cloonagh Road 14, Flying Horse Road 14, John Street 12, Market Street 12, Killough Road 11, Vianstown Road 11, Ardglass Road 10, Edward Street 10). Every road is *likely*, none *confirmed*.

## Killough Road and Ardglass Road (scene `downpatrick-route-1`, 3.7 km)

Left out of Cloonagh Road, right up Killough Road, over the Glebetown Drive mini-roundabout, right along Ardglass Road and right down Flying Horse Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Cloonagh Road on to Flying Horse Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: Flying Horse Road on to Killough Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Mini-roundabout, ahead: Killough Road at Glebetown Drive | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Killough Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Killough Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Ardglass Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Ardglass Road into Flying Horse Road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not tested here:** lights, roundabout, crossing: this loop has none where a challenge fits 300 m from the next, or it is driven without one (see `HOW_WE_BUILT_IT.md`).

**Known junctions** (4 of 8): where Cloonagh, Flying Horse, Killough and Ardglass Roads meet (*our reading* of the traced roads).

**Driven twice.** None.

### Checker

`node tools/centres/check_route.mjs downpatrick-1`: 3.7 km; **99%** on traced roads; 4 of 8 at known junctions; all rules met.
Roads: Flying Horse Road 1243 m, Ardglass Road 1219 m, Killough Road 1152 m, Cloonagh Road 93 m, Glebetown Drive 13 m, Ballynoe Road 4 m, John Street 4 m, Brannish Road 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
