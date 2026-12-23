# Wellingborough decision route

**Few traces: 7.**

One "Decisions only" practice route (the build-all order, row 190) from the Wellingborough test centre, Glamis Hall, Goldsmith Road, Wellingborough NN8 3RU. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/wellingborough-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 7 recorded traces (Burns Road 7, Goldsmith Road 7, Broad Green 6, Queensway 6, Westfield Road 6, Brickhill Road 5, Northampton Road 4, Broadway 3; routes last updated 3 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 52.30113, -0.72344; end 52.30126, -0.72346, on the street by the test centre (its way in is not a road on the map).

## Northampton Road and Queensway (scene `wellingborough-route-1`, 4.1 km)

From Goldsmith Road: left into Burns Road, right into Queensway, left into First Avenue, left into Stanwell Way, left into Northampton Road, left into Pitt Street, left into Westfield Road, on along Northampton Road, right into Lea Way, left into Brickhill Road, left into Queensway, right into Burns Road, right into Goldsmith Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Burns Road on to Queensway | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Queensway | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, ahead: Northampton Road at Queensway | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pedestrian crossing (lights): Northampton Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Mini-roundabout, ahead: Westfield Road at the mini-roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Right turn across oncoming traffic: Northampton Road into Lea Way | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Emerging left: Brickhill Road on to Queensway | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.

**Known junctions**: 6 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 52.30073, -0.72038; 2 52.29812, -0.71933; 3 52.29810, -0.71931; 4 52.29473, -0.71531; 5 52.29751, -0.71030; 6 52.29918, -0.70810; 7 52.29710, -0.71084; 8 52.30115, -0.72006.

### Checker

`node tools/centres/check_route.mjs wellingborough-1`: 4.1 km; **71%** on likely roads; 6 of 8 at known junctions; closest challenges 325 m apart, the pull-up and move-off pair aside. All rules met. Roads: Northampton Road 1344 m, Queensway 663 m, Lea Way 653 m, Burns Road 421 m, First Avenue 241 m, Brickhill Road 203 m, Goldsmith Road 144 m, Westfield Road 123 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
