# Isle of Skye (Broadford) decision route

One "Decisions only" practice route (the build-all order, row 270) from the Isle of Skye (Broadford) test centre, Fire Station, Old School House, Broadford, IV49 9AQ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/isle-of-skye-broadford-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: A87, Rathad na h-Atha, Pàirc an Aoil, A851.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Main Road and Ford Road (scene `isle-of-skye-broadford-route-1`, 3.4 km): ready

Right on to the A87 and west through the village, left by Rathad na h-Atha and back on to the A87, right on to the B8083, left by Sealladh a' Bhàigh and Rathad a' Ghlinne, right on to the A87, and left to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Rathad na Seann Sgoile on to the A87 | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on the A87 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian crossing (lights): the A87 | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Right turn across oncoming traffic: the A87 into the B8083 | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Emerging right: Rathad a' Ghlinne on to the A87 | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: the A87 | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Left turn, someone crossing the side road: the A87 into Rathad na Seann Sgoile | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix:** emerging right (1, 6), the pull-up and move-off pair (2, 3), a signal crossing (4), a right turn across traffic (5), a pedestrian stepping out (7) and a left turn with someone crossing (8). Not here: lights at a junction, a roundabout and a mini-roundabout.

### Checker

`node tools/centres/check_route.mjs isle-of-skye-broadford-1`: 3.4 km; **79%** on likely roads (A87 2505 m, Sealladh a' Bhàigh 267 m, Rathad na Seann Sgoile 155 m, Rathad na h-Atha 154 m, B8083 141 m, Rathad a' Ghlinne 136 m, Pàirc an Aoil 6 m, unclassified-744153380 3 m); 3 of 8 at known junctions
(The A87 and Rathad na Seann Sgoile; The A87 and the B8083). All rules met.

### Drives

`ROUTES=isle-of-skye-broadford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=isle-of-skye-broadford-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
