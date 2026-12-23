# Wallasey decision route

**Only 58% of this route is on traced roads (under 60%).**

**Few traces: 5.**

One "Decisions only" practice route (the build-all order, row 194) from the Wallasey test centre, 17c King Street, Wallasey CH44 8AT. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/wallasey-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 5 recorded traces (Brighton Street 5, Wallasey Road 5, King Street 4, Mill Lane 4, Seabank Road 4, St Alban's Road 4, Borough Road 3, Breck Road 3; routes last updated 3 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 53.41862, -3.02748; end 53.41857, -3.02740.

## King Street and Brighton Street (scene `wallasey-route-1`, 4.3 km)

From the test centre: right into Union Street, left into King Street, on along Seabank Road, right into Warwick Drive, right into Manor Lane, on along Richard Chubb Drive, right into Webster Avenue, left into Captain Charles Jones Walk, on along Royden Avenue, right into Maddock Road, left into Seabank Road, on along King Street, on along Brighton Street, right into Leopold Street, right into Harcourt Avenue, left into Edith Road, right into Borough Road, on along Poulton Road, right into Mainwaring Road, on along Liscard Road, right into Littledale Road, left into Brighton Street, on along King Street, left into Union Street, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on King Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Emerging left: Maddock Road on to Seabank Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Traffic lights, ahead: King Street at Brighton Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 5 | Pedestrian crossing (lights): Brighton Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Right turn across oncoming traffic: Brighton Street into Leopold Street | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Emerging right: Edith Road on to Borough Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Traffic lights, ahead: Brighton Street at King Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |

**The mix.** Not here: no roundabout or mini-roundabout (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 3 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 53.42119, -3.02931; 2 53.42121, -3.02934; 3 53.42348, -3.03092; 4 53.41836, -3.02656; 5 53.41563, -3.02381; 6 53.41289, -3.02144; 7 53.41226, -3.02460; 8 53.41809, -3.02635.

### Checker

`node tools/centres/check_route.mjs wallasey-1`: 4.3 km; **58%** on likely roads; 3 of 8 at known junctions; closest challenges 308 m apart, the pull-up and move-off pair aside. All rules met. Roads: King Street 1080 m, Brighton Street 872 m, Seabank Road 467 m, Littledale Road 352 m, Edith Road 194 m, Mainwaring Road 176 m, Warwick Drive 170 m, Royden Avenue 116 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
