# Malton decision route

One "Decisions only" practice route (the build-all order, row 207) from the Malton test centre, 3 Milton Avenue, Malton YO17 7LB. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/malton-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (Highfield Road 15, Town Street Old Malton 11, Milton Avenue 10, Old Malton Roundabout 10, Castlegate 9, Commercial Street 9, Broughton Road 8, Church Street 8; routes last updated 26 September 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 54.14078, -0.79013; end 54.14079, -0.79010, on the street by the test centre (its way in is not a road on the map).

## Town Street Old Malton and Highfield Road (scene `malton-route-1`, 6.2 km)

From Milton Avenue: right into Milton Road, left into Peasey Hills Road, on along East Mount, right into Old Maltongate, left into Church Hill, right into Castlegate, on along Wheelgate, right into Princess Road, left into Wentworth Street, right into Pasture Lane, on along Highfield Road, left into Town Street Old Malton, on along Old Malton Roundabout, on along Town Street Old Malton, right into Highfield Road, left into Milton Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Milton Road on to Peasey Hills Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: East Mount on to Old Maltongate | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, ahead: Castlegate at Wheelgate | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Pull up on Wentworth Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Mini-roundabout, left: Highfield Road at the mini-roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Pedestrian stepping out: Town Street Old Malton | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, right: Town Street Old Malton at the roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |

**The mix.** Not here: no pedestrian crossing (the area has some, but none on this loop where a challenge fits with the others); no right turn across traffic (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 2 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 54.13904, -0.79372; 2 54.13596, -0.79334; 3 54.13466, -0.79625; 4 54.13810, -0.79955; 5 54.13812, -0.79958; 6 54.14193, -0.78380; 7 54.14349, -0.77903; 8 54.14908, -0.77632.

### Checker

`node tools/centres/check_route.mjs malton-1`: 6.2 km; **67%** on likely roads; 2 of 8 at known junctions; closest challenges 392 m apart, the pull-up and move-off pair aside. All rules met. Roads: Town Street Old Malton 2082 m, Highfield Road 1188 m, Pasture Lane 465 m, Old Malton Roundabout 357 m, Wentworth Street 322 m, Milton Avenue 317 m, Wheelgate 258 m, Church Hill 203 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: the car's line eased by hand round Church Hill, where the lane bends away from the planned line; the exit at the Old Malton roundabout said as the fourth (the A64 passes over it, so its carriageways are not exits).

No new examiner sentences; without a clip: none.
