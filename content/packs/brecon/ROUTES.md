# Brecon decision route

**Few traces: 5.**

One "Decisions only" practice route (the build-all order, row 189) from the Brecon test centre, Camden Road, Brecon LD3 7RT. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/brecon-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 5 recorded traces (Bridge Street 5, Camden Road 5, Newgate Street 5, Orchard Street 5, The Struet 5, Watton 5, Ffrwdgrech Road 4, Heol Gouesnou 4; routes last updated 10 December 2024). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 51.94626, -3.38422; end 51.94616, -3.38390.

## Camden Road and Heol Gouesnou (scene `brecon-route-1`, 4.4 km)

From the test centre: right into Camden Road, right into Watton, right into Heol Gouesnou, right into The Struet, left into Priory Hill, left into Postern, right into St. John's Road, right into North Road, right into Maendu Street, right into Priory Hill, right into The Struet, left into Heol Gouesnou, left into Cerrigcochion Road, right into Camden Road, right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Driving Test Centre on to Camden Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Camden Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Mini-roundabout, ahead: Heol Gouesnou at the mini-roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Zebra crossing: Heol Gouesnou | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Right turn across oncoming traffic: St. John's Road into North Road | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Traffic lights, left: The Struet on to Heol Gouesnou | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Traffic lights, left: Heol Gouesnou on to Cerrigcochion Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 51.94662, -3.38437; 2 51.94412, -3.37970; 3 51.94410, -3.37967; 4 51.94602, -3.38511; 5 51.94856, -3.38883; 6 51.95021, -3.39372; 7 51.94934, -3.39122; 8 51.94736, -3.38700.

### Checker

`node tools/centres/check_route.mjs brecon-1`: 4.4 km; **80%** on likely roads; 4 of 8 at known junctions; closest challenges 398 m apart, the pull-up and move-off pair aside. All rules met. Roads: Camden Road 1172 m, Heol Gouesnou 1093 m, Watton 1013 m, Priory Hill 320 m, The Struet 284 m, Driving Test Centre 134 m, St. John's Road 128 m, North Road 126 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: "At the lights, turn left, please.".
