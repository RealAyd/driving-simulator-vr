# Llantrisant decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 51) from the test centre: Llantrisant Driving Test Centre, School Road, Miskin, Llantrisant CF72 8YR (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/llantrisant-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 21 recorded traces (Llantrisant Road 21, Cowbridge Road, School Road and Windsor Drive 19, Heol Miskin 18, Lanelay Road 13, Llanharry Road and Talbot Road 12). Every road is *likely*, none *confirmed*.

## School Road and Windsor Drive (scene `llantrisant-route-1`, 3.0 km)

West along School Road, first exit at the roundabout, on down School Road to Miskin, right at the mini-roundabout on to the B4264, left by Manor Hill into Windsor Drive and Miskin Crescent, back along the B4264, right into New Mill Corner, left on to School Road and right at the roundabout, back towards the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, left: School Road at the School Road roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pedestrian stepping out: School Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Mini-roundabout, right: School Road at Miskin | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on Miskin Crescent | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Right turn across oncoming traffic: the B4264 into New Mill Corner | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian stepping out: School Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, right: School Road at the School Road roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |

**Not here: traffic lights, a pedestrian crossing and emerging**: the only lights near are the A4119's, on the other side of the centre, with no way back from them; the map has no crossing on this loop.

**Known junctions** (2 of 8): the School Road roundabout (1, 8). *Our reading, and a weaker one than two traced roads meeting*: School Road is traced on both sides of it and it is the way from the centre to Windsor Drive and Heol Miskin.

**Driven twice.** School Road between New Mill Corner and the centre is driven out and back, in opposite lanes, and the School Road roundabout is taken each way. The route ends on School Road about 140 m short of its start.

### Checker

`node tools/centres/check_route.mjs llantrisant-1`: 3.0 km; **68%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: School Road 1894 m, b4264-104113246 274 m, b4264-35185414 227 m, Miskin Crescent 218 m, Windsor Drive 149 m, New Mill Corner 134 m, Heol Isaf Hendy 40 m, b4264-104113271 24 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
