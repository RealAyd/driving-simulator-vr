# Sale decision route

One "Decisions only" practice route (the build-all order, row 36) from the Sale test centre, 36 - 38 Poplar Grove, Sale, M33 7ER
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/sale-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 39 recorded traces (routepov.com). Roads used most: Marsland Road 38, Poplar Grove 34, Northenden Road 29, Washway Road 25, Hope Road 24, Manchester Road 23, Wythenshawe Road 22, Altrincham Road 19.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Poplar Grove and Marsland Road (scene `sale-route-1`, 2.8 km): ready

West along Poplar Grove, left on to Hope Road, left at the lights along Marsland Road, left up Derbyshire Road, left on to Northenden Road, left at the lights down Wardle Road, and right into Poplar Grove.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Poplar Grove on to Hope Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, left: Hope Road on to Marsland Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Zebra crossing: Marsland Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 4 | Pedestrian stepping out: Derbyshire Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pull up on Derbyshire Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Traffic lights, left: Northenden Road on to Wardle Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Right turn across oncoming traffic: Wardle Road into Poplar Grove | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix:** emerging left (1), left turns at lights (2, 7), a zebra crossing (3), a pedestrian stepping out (4), the pull-up and move-off pair (5, 6) and a right turn across traffic (8). Not here: a roundabout and a mini-roundabout (none on the loop) and emerging right.

**Closer than 300 m**: "turn left" for the lights at Wardle Road is said 226 m after moving off on Derbyshire Road, so that it is heard 85 m before the question.

### Checker

`node tools/centres/check_route.mjs sale-1`: 2.8 km; **60%** on likely roads (Marsland Road 962 m, Wardle Road 548 m, Derbyshire Road 529 m, Hope Road 283 m, Poplar Grove 261 m, Northenden Road 203 m, West Grove 7 m, Matlock Close 6 m); 2 of 8 at known junctions
(Poplar Grove at Hope Road; Hope Road at Marsland Road). All rules met but that spacing.

### Drives

`ROUTES=sale-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=sale-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
