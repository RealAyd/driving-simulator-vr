# Whitby decision route

**Only 56% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 210) from the Whitby test centre, Unit F11, St Hilda's Business Centre, Green Lane, Whitby YO22 4ET. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/whitby-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (Green Lane 15, Upgang Lane 15, Larpool Lane 14, Stakesby Road 14, Eskdale Road 13, Love Lane 13, Spital Bridge 13, Castle Road 12; routes last updated 2 December 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 54.48226, -0.60856; end 54.48225, -0.60852.

## Spital Bridge and Green Lane (scene `whitby-route-1`, 4.7 km)

From the test centre: right into The Ropery, right into Green Lane, left into Spital Bridge, left into Abbots Road, left into Helredale Road, right into Helredale Gardens, right into Rohilla Close, left into Helredale Road, right into Spital Bridge, right into Green Lane, left into Saint Mary's Crescent, right into Green Lane, left into Spital Bridge, on along Larpool Lane, left into Larpool Crescent, right into Larpool Lane, on along Spital Bridge, right into Green Lane, left into The Ropery, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Spital Bridge | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: Helredale Road into Helredale Gardens | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Pedestrian crossing (lights): Helredale Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Emerging right: Saint Mary's Crescent on to Green Lane | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Emerging left: Green Lane on to Spital Bridge | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Traffic lights, ahead: Spital Bridge at Larpool Lane | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 8 | Traffic lights, ahead: Larpool Lane at Abbots Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

**The mix.** Not here: no roundabout or mini-roundabout (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 5 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 54.48089, -0.61054; 2 54.48086, -0.61054; 3 54.47586, -0.60593; 4 54.47856, -0.60959; 5 54.48292, -0.60516; 6 54.48154, -0.61001; 7 54.47872, -0.61028; 8 54.47849, -0.61037.

### Checker

`node tools/centres/check_route.mjs whitby-1`: 4.7 km; **56%** on likely roads; 5 of 8 at known junctions; closest challenges 358 m apart, the pull-up and move-off pair aside. All rules met. Roads: Spital Bridge 1337 m, Green Lane 1028 m, Helredale Road 450 m, Abbots Road 424 m, Larpool Lane 266 m, Larpool Crescent 258 m, Rohilla Close 257 m, Saint Mary's Crescent 238 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
