# Inverurie decision route

One "Decisions only" practice route (the build-all order, row 197) from the Inverurie test centre, Garioch Indoor Bowling Centre, Harlaw Industrial Estate, Inverurie AB51 4FR. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/inverurie-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 23 recorded traces (Harlaw Road 21, Blackhall Road 17, Blackhall Roundabout 15, Burghmuir Drive 13, Constitution Street 13, North Street 13, St. James's Place 13, High Street 12; routes last updated 19 September 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 57.29430, -2.38818; end 57.29392, -2.38750.

## North Street and Blackhall Road (scene `inverurie-route-1`, 4.9 km)

From the test centre: right into Harlaw Road, left into B9001, right into Bainzie Road, right into North Street, left into Conglass Road, left into Brankie Road, left into Gordon Terrace, right into Gordon Road, right into Burghmuir Drive, on along Boroughmuir Drive, left into Blackhall Road, left into North Street, right into Allan Place, left into Harlaw Road, right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: B9001 into Bainzie Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Emerging right: Bainzie Road on to North Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Zebra crossing: Burghmuir Drive | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Roundabout, left: Boroughmuir Drive at the roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 5 | Pull up on Blackhall Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Mini-roundabout, left: Blackhall Road at the mini-roundabout | A red car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Emerging left: Allan Place on to Harlaw Road | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix.** Not here: no lights (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 3 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 57.29355, -2.39050; 2 57.29455, -2.39651; 3 57.28983, -2.39617; 4 57.28448, -2.39409; 5 57.28391, -2.39026; 6 57.28390, -2.39021; 7 57.28494, -2.38037; 8 57.29237, -2.38637.

### Checker

`node tools/centres/check_route.mjs inverurie-1`: 4.9 km; **60%** on likely roads; 3 of 8 at known junctions; closest challenges 306 m apart, the pull-up and move-off pair aside. All rules met. Roads: North Street 1101 m, Blackhall Road 865 m, Burghmuir Drive 691 m, Bainzie Road 486 m, Harlaw Road 285 m, Allan Place 259 m, Conglass Road 232 m, Driving Test Centre 218 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: the car's line eased by hand at the Blackhall Road roundabout.

No new examiner sentences; without a clip: none.
