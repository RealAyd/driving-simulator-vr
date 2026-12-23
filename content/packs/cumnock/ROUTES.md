# Cumnock decision route

One "Decisions only" practice route (the build-all order, row 198) from the Cumnock test centre, Town Hall, 2 Hall Terrace, Cumnock KA18 1DX. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/cumnock-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 11 recorded traces (Ayr Road 11, Car Road 11, Glaisnock Street 11, Hall Terrace 11, Auchinleck Road 6, New Bridge Street 6, Tanyard 6, Glaisnock Road 5; routes last updated 29 August 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 55.45180, -4.26409; end 55.45185, -4.26393, on the street by the test centre (its way in is not a road on the map).

## Auchinleck Road and New Bridge Street (scene `cumnock-route-1`, 5.0 km)

From Hall Terrace: on along Car Road, left into Ayr Road, right into New Bridge Street, on along Tanyard, right into Lugar Street, left into Barrhill Road, on along Tanyard, on along New Bridge Street, left into Ayr Road, right into Car Road, left into Market Lane, left into Glaisnock Street, left into Ayr Road, right into New Bridge Street, on along Tanyard, left into Lugar Street, on along B7083, on along Auchinleck Road, left into The Kirk's Alarm, left into Pottery Row, left into Jimmy Boyd Walk, on along Auchinleck Road, on along B7083, right into Lugar Street, right into Tanyard, on along New Bridge Street, left into Ayr Road, right into Car Road, on along Hall Terrace.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Car Road on to Ayr Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Tanyard on to Lugar Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Right turn across oncoming traffic: Ayr Road into Car Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Pull up on Ayr Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian crossing (lights): Auchinleck Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Traffic lights, ahead: Auchinleck Road at Terringzean View | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 8 | Mini-roundabout, left: New Bridge Street at the mini-roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.

**Known junctions**: 6 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 55.45218, -4.26629; 2 55.45471, -4.26741; 3 55.45225, -4.26643; 4 55.45286, -4.26521; 5 55.45284, -4.26524; 6 55.45509, -4.26845; 7 55.45720, -4.27520; 8 55.45231, -4.26792.

### Checker

`node tools/centres/check_route.mjs cumnock-1`: 5.0 km; **69%** on likely roads; 6 of 8 at known junctions; closest challenges 409 m apart, the pull-up and move-off pair aside. All rules met. Roads: Auchinleck Road 1163 m, b7083-99857073 700 m, New Bridge Street 625 m, Ayr Road 595 m, Tanyard 564 m, Car Road 253 m, Barrhill Road 182 m, Market Lane 165 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: "At the lights, turn right, please.".
