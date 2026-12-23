# Slough (London) decision route

One "Decisions only" practice route (the build-all order, row 43) from the Slough (London) test centre, 12 Waterside Drive, Slough, SL3 6EZ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/slough-london-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 32 recorded traces (routepov.com). Roads used most: Station Road and Waterside Drive 32, High Street 26, Uxbridge Road 24, Langley Road 22, Wellington Street 21, London Road 19, Sussex Place 18.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Langley Road and London Road (scene `slough-london-route-1`, 6.0 km): ready

Right out of Waterside Drive and down Station Road, right at the lights along Langley Road, by Cockett Road, Trelawney Avenue and Blandford Road South to London Road, left at the lights up High Street, and by Station Road left into Waterside Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Waterside Drive on to Station Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Station Road on to Langley Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Roundabout, ahead: Langley Road at the Spencer Road roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on Langley Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Zebra crossing: Trelawney Avenue | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Traffic lights, left: London Road on to High Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Left turn, someone crossing the side road: Station Road into Waterside Drive | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix:** emerging right (1), a right turn and a left turn at lights (2, 7), a roundabout (3), the pull-up and move-off pair (4, 5), a zebra crossing (6) and a left turn with someone crossing (8). Not here: a mini-roundabout (none on the loop) and emerging left.

### Checker

`node tools/centres/check_route.mjs slough-london-1`: 6.0 km; **81%** on likely roads (London Road 1276 m, High Street 1259 m, Langley Road 1003 m, Station Road 985 m, Trelawney Avenue 375 m, Waterside Drive 325 m, Cockett Road 306 m, Blandford Road South 236 m); 5 of 8 at known junctions
(Waterside Drive at Station Road; Station Road, High Street and Langley Road lights; Langley Road and Spencer Road roundabout; High Street and London Road lights). All rules met.

### Drives

`ROUTES=slough-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=slough-london-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
