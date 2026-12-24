# Hexham decision route

**Only 55% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 195) from the Hexham test centre, St Andrews House, Haugh Lane, Hexham NE46 3EW. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hexham-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 10 recorded traces (Haugh Lane 10, Priestpopple 10, Station Road 10, Alemouth Road 9, Rotary Way 9, Bridge End Roundabout 8, Burnland Terrace 7, Corbridge Road 7; routes last updated 20 January 2025). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 54.97426, -2.10249; end 54.97417, -2.10252.

## Haugh Lane and Burnland Terrace (scene `hexham-route-1`, 3.8 km)

From the test centre: right into Haugh Lane Industrial Estate, right into Haugh Lane, on along Eilansgate, left into Leazes Crescent, on along Burnland Terrace, on along Hencotes, on along Battle Hill, on along Priestpopple, on along Corbridge Road, right into Priestpopple, left into Station Road, left into Alemouth Road, right into Haugh Lane, right into Haugh Lane Industrial Estate, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Haugh Lane Industrial Estate on to Haugh Lane | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Eilansgate | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, ahead: Burnland Terrace at Allendale Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pedestrian crossing (lights): Hencotes | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Mini-roundabout, ahead: Corbridge Road at the mini-roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Zebra crossing: Station Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Haugh Lane into Haugh Lane Industrial Estate | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.

**Known junctions**: 3 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 54.97323, -2.10270; 2 54.97428, -2.11130; 3 54.97428, -2.11134; 4 54.96982, -2.11002; 5 54.96988, -2.10498; 6 54.97026, -2.09675; 7 54.97286, -2.09492; 8 54.97300, -2.10242.

### Checker

`node tools/centres/check_route.mjs hexham-1`: 3.8 km; **55%** on likely roads; 3 of 8 at known junctions; closest challenges 308 m apart, the pull-up and move-off pair aside. All rules met. Roads: Eilansgate 521 m, Haugh Lane 465 m, Burnland Terrace 450 m, Priestpopple 441 m, Hencotes 418 m, Station Road 359 m, Alemouth Road 198 m, Driving Test Centre 170 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
