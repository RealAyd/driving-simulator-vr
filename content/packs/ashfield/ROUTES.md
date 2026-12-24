# Ashfield decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 41) from the test centre: Ashfield Driving Test Centre, Ground Floor, Sherwood House, off Coxmoor Road, Sutton-in-Ashfield NG17 5LA (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/ashfield-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 20 recorded traces (Mansfield Road and Sutton Road 19, Alfreton Road, Kings Mill Road East and Lammas Road 18, Priestsic Road 17, Hamilton Road 16, Huthwaite Road 15). Every road is *likely*, none *confirmed*.

## Coxmoor Road and Hamilton Road (scene `ashfield-route-1`, 2.5 km)

South-east along Coxmoor Road, left at the mini-roundabout on to Hamilton Road, over the Sherwood Way South lights to the roundabout, all the way round and back down Hamilton Road, right at the mini-roundabout and back up Coxmoor Road past the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, left: Coxmoor Road at Hamilton Road | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pedestrian stepping out: Hamilton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Traffic lights, ahead: Hamilton Road at Sherwood Way South | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Roundabout, right: Hamilton Road at the Hamilton Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Pull up on Hamilton Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Mini-roundabout, right: Hamilton Road at Coxmoor Road | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Pedestrian stepping out: Coxmoor Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**Not here: a right turn across oncoming traffic, a pedestrian crossing challenge and emerging**: the route goes out and back on two roads.

**Known junctions** (2 of 8): the Coxmoor Road and Hamilton Road mini-roundabout (1, 7), where two traced roads meet (*our reading*).

**Driven twice.** Nearly all of it: the route is out and back, in opposite lanes. The better loop, round by Sutton town centre, needs the A38 and Coxmoor Road lights, which the planner still cannot take.

### Checker

`node tools/centres/check_route.mjs ashfield-1`: 2.5 km; **99%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Hamilton Road 1723 m, Coxmoor Road 776 m, Sherwood Way South 10 m, unclassified-1124152865 8 m, Balwant Drive 3 m, trunk-link-865422325 3 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
