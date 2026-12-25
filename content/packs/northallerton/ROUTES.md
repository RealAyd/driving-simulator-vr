# Northallerton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 174) from the Northallerton test centre, Elder House, East Road, Northallerton DL6 1NU (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/northallerton-evidence.json`. A practice route, not a confirmed test route. How it was chosen and
built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 19 recorded traces. Its page lists only the eight roads used most (East Road 19, Brompton Road 13, Bullamoor Road 12, Crosby Road 12, Stokesley Road 12, North Moor Road 11, Darlington Road 10, High Street 10), so a road outside those eight counts as untraced here even if tests use it. Every road is *likely*, none *confirmed*.

## East Road, Brompton Road and High Street (scene `northallerton-route-1`, 3.0 km)

Up East Road, right at the mini-roundabout along Bullamoor Road, ahead at the Valley Road mini-roundabout, by Forest Road and Oak Grove to Turker Lane, left down Brompton Road and High Street, and left at the roundabout up East Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, right: East Road into Bullamoor Road | A black car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Mini-roundabout, ahead: Bullamoor Road at Valley Road | A blue car from the right | Mirrors; look right, give way; look right, go |
| 3 | Emerging left: Oak Grove on to Turker Lane | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Pull up on Brompton Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 5 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 6 | Pedestrian crossing: High Street, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 7 | Roundabout, first exit: High Street into East Road | A grey car from South Parade, on the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Pedestrian crossing: East Road, the signal crossing before The Link | A pedestrian crossing, lights red | Interior mirror, stop; go on green |

**Not here**: emerging right and a right turn across traffic. The loop goes clockwise out and back round left turns, and its one right turn is at a mini-roundabout.

**Known junctions** (2 of 8): the East Road and Bullamoor Road mini-roundabout (1) and the High Street and East Road roundabout (7).

**The end.** The route ends on East Road just past the lights at The Link, 100 m south of the centre.

### Checker

`node tools/centres/check_route.mjs northallerton-1`: 3.0 km; **65%** on likely roads; 2 of 8 at known junctions; 7 and 8 are 276 m apart (below).

### Drive

`ROUTES=northallerton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the way held 1.2 m further left going on to the Friarage Street roundabout (it ran at the splitter bollard, and three traffic drives failed there), and 0.25 m on the bend from Forest Road into Oak Grove.

### After the review, 25 December 2026

Challenge 8 asked about the lights at The Link, whose stop line lies past the crossing before them, and the map does not settle where a car waits. It is now that crossing: right wherever the line is. Its words come 276 m after those of challenge 7, not 300: the crossing is the last place before the route ends.
