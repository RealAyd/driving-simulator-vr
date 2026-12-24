# Berwick-On-Tweed decision route

One "Decisions only" practice route (the build-all order, row 204) from the Berwick-On-Tweed test centre, Berwick Sports and Leisure Centre, Northumberland Road, Berwick-upon-Tweed TD15 2AS. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/berwick-on-tweed-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (Etal Road 15, Northumberland Road 15, Berwick Bypass 14, Rotary Way 10, Sunnyside Cut 9, Cornhill Road 8, Cemetery Lane 7, Main Street 7; routes last updated 2 December 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 55.75624, -2.00885; end 55.75617, -2.00902.

## Cornhill Road and Cemetery Lane (scene `berwick-on-tweed-route-1`, 5.4 km)

From the test centre: left into Northumberland Road, on along Main Street, left into Union Brae, on along Osborne Crescent, left into Ord Drive, on along Cornhill Road, right into Etal Road, left into Cemetery Lane, left into Northumberland Road, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): Northumberland Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Mini-roundabout, ahead: Ord Drive at the mini-roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Roundabout, left: Ord Drive at the roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Pull up on Cornhill Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Cornhill Road on to Etal Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Etal Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: Cemetery Lane on to Northumberland Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix.** Not here: no lights (the area has none on the map); no right turn across traffic (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 55.75772, -2.00846; 2 55.76515, -2.01999; 3 55.75933, -2.02835; 4 55.75793, -2.02430; 5 55.75793, -2.02425; 6 55.75744, -2.01597; 7 55.75494, -2.01678; 8 55.75484, -2.00625.

### Checker

`node tools/centres/check_route.mjs berwick-on-tweed-1`: 5.4 km; **65%** on likely roads; 4 of 8 at known junctions; closest challenges 309 m apart, the pull-up and move-off pair aside. All rules met. Roads: Ord Drive 1288 m, Cornhill Road 840 m, Northumberland Road 782 m, Main Street 650 m, Cemetery Lane 641 m, Etal Road 622 m, Driving Test Centre 144 m, Osborne Crescent 140 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: an island our own layout rule had put on Northumberland Road south of the retail park roundabout taken out: the map says there is none; the car's line eased by hand past the island north of it, which is on the map.

No new examiner sentences; without a clip: none.
