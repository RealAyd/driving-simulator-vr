# Leeds (Colton Mill) decision route

One "Decisions only" practice route (the build-all order, row 273) from the Leeds (Colton Mill) test centre, Part Ground Floor, Unit 1, Colton Mill Office Park, Bullerthorpe Lane, Leeds, LS15 9JN
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/leeds-colton-mill-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (routepov.com). Roads used most: Bullerthorpe Lane, Selby Road, Skyliner Roundabout and Stile Hill Way on 10 of the 10 that name their roads, Colton Lane, Colton Road East and Station Road 8.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Stile Hill Way and Colton Lane (scene `leeds-colton-mill-route-1`, 3.3 km): ready

From the centre by Bullerthorpe Lane and Stile Hill Way to Selby Road, left at the lights, round Skyliner Roundabout into Colton Lane, through Colton by the School Lane mini-roundabout, along Colton Road East, and right on to Stile Hill Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead: Bullerthorpe Lane at the Stile Hill Way roundabout | A white car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 2 | Traffic lights, left: Stile Hill Way on to Selby Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Roundabout, left: Selby Road at Skyliner Roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Pull up on Colton Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Colton Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Mini-roundabout, ahead: Colton Lane at the School Lane mini-roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Emerging right: Colton Road East on to Stile Hill Way | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix:** roundabouts (1, 3), lights (2), the pull-up and move-off pair (4, 5), a pedestrian stepping out (6), a mini-roundabout (7) and emerging right (8). Not here: a crossing on its own.

### Checker

`node tools/centres/check_route.mjs leeds-colton-mill-1`: 3.3 km; **96%** on likely roads (Colton Lane 1010 m, Selby Road 734 m, Stile Hill Way 554 m, Colton Road East 437 m, Bullerthorpe Lane 414 m, tertiary-4674756 59 m, Skyliner Roundabout 23 m, School Lane 20 m); 4 of 8 at known junctions
(Bullerthorpe Lane and Stile Hill Way roundabout; Cracked Egg roundabout; Skyliner Roundabout; Colton Road East at Stile Hill Way). All rules met.

### Drives

`ROUTES=leeds-colton-mill-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=leeds-colton-mill-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
