# Bristol (Kingswood) decision route

One "Decisions only" practice route (the build-all order, row 22) from the Bristol (Kingswood) test centre, The Siston Centre, Station Road, Kingswood, Bristol, BS15 4GQ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/bristol-kingswood-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (routepov.com). Roads used most: Station Road 15, Station Road Link 13, Dramway Roundabout 10, High Street and Shortwood Hill 9, Siston Hill Roundabout 8, London Road and Ring Road Path 7.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Station Road and Siston Hill (scene `bristol-kingswood-route-1`, 4.1 km): ready

Left out of the test centre to the Station Road roundabout, along Station Road Link and round Siston Hill Roundabout and back, up the whole of Station Road, back by Gloucester, Eastleigh, Jubilee, Middle, Larch and Birch Roads, Yew Tree Drive, Chestnut Road and Chiphouse Road, and down Station Road to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the test centre's road on to Station Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, right: Station Road Link on to Siston Hill Roundabout | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 3 | Roundabout, ahead: Station Road Link at the Station Road roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Mini-roundabout, ahead: Station Road at the Bridge Road mini-roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pull up on Station Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging right: Chiphouse Road on to Station Road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Left turn, someone crossing the side road: Station Road into the test centre's road | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix:** emerging left and right (1, 7), lights at a large roundabout (2), a roundabout (3), a mini-roundabout (4), the pull-up and move-off pair (5, 6) and a left turn with someone crossing (8). Not here: a crossing (none on the loop) and a right turn across oncoming traffic: the loop's right turns are at roundabouts and out of Chiphouse Road.

### Checker

`node tools/centres/check_route.mjs bristol-kingswood-1`: 4.1 km; **61%** on likely roads (Station Road 1695 m, Station Road Link 618 m, Chiphouse Road 323 m, Yew Tree Drive 279 m, Siston Hill Roundabout 181 m, Eastleigh Road 142 m, Jubilee Road 141 m, Larch Road 132 m); 5 of 8 at known junctions
(The test centre's way in and out on Station Road; Siston Hill Roundabout; Station Road and Station Road Link roundabout; Station Road and Bridge Road mini-roundabout). All rules met.

### Drives

`ROUTES=bristol-kingswood-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=bristol-kingswood-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
