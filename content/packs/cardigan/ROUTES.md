# Cardigan decision route

**Only 59% of this route is on traced roads (under 60%).**

One "Decisions only" practice route (the build-all order, row 193) from the Cardigan test centre, Crown Buildings, Napier Street, Cardigan SA43 1ED. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/cardigan-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 32 recorded traces (Napier Street 32, Pont-y-Cleifion 26, Aberystwyth Road 20, Feidrfair 20, Pendre 20, Coedmor Lane 18, North Road 18, Stryd y Priordy 12; routes last updated 13 November 2026). So every road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to robots and were not read.

**Start and finish.** Start 52.08555, -4.65819; end 52.08517, -4.65779, on the street by the test centre (its way in is not a road on the map).

## Aberystwyth Road and North Road (scene `cardigan-route-1`, 4.7 km)

From Napier Street: left into Napier Gardens, on along Maes-yr-Haf, on along Rhos-y-Dre, on along Maes-Henffordd, left into Feidr Henffordd, right into Aberystwyth Road, right into A487, on along Pont-y-Cleifion, on along Finch's Square, on along Stryd y Priordy, right into Pendre, on along North Road, on along Aberystwyth Road, left into Ger-y-Meini, on along Aberystwyth Road, on along North Road, left into Napier Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Feidr Henffordd on to Aberystwyth Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Aberystwyth Road on to A487 | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Roundabout, right: A487 at the roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on Pont-y-Cleifion | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian crossing (lights): North Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Left turn: Aberystwyth Road into Ger-y-Meini | A pedestrian crossing the side road | Mirrors, signal left; wait; look left, left mirror, go |
| 8 | Pedestrian crossing (lights): North Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix.** It has traffic lights, a roundabout or mini-roundabout, a pedestrian crossing and a left turn with someone crossing the side road. **Not here:** a right turn across oncoming traffic (Ger-y-Meini is on the left).

**Known junctions**: 4 of 8 by the checker (our reading: the source lists roads, not junctions).

**Challenge positions** (lat, lon): 1 52.08884, -4.64928; 2 52.08982, -4.64512; 3 52.08330, -4.65347; 4 52.08341, -4.65910; 5 52.08342, -4.65914; 6 52.08645, -4.65647; 7 52.08917, -4.64855; 8 52.08648, -4.65625.

### Checker

`node tools/centres/check_route.mjs cardigan-1`: 4.7 km; **59%** on likely roads; 4 of 8 at known junctions; closest challenges 346 m apart, the pull-up and move-off pair aside. All rules met. Roads: Aberystwyth Road 1279 m, A487 937 m, North Road 615 m, Pendre 280 m, Pont-y-Cleifion 227 m, Maes-Henffordd 217 m, Napier Gardens 204 m, Stryd y Priordy 202 m.

### Drive

Each of the four drives passes after the last change (the right answers; traffic patterns 4 and 14; Skip ahead), and so does the drive with each challenge alone.

No new examiner sentences; without a clip: "At the lights, turn right, please.".
