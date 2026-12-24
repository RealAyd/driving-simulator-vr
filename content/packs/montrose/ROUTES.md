# Montrose decision route

**Few traces: 5.**

One "Decisions only" practice route (the build-all order, row 205) from the Montrose test centre, Montrose Fire Station, 10 Garrison Road, Montrose DD10 8EE. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/montrose-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 5 recorded traces (Caledonia Street 5, Ferry Road 5, Garrison Road 5, Wharf Street 5, Basin View 4, Brechin Road 4, Medicine Well Drive 4, North Esk Road 4; routes last updated 25 August 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 56.70640, -2.46169; end 56.70639, -2.46169.

## Basin View and Wharf Street (scene `montrose-route-1`, 4.2 km)

From the test centre: right into Garrison Road, right into Ferry Road, left into Caledonia Street, right into River Street, on along Wharf Street, right into Basin View, on along Basin View Roundabout, on along Basin View, on along Basin View Roundabout, on along Western Road, left into Hume Street, right into High Street, left into George Street, on along Ferry Street, left into Caledonia Street, left into Provost Reid's Road, right into Annat Road, right into Garrison Road, right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Garrison Road on to Ferry Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Wharf Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, ahead: Basin View at the roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Roundabout, right: Basin View at the roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Mini-roundabout, left: Western Road at the mini-roundabout | A red car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Pedestrian stepping out: George Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Garrison Road into Driving Test Centre | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Not here: no lights (the area has none on the map); no pedestrian crossing (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 3 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 56.70592, -2.46294; 2 56.70690, -2.47090; 3 56.70691, -2.47095; 4 56.71215, -2.47069; 5 56.71701, -2.47159; 6 56.71156, -2.46991; 7 56.70897, -2.46693; 8 56.70600, -2.46111.

### Checker

`node tools/centres/check_route.mjs montrose-1`: 4.2 km; **62%** on likely roads; 3 of 8 at known junctions; closest challenges 448 m apart, the pull-up and move-off pair aside. All rules met. Roads: Basin View 1754 m, Wharf Street 352 m, Caledonia Street 304 m, George Street 226 m, Ferry Street 225 m, Provost Reid's Road 179 m, River Street 175 m, High Street 175 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
