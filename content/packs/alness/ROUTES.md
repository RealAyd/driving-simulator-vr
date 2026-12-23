# Alness decision route

One "Decisions only" practice route (the build-all order, row 199) from the Alness test centre, Unit 22 Fyrish Way, Teaninich Industrial Estate, Alness IV17 0PJ. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/alness-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 32 recorded traces (Teaninich Avenue 32, Struie Road 26, High Street 24, Ardross Street 22, Novar Road 22, Obsdale Road 16, Fyrish Way 15, Airfield Road 14; routes last updated 12 September 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 57.69075, -4.26880; end 57.69055, -4.26890, on the street by the test centre (its way in is not a road on the map).

## Novar Road and High Street (scene `alness-route-1`, 4.3 km)

From Fyrish Way: left into Teaninich Avenue, on along B817, on along Novar Road, on along B817, on along High Street, on along Obsdale Road, left into Caplich Road, left into Perrins Road, left into Ardross Street, left into Averon Road, right into Bank Lane, right into High Street, on along B817, on along Novar Road, on along B817, left into Teaninich Avenue, right into Fyrish Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, right: Teaninich Avenue at the roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Zebra crossing: High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pull up on Perrins Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Bank Lane on to High Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Novar Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Teaninich Avenue into Fyrish Way | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Not here: no lights (the area has none on the map).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 57.69248, -4.27069; 2 57.69628, -4.25821; 3 57.69555, -4.25118; 4 57.69686, -4.24840; 5 57.69685, -4.24844; 6 57.69597, -4.25447; 7 57.69577, -4.26088; 8 57.69114, -4.26809.

### Checker

`node tools/centres/check_route.mjs alness-1`: 4.3 km; **65%** on likely roads; 4 of 8 at known junctions; closest challenges 385 m apart, the pull-up and move-off pair aside. All rules met. Roads: Novar Road 1103 m, High Street 786 m, Perrins Road 549 m, B817 527 m, Teaninich Avenue 497 m, Obsdale Road 219 m, Fyrish Way 159 m, Averon Road 122 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: islands our own layout rule had put on the Teaninich Avenue, B817 and Westford arms taken out, after checking that the map has none there; the B817 roundabout spoken of a little earlier, so that traffic is held off the first turn.

No new examiner sentences; without a clip: none.
