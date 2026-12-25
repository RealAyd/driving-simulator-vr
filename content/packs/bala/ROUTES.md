# Bala decision route

**Only 55% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 206) from the Bala test centre, Unit 4, Penllyn Workshops, Bala LL23 7SP. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/bala-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 11 recorded traces (Church Street 10, Heol Aran 8, Heol Tegid 8, Heol Yr Orsaf 8, Y Stryd Fawr 8, Heol Pensarn 5, Cefnddwysarn 4, Coed Y Lon / Coed Y Lon Cottages 4; routes last updated 9 November 2024). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 52.90900, -3.59943; end 52.90908, -3.59928, on the street by the test centre (its way in is not a road on the map).

## Y Stryd Fawr and Heol Pensarn (scene `bala-route-1`, 3.1 km)

From Heol Plasey: right into Heol Aran, right into Y Stryd Fawr, on along Heol Yr Orsaf, right into B4391, right into Ffordd y Gerddi, right into Heol Tegid, left into Y Stryd Fawr, on along Heol Pensarn, right into Stryd y Fron, left into Cae Croes, right into Stryd y Fron, left into Heol Pensarn, on along Y Stryd Fawr, right into Heol Tegid, right into Heol Plasey.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Crossroads, right turn across oncoming traffic: Heol Aran on to Y Stryd Fawr | A white car coming from the road ahead | Mirrors, signal right; wait; look right and left, go |
| 2 | Pedestrian crossing (lights): Y Stryd Fawr | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Right turn across oncoming traffic: B4391 into Ffordd y Gerddi | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging left: Heol Tegid on to Y Stryd Fawr | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pull up on Heol Pensarn | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging right: Cae Croes on to Stryd y Fron | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Y Stryd Fawr into Heol Tegid | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning right, wait for the car coming the other way (1).

**The mix.** Not here: no lights (the area has none on the map); no roundabout or mini-roundabout (the area has none on the map).

**Known junctions**: 5 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 52.90917, -3.60054; 2 52.91193, -3.59595; 3 52.91044, -3.59362; 4 52.91034, -3.59857; 5 52.90873, -3.60152; 6 52.90871, -3.60156; 7 52.90984, -3.60627; 8 52.91022, -3.59899.

### Checker

`node tools/centres/check_route.mjs bala-1`: 3.1 km; **55%** on likely roads; 5 of 8 at known junctions; closest challenges 310 m apart, the pull-up and move-off pair aside. All rules met. Roads: Y Stryd Fawr 807 m, Stryd y Fron 506 m, Heol Pensarn 431 m, Heol Tegid 342 m, B4391 264 m, Ffordd y Gerddi 235 m, Heol Plasey 182 m, Cae Croes 170 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
