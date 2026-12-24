# Penzance decision route

**Only 53% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 203) from the Penzance test centre, 1 Alverton Terrace, Penzance TR18 4JH. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/penzance-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 12 recorded traces (Alverton Road 11, Boscathnoe Lane 6, Chyandour Cliff 6, Mount Misery 6, New Road 6, Penalverne Drive 6, Stringers Hill 6, Western Promenade Road 6; routes last updated 9 August 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 50.11804, -5.54211; end 50.11790, -5.54309, on the street by the test centre (its way in is not a road on the map).

## Alverton Road and New Road (scene `penzance-route-1`, 4.6 km)

From Alverton Road: right into Buriton Row, left into Morrab Road, left into Alverton Street, on along Alverton Road, left into The Ropewalk, on along Higher Lidden Road, on along Lidden Road, right into New Road, right into Carne Road, right into Charles Street, right into Carne Road, left into New Road, on along Western Promenade Road, left into Alexandra Road, right into Trewithen Road, right into Alverton Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Zebra crossing: Alverton Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Mini-roundabout, ahead: Alverton Road at the mini-roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Pull up on Alverton Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Lidden Road on to New Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Traffic lights, left: Carne Road on to New Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Roundabout, left: Western Promenade Road at the roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: Alexandra Road into Trewithen Road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a right turn across traffic.

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 50.11819, -5.54114; 2 50.11705, -5.54611; 3 50.11647, -5.55083; 4 50.11644, -5.55085; 5 50.10968, -5.54704; 6 50.10802, -5.54916; 7 50.11259, -5.54080; 8 50.11504, -5.54433.

### Checker

`node tools/centres/check_route.mjs penzance-1`: 4.6 km; **53%** on likely roads; 4 of 8 at known junctions; closest challenges 395 m apart, the pull-up and move-off pair aside. All rules met. Roads: Alverton Road 1399 m, New Road 744 m, The Ropewalk 500 m, Alexandra Road 378 m, Lidden Road 313 m, Western Promenade Road 280 m, Trewithen Road 276 m, Carne Road 174 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: "At the lights, turn left, please.".
