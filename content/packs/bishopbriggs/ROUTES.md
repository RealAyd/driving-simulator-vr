# Bishopbriggs decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 116) from the test centre: Bishopbriggs Driving Test Centre, Crosshill Road, Bishopbriggs, Glasgow G64 2QA (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/bishopbriggs-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 20 recorded traces (Crosshill Road 20, Kirkintilloch Road 20, Robroyston Road 11, Auchinairn Road 9, Cole Road 8, Torrance Road 7, Auchinloch Road 6, Colston Road 6). Every road is *likely*, none *confirmed*.

## Crosshill Road and Kirkintilloch Road (scene `bishopbriggs-route-1`, 3.9 km)

East along Crosshill Road to the roundabout at its far end, all the way round and back, ahead at the Cole Road roundabout, through the lights and the Lowmoss Roundabout, right at the Cadder Roundabout up Kirkintilloch Road, right at the Torrance Roundabout down Cole Road, and back to Crosshill Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): Crosshill Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Roundabout, all the way round: Crosshill Road at its far end | A white car turning round too, from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Roundabout, ahead: Crosshill Road at the Cole Road roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Traffic lights, ahead: Crosshill Road at the works entrance | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pull up on Crosshill Road, past the lights | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Roundabout, right: Crosshill Road at the Cadder Roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Roundabout, right: Kirkintilloch Road at the Torrance Roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |

**The pull-up** (5, 6). Crosshill Road is 60 mph east of the Cole Road roundabout, too fast to be asked to stop on, so it is on the 40 mph part, about 130 m past the lights. It is given 178 m after the lights (4), and the Cadder Roundabout (6) 196 m after the move-off: under the usual 300 m, the most room found at a safe place on this loop.

**Not here: emerging, a right turn across oncoming traffic and a mini-roundabout**: every turn on this loop is at a roundabout.

**Known junctions** (3 of 8): the Cole Road roundabout (3), the Cadder Roundabout (7) and the Torrance Roundabout (8), where traced roads meet (*our reading*).

**Driven twice.** Crosshill Road east of the Cole Road roundabout (about 0.7 km) is driven out and back, in opposite lanes, to give eight challenges their 300 m. The turn round at the far roundabout (2) is asked about since 25 December 2026: only two roads meet there, so the one car to give way to is one turning round as the learner's does. It took the place of someone stepping out on Kirkintilloch Road, 60 mph with nothing beside it.

### Checker

`node tools/centres/check_route.mjs bishopbriggs-1`: 3.9 km; **95%** on traced roads; 3 of 8 at known junctions; the spacing as above; all rules met.
Roads: Crosshill Road 2325 m, Kirkintilloch Road 1003 m, Cole Road 437 m, Cadder Roundabout 61 m, Torrance Roundabout 49 m, secondary-24910637 39 m, Lowmoss Roundabout 26 m, service-179212282 6 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
