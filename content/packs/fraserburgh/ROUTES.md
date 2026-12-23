# Fraserburgh decision route

**Only 59% of this route is on traced roads (under 60%).**

**Few traces: 7.**

One "Decisions only" practice route (the build-all order, row 211) from the Fraserburgh test centre, Office No.7, Business Park South, Harbour Road, Fraserburgh AB43 9TN. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/fraserburgh-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 7 recorded traces (Commerce Street 5, Heddle Court 5, South Harbour Road 5, Boothby Road 4, Mid Street 4, Broad Street 3, College Bounds 3, Gallowhill Road 3; routes last updated 3 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 57.69053, -2.00287; end 57.69050, -2.00284.

## South Harbour Road and Commerce Street (scene `fraserburgh-route-1`, 5.4 km)

From the test centre: right into Dalrymple Street, on along Shore Street, left into Kirk Brae, on along Broad Street, right into Commerce Street, right into School Street, right into Lodge Walk, left into Commerce Street, right into Dalrymple Street, on along South Harbour Road, right into Harbour Road, right into South Harbour Road, left into Station Brae, left into Seaforth Street, right into Victoria Street, right into Saltoun Place, on along Cross Street, left into Mid Street, on along Gallowhill Road, right into Moray Road, right into College Bounds, on along High Street, right into Cross Street, left into Mid Street, right into Broad Street, left into Commerce Street, right into Dalrymple Street, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, ahead: Broad Street at Mid Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 2 | Pull up on Commerce Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Commerce Street on to Dalrymple Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Emerging left: Station Brae on to Seaforth Street | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Right turn across oncoming traffic: Gallowhill Road into Moray Road | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Traffic lights, right: Mid Street on to Broad Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix.** Not here: no roundabout or mini-roundabout (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 2 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 57.69302, -2.00508; 2 57.69125, -2.00610; 3 57.69125, -2.00616; 4 57.69132, -2.00391; 5 57.69047, -2.00452; 6 57.69197, -2.01634; 7 57.69434, -2.01098; 8 57.69285, -2.00533.

### Checker

`node tools/centres/check_route.mjs fraserburgh-1`: 5.4 km; **59%** on likely roads; 2 of 8 at known junctions; closest challenges 375 m apart, the pull-up and move-off pair aside. All rules met. Roads: South Harbour Road 1133 m, Commerce Street 585 m, Mid Street 560 m, Broad Street 426 m, College Bounds 336 m, Cross Street 277 m, Moray Road 270 m, High Street 233 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: "At the lights, turn right, please.".
