# Monmouth decision route

**Only 54% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 191) from the Monmouth test centre, Old Dixton Road, Monmouth NP25 3DP. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/monmouth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 14 recorded traces (Old Dixton Road 14, Monk Street 11, St. James' Square 11, Cinderhill Street 10, Dixton Road 10, Blestium Street 8, Monnow Street 8, Portal Road 8; routes last updated 26 September 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 51.81340, -2.70912; end 51.81336, -2.70899.

## Dixton Road and Monnow Street (scene `monmouth-route-1`, 5.9 km)

From the test centre: left into Old Dixton Road, on along St. James' Square, on along Whitecross Street, right into Monk Street, right into Dixton Road, on along Priory Street, on along Agincourt Square, on along Monnow Street, left into Blestium Street, on along B4293, right into Cinderhill Street, on along St. Thomas's Square, on along Drybridge Street, on along Rockfield Road, on along Inglis Bridge, right into Osbaston Road, on along The Parade, on along Monk Street, left into Whitecross Street, on along St. James' Square, on along Old Dixton Road, right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Monk Street into Dixton Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Pull up on Dixton Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, right: Dixton Road at the roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Pedestrian stepping out: Dixton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian crossing (lights): Monnow Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Zebra crossing: Rockfield Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Emerging right: Inglis Bridge on to Osbaston Road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix.** Not here: no lights (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 5 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 51.81416, -2.71294; 2 51.81556, -2.70944; 3 51.81558, -2.70942; 4 51.81853, -2.70192; 5 51.81610, -2.70871; 6 51.81040, -2.71821; 7 51.81136, -2.72398; 8 51.81712, -2.71538.

### Checker

`node tools/centres/check_route.mjs monmouth-1`: 5.9 km; **54%** on likely roads; 5 of 8 at known junctions; closest challenges 334 m apart, the pull-up and move-off pair aside. All rules met. Roads: Dixton Road 1863 m, unclassified-169458583 653 m, Monnow Street 368 m, Rockfield Road 319 m, Monk Street 305 m, Priory Street 283 m, Osbaston Road 217 m, Old Dixton Road 208 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: small islands our own layout rule had put on the Blestium Street, B4293 and Cinderhill Street arms taken out, after checking that the map has none there.

No new examiner sentences; without a clip: none.

### After the review, 25 December 2026

No road joins the mini-roundabout on Dixton Road, so no car could come round it: challenge 5 (`dixton-mini`) is now someone stepping out on Dixton Road before it.
