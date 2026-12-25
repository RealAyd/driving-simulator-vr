# Castle Douglas decision route

**Only 52% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 209) from the Castle Douglas test centre, Carlingwark Cottage, Carlingwark Arc, Buchan Street, Castle Douglas DG7 1TH. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/castle-douglas-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 19 recorded traces (Buchan Brig 16, King Street 14, Queen Street 14, Bridge of Dee Diversion 7, St Andrew Street 6, Threave Bridge 6, Whitepark Road 6, Alvingham Avenue 5; routes last updated 21 July 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 54.93144, -3.93576; end 54.93130, -3.93588, on the street by the test centre (its way in is not a road on the map).

## King Street and Queen Street (scene `castle-douglas-route-1`, 4.6 km)

From B736: left into C3s, right into Old Military Road, right into C15s, on along C3s, right into B736, on along Buchan Brig, on along B736, on along King Street, right into St Andrew Street, right into Queen Street, right into King Street, right into Carlingwark Street, right into Marle Street, right into King Street, left into Queen Street, left into St Andrew Street, right into King Street, right into Church Street, right into Queen Street, left into King Street, on along B736, on along Buchan Brig, on along B736.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on B736 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Emerging right: the C3s on to the B736 | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Right turn across oncoming traffic: King Street into St Andrew Street | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Emerging right: Queen Street on to King Street | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Right turn across oncoming traffic: St Andrew Street into King Street | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Emerging left: Queen Street on to King Street | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Pedestrian stepping out: B736 | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix.** Not here: no lights (the area has none on the map); no roundabout or mini-roundabout (the area has some, but none on this loop where a challenge fits with the others); no pedestrian crossing (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 54.93060, -3.93629; 2 54.93057, -3.93630; 3 54.92952, -3.93817; 4 54.93893, -3.93218; 5 54.93646, -3.93317; 6 54.93900, -3.93193; 7 54.93646, -3.93317; 8 54.93391, -3.93330.

### Checker

`node tools/centres/check_route.mjs castle-douglas-1`: 4.6 km; **52%** on likely roads; 4 of 8 at known junctions; closest challenges 312 m apart, the pull-up and move-off pair aside. All rules met. Roads: B736 1328 m, King Street 1122 m, Queen Street 965 m, C3s 563 m, St Andrew Street 225 m, Carlingwark Street 122 m, Church Street 109 m, Buchan Brig 66 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
