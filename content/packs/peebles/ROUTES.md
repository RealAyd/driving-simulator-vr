# Peebles decision route

**Few traces: 8.**

One "Decisions only" practice route (the build-all order, row 208) from the Peebles test centre, Tweeddale District Council, Rosetta Road, Peebles EH45 8DN. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/peebles-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 8 recorded traces (Edinburgh Road 8, Rosetta Road 8, Innerleithen Road 7, Kingsmeadows Road 7, March Street 7, Tweed Bridge 7, Cardrona Way 5, Horsbrugh Ford 5; routes last updated 30 September 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 55.65690, -3.19763; end 55.65604, -3.19687, on the street by the test centre (its way in is not a road on the map).

## Rosetta Road and Edinburgh Road (scene `peebles-route-1`, 3.1 km)

From Rosetta Road: right into Kingsland Square, right into Rosetta Place, right into Kingsland Road, left into Rosetta Road, left into March Street, right into Edinburgh Road, right into Innerleithen Road, on along Eastgate, on along High Street, right into A72, on along Cuddy Bridge, on along A72, left into Old Town, right into Young Street, on along Rosetta Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Rosetta Road into Kingsland Square | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Pull up on Rosetta Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: March Street on to Edinburgh Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Roundabout, right: Edinburgh Road at the roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Right turn across oncoming traffic: Old Town into Young Street | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Pedestrian stepping out: Rosetta Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix.** Not here: no lights (the area has none on the map).

**Known junctions**: 2 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 55.65828, -3.19877; 2 55.65711, -3.19777; 3 55.65709, -3.19776; 4 55.65559, -3.18945; 5 55.65179, -3.18461; 6 55.65195, -3.18904; 7 55.65209, -3.19496; 8 55.65520, -3.19665.

### Checker

`node tools/centres/check_route.mjs peebles-1`: 3.1 km; **63%** on likely roads; 2 of 8 at known junctions; closest challenges 341 m apart, the pull-up and move-off pair aside. All rules met. Roads: Rosetta Road 777 m, Edinburgh Road 523 m, March Street 448 m, Young Street 271 m, High Street 227 m, Innerleithen Road 170 m, Old Town 148 m, Eastgate 94 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: islands our own layout rule had put on the Edinburgh Road and Innerleithen Road arms taken out: the map has none there.

No new examiner sentences; without a clip: none.
