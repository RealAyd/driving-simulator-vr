# Peterhead decision route

One "Decisions only" practice route (the build-all order, row 192) from the Peterhead test centre, Suite 21, Burnside Business Centre, Burnside Road, Peterhead AB42 3AW. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/peterhead-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 10 recorded traces (South Road 10, Peterhead Bypass 9, Invernettie Roundabout 7, Kirk Street 5, Meethill Road 5, Kinmundy Road 3, West Road 3, Balmoor Terrace 2; routes last updated 13 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 57.48736, -1.80195; end 57.48749, -1.80164.

## Peterhead Bypass and South Road (scene `peterhead-route-1`, 6.7 km)

From the test centre: right into South Road, right into South Base Road, on along Invernettie Roundabout, on along Peterhead Bypass, on along Kinmundy Road, on along Meethill Road, left into School Road, right into Skerry Drive, right into South Road, right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Driving Test Centre on to South Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, ahead: Kinmundy Road at the roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Roundabout, right: Kinmundy Road at the roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on Meethill Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Meethill Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Skerry Drive on to South Road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: South Road into Driving Test Centre | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Not here: no lights (the area has some, but none on this loop where a challenge fits with the others); no pedestrian crossing (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 2 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 57.48718, -1.80070; 2 57.50152, -1.81957; 3 57.50279, -1.80667; 4 57.50079, -1.80526; 5 57.50076, -1.80525; 6 57.49739, -1.80416; 7 57.49698, -1.79725; 8 57.48731, -1.80028.

### Checker

`node tools/centres/check_route.mjs peterhead-1`: 6.7 km; **80%** on likely roads; 2 of 8 at known junctions; closest challenges 322 m apart, the pull-up and move-off pair aside. All rules met. Roads: Peterhead Bypass 2180 m, South Road 1553 m, Kinmundy Road 856 m, Meethill Road 722 m, School Road 487 m, tertiary-641711600 290 m, Driving Test Centre 181 m, Skerry Drive 142 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: islands our own layout rule had put on the Kinmundy Road, Meethill Road and Cairntrodlie arms taken out: the map says there are none.

No new examiner sentences; without a clip: none.
