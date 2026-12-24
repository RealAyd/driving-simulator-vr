# Plymouth decision route

One "Decisions only" practice route (the build-all order, row 6) from the Plymouth test centre, Ernesettle Lane, Plymouth, PL5 2EY
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/plymouth-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 26 recorded traces (routepov.com). Roads used most: Ernesettle Lane 26, Crownhill Road and The Parkway 20, Wolseley Road 18, North Prospect Road 17, Outland Road 16, Weston Mill Hill 15, Victoria Road 14.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Ernesettle Lane and Victoria Road (scene `plymouth-route-1`, 5.6 km): ready

Left out of the test centre and along Ernesettle Lane, over the A38 by its two roundabouts, down Victoria Road and Wolseley Road, left along Fletemoor Road, north by Weston Mill Road, Trevithick Road and Roman Way, back over the A38 and along Ernesettle Lane, and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the test centre's road on to Ernesettle Lane | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Roundabout, right: Ernesettle Lane at the Crownhill Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Traffic lights, ahead: Victoria Road at Agaton Road | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Mini-roundabout, left: Wolseley Road at the Fletemoor Road mini-roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 5 | Pull up on Fletemoor Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Zebra crossing: Roman Way | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Right turn across oncoming traffic: Ernesettle Lane into the test centre's road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix:** emerging left (1), a roundabout (2), lights (3), a mini-roundabout (4), the pull-up and move-off pair (5, 6), a zebra crossing (7) and a right turn across traffic (8). Not here: emerging right.

### Checker

`node tools/centres/check_route.mjs plymouth-1`: 5.6 km; **61%** on likely roads (Ernesettle Lane 1983 m, Victoria Road 1208 m, Fletemoor Road 613 m, Trevithick Road 396 m, Roman Way 340 m, Weston Mill Road 238 m, Wolseley Road 201 m, B3413 198 m); 4 of 8 at known junctions
(The test centre's way in and out on Ernesettle Lane; Ernesettle Lane and Crownhill Road roundabout; Wolseley Road and Fletemoor Road mini-roundabout). All rules met.

### Drives

`ROUTES=plymouth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=plymouth-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
