# Alnwick decision route

**Only 56% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 196) from the Alnwick test centre, Roxburgh House, Green Batt, Alnwick NE66 1JX. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/alnwick-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 13 recorded traces (Dispensary Street 11, Northumberland Street 11, The Peth 11, Bondgate Without 10, Clayport Street 10, Green Batt 10, Denwick Lane 9, Lagny Street 9; routes last updated 31 October 2024). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 55.41228, -1.70517; end 55.41239, -1.70519.

## Bondgate Without and Green Batt (scene `alnwick-route-1`, 4.4 km)

From the test centre: on along Roxbro Place, left into Hotspur Street, right into Bondgate Without, on along Alnmouth Road, left into West Acres, left into Ravensmede, right into West Acres, right into Alnmouth Road, on along Bondgate Without, on along Bondgate Within, on along Market Street, on along Clayport Street, left into Tower Lane, left into Green Batt, left into Hotspur Street, on along Green Batt, right into Tower Lane, right into Clayport Street, on along Market Street, right into St. Michael's Lane, left into Green Batt, left into Roxbro Place, on along the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Roxbro Place on to Hotspur Street | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Zebra crossing: Bondgate Without | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Emerging right: Ravensmede on to West Acres | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Roundabout, ahead: Alnmouth Road at the roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pull up on Bondgate Without | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian crossing (lights): Bondgate Without | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Pedestrian crossing (lights): Clayport Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix.** Not here: no lights (the area has none on the map); no right turn across traffic (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 55.41178, -1.70507; 2 55.40876, -1.69449; 3 55.40928, -1.68961; 4 55.40852, -1.69384; 5 55.40991, -1.69741; 6 55.40992, -1.69745; 7 55.41234, -1.70309; 8 55.41274, -1.70824.

### Checker

`node tools/centres/check_route.mjs alnwick-1`: 4.4 km; **56%** on likely roads; 4 of 8 at known junctions; closest challenges 338 m apart, the pull-up and move-off pair aside. All rules met. Roads: Bondgate Without 1438 m, Green Batt 707 m, Alnmouth Road 571 m, Clayport Street 305 m, West Acres 191 m, Hotspur Street 165 m, Bondgate Within 165 m, Market Street 164 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: an island our own layout rule had put at the end of Bondgate Without taken out: the map says there is none.

No new examiner sentences; without a clip: none.
