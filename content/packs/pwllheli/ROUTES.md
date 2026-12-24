# Pwllheli decision route

**Few traces: 6.**

One "Decisions only" practice route (the build-all order, row 201) from the Pwllheli test centre, 33A Cardiff Road, Pwllheli LL53 5NT. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/pwllheli-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 6 recorded traces (Ffordd Caerdydd 6, Ffordd y Cob 6, Lôn Dywod 5, Y Prom 4, Yr Ala 4, Allt Salem 3, Lon Abererch 3, Lôn Boduan 3; routes last updated 3 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 52.88059, -4.42338; end 52.88083, -4.42314.

## Yr Ala and Ffordd Caerdydd (scene `pwllheli-route-1`, 4.3 km)

From the test centre: left into Ffordd Caerdydd, on along Cardiff Road, on along Ffordd Caerdydd, left into Yr Ala, on along Erwenni, right into Yr Ala, right into Bro Llwyn, right into Yr Ala, on along Lôn Dywod, right into Maes yr Orsaf, on along Ffordd y Cob, on along Sarn Badrig, right into Y Prom, right into Ffordd Caerdydd.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Ffordd Caerdydd | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Mini-roundabout, ahead: Ffordd Caerdydd at the mini-roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Emerging left: Ffordd Caerdydd on to Yr Ala | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Right turn across oncoming traffic: Yr Ala into Bro Llwyn | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian crossing (lights): Yr Ala | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Zebra crossing: Ffordd y Cob | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Pedestrian stepping out: Y Prom | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix.** Not here: no lights (the area has none on the map).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 52.88191, -4.42350; 2 52.88194, -4.42351; 3 52.88531, -4.42154; 4 52.88795, -4.41949; 5 52.88710, -4.42593; 6 52.88803, -4.41903; 7 52.88347, -4.41421; 8 52.88126, -4.41483.

### Checker

`node tools/centres/check_route.mjs pwllheli-1`: 4.3 km; **85%** on likely roads; 4 of 8 at known junctions; closest challenges 326 m apart, the pull-up and move-off pair aside. All rules met. Roads: Yr Ala 1234 m, Ffordd Caerdydd 978 m, Y Prom 704 m, Ffordd y Cob 639 m, Bro Llwyn 248 m, Erwenni 169 m, Sarn Badrig 76 m, Lôn Dywod 73 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: none.
