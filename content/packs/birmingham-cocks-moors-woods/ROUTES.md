# Birmingham (Cocks Moors Woods Leisure Centre) decision route

**57% of the route is on traced roads, under 60%.** Highters Heath Lane and Maypole Lane, about 1.5 km, bring the loop back and are not named by the source.

One "Decisions only" practice route (the build-all order, row 261) from the Birmingham (Cocks Moors Woods Leisure Centre) test centre, Cocks Moors Woods Leisure Centre, Alcester Road South, Birmingham, B14 6ER
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/birmingham-cocks-moors-woods-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 15 recorded traces (routepov.com). Roads used most: Alcester Road South 15, Millpool Hill 12, School Road 8, High Street and Warstock Road 7, Alcester Road and Broad Lane 6.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Warstock Road and the Maypole (scene `birmingham-cocks-moors-woods-route-1`, 4.7 km): ready

Out of the leisure centre along Alcester Road South, round by Warstock Road, Maypole Lane and Highters Heath Lane, and back along Alcester Road South.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the test centre's road on to Alcester Road South | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Roundabout, right: Warstock Road at the School Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 3 | Pull up on Highters Heath Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, right: Highters Heath Lane at the Maypole Lane roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Roundabout, right: Maypole Lane at the Maypole roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Pedestrian crossing (lights): Alcester Road South | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Pedestrian stepping out: Alcester Road South | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix:** emerging left (1), roundabouts (2, 5, 6), the pull-up and move-off pair (3, 4), a signal crossing (7) and a pedestrian stepping out (8). Not here: a mini-roundabout, emerging right and a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs birmingham-cocks-moors-woods-1`: 4.7 km; **57%** on likely roads (Alcester Road South 1614 m, Highters Heath Lane 1071 m, Warstock Road 870 m, Maypole Lane 471 m, Alchester Road South 237 m, Millpool Hill Alcester Road South 176 m, The Maypole 103 m, tertiary-627882804 29 m); 3 of 8 at known junctions
(The test centre's way out on Alcester Road South; Warstock Road and School Road roundabout; The Maypole roundabout). All rules met.

### Drives

`ROUTES=birmingham-cocks-moors-woods-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=birmingham-cocks-moors-woods-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
