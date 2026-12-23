# Watford decision route

One "Decisions only" practice route (the build-all order, row 5) from the Watford test centre, CP House, Otterspool Way, Watford, WD25 8HU
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/watford-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 17 recorded traces (routepov.com). Roads used most: Otterspool Way 17, Hartspring Lane and Hartspring Roundabout 13, Aldenham Road 12, North Western Avenue and Stephenson Way 10, Beechen Grove 9, Berrygrove Interchange 8.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Hartspring Lane and Aldenham Road (scene `watford-route-1`, 4.5 km): ready

Down Otterspool Way's side road and right on to Park Avenue, round to Bushey Mill Lane, right at the lights and down Aldenham Road, round the Bushey Hall Road roundabout and back up Aldenham Road and Hartspring Lane, and by Hartspring Roundabout and the A41 back to Otterspool Way's side road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Otterspool Way on to Park Avenue | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left: Park Avenue at the Park Avenue roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Traffic lights, right: Bushey Mill Lane on to Aldenham Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Pull up on Aldenham Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Aldenham Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Traffic lights, ahead: Aldenham Road at Hartspring Lane | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 8 | Roundabout, left: Hartspring Lane at Hartspring Roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |

**The mix:** emerging right (1), roundabouts (2, 8), a right turn at lights (3), the pull-up and move-off pair (4, 5), a pedestrian stepping out (6) and lights ahead (7). Not here: a mini-roundabout (none on the loop), a crossing on its own (the only signal crossings are part of the lights) and emerging left.

### Checker

`node tools/centres/check_route.mjs watford-1`: 4.5 km; **72%** on likely roads (Aldenham Road 2229 m, Bushey Mill Lane 568 m, Park Avenue 526 m, Otterspool Way 522 m, Hartspring Lane 512 m, tertiary-4780184 27 m, secondary-185461608 21 m, b462-1017470506 18 m); 4 of 8 at known junctions
(Otterspool Way at Park Avenue; Hartspring Lane and Aldenham Road lights). All rules met.

### Drives

`ROUTES=watford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=watford-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
