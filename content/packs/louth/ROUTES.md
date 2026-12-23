# Louth decision route

One "Decisions only" practice route (the build-all order, row 200) from the Louth test centre, Meridian Leisure Centre, Wood Lane, Louth LN11 8RS. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/louth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 12 recorded traces (Grimsby Road 12, Wood Lane 12, Kenwick Hill 11, Kenwick Road 11, Legbourne Road 11, Louth Bypass 11, North Holme Road 11, Stewton Lane 11; routes last updated 30 January 2025). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 53.36280, 0.01241; end 53.36266, 0.01223, on the street by the test centre (its way in is not a road on the map).

## Wood Lane and Legbourne Road (scene `louth-route-1`, 4.9 km)

From Wood Lane: right into Sycamore Drive, left into Laburnum Crescent, on along Sycamore Drive, left into Wood Lane, on along Stewton Lane, left into Kenwick Road, left into Legbourne Road, right into Field Drive, left into Barley Road, left into Plough Lane, left into Harvest Way, left into Fresian Way, on along Field Drive, left into Legbourne Road, right into Kenwick Road, right into Stewton Lane, on along Wood Lane, on along St Bernards Avenue, right into Wood Way, left into Virginia Drive, left into The Link, left into St Bernards Avenue, on along Wood Lane.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, right: Wood Lane at the mini-roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Mini-roundabout, left: Sycamore Drive at the mini-roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Emerging left: Stewton Lane on to Kenwick Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Right turn across oncoming traffic: Legbourne Road into Field Drive | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Pull up on Legbourne Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Kenwick Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: St Bernards Avenue into Wood Way | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix.** Not here: no lights (the area has none on the map); no pedestrian crossing (the area has some, but none on this loop where a challenge fits with the others).

**Known junctions**: 3 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 53.36311, 0.01282; 2 53.36314, 0.01313; 3 53.35989, 0.00534; 4 53.35520, 0.01358; 5 53.35548, 0.01306; 6 53.35550, 0.01303; 7 53.35782, 0.00813; 8 53.36398, 0.01406.

### Checker

`node tools/centres/check_route.mjs louth-1`: 4.9 km; **66%** on likely roads; 3 of 8 at known junctions; closest challenges 386 m apart, the pull-up and move-off pair aside. All rules met. Roads: Wood Lane 943 m, Legbourne Road 898 m, Kenwick Road 741 m, Stewton Lane 617 m, Sycamore Drive 289 m, St Bernards Avenue 270 m, Laburnum Crescent 228 m, Field Drive 168 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

Fixed on the way: a parked car on Virginia Drive, where the learner meets oncoming traffic, taken out.

No new examiner sentences; without a clip: none.
