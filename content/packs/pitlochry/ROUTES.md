# Pitlochry decision route

**59% of the route is on traced roads, under 60%.** East Moulin Road, about 1.3 km, is the only way back from Moulin and is not named by the source.

One "Decisions only" practice route (the build-all order, row 282) from the Pitlochry test centre, Pitlochry Fire Station, 16 Atholl Road, Pitlochry, PH16 5BX
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/pitlochry-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 5 recorded traces (routepov.com). Roads used most: Atholl Road, Perth Road and Windsor Gardens 5, Foss Road and West Moulin Road 4.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Atholl Road and West Moulin Road (scene `pitlochry-route-1`, 3.3 km): ready

North-west along Atholl Road, right at the lights up West Moulin Road, through Moulin by the St Colm Place mini-roundabout, sharp right down East Moulin Road, right on to Atholl Road and past the centre to the signal crossing.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Atholl Road on to West Moulin Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pull up on West Moulin Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Mini-roundabout, ahead: West Moulin Road at the St Colm Place mini-roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pedestrian stepping out: East Moulin Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: East Moulin Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: East Moulin Road on to Atholl Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Pedestrian crossing (lights): Atholl Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix:** lights (1), the pull-up and move-off pair (2, 3), a mini-roundabout (4), pedestrians stepping out (5, 6), emerging right (7) and a signal crossing (8). Not here: a roundabout (none in the town) and a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs pitlochry-1`: 3.3 km; **59%** on likely roads (East Moulin Road 1292 m, West Moulin Road 1079 m, Atholl Road 844 m, Ferry Road 8 m, St Colm Place 8 m, residential-304901571 6 m, Station Lane 6 m, Lettoch Terrace 6 m); 3 of 8 at known junctions
(Atholl Road and West Moulin Road lights; St Colm Place mini-roundabout; Atholl Road and East Moulin Road). All rules met.

### Drives

`ROUTES=pitlochry-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=pitlochry-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
