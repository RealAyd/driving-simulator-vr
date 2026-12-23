# Redditch decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 133) from the Redditch test centre, Elm
Road, Redditch B97 6HJ (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/redditch-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces. Its page lists only the eight roads used most
(Elm Road 30, Alvechurch Highway 23, Hewell Road 20, Clive Road 19, Birchfield Road 18, Bromsgrove Road 18, Warwick
Highway 17, Birmingham Road 16). Every road is *likely*, none *confirmed*.

## Hewell Road and Clive Road (scene `redditch-route-1`, 2.9 km)

North up Elm Road, left at the roundabout up Hewell Road, right at the Windsor Road roundabout, along Windsor Road,
right down Birmingham Road, right into Clive Road, left at the mini-roundabout down Hewell Road, right along Unicorn
Hill, over the lights on to Bromsgrove Road, right up Edward Street and right into Elm Road, back to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, ahead (second exit, after Bowood Court): Elm Road on to Hewell Road | A grey car coming round from Hewell Road | Interior mirror, no signal; look right, give way; look right again, go |
| 2 | Roundabout, turn right (third exit, after Wildmoor Close and Hewell Road): Hewell Road on to Windsor Road | A blue car coming round from Windsor Road | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Windsor Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 4 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 5 | Emerging right: Windsor Road on to Birmingham Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Right turn across oncoming traffic: Birmingham Road into Clive Road | A grey car coming the other way | Mirrors, signal right; wait; look into the road, turn |
| 7 | Mini-roundabout, left turn: Clive Road on to Hewell Road | A black car from the right | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Pedestrian crossing: Unicorn Hill, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |

**The mix**: roundabouts (1, the second exit; 2, a right turn), the pull-up and move-off pair (3, 4), emerging right
(5), a right turn across traffic (6), a mini-roundabout (7), a signal crossing (8). **Not here: emerging left**: the
loop's two give ways at the end of a road are right turns (Windsor Road into Birmingham Road; Hewell Road into Unicorn
Hill, too close to the mini-roundabout for the 300 m spacing).

**Known junctions** (4 of 8): the Elm Road and Hewell Road roundabout (1), Birmingham Road and Clive Road (6), the
Hewell Road and Clive Road mini-roundabout (7), and the Unicorn Hill crossing just before the Bromsgrove Road lights
(8): where two traced roads meet (*our reading*).

**The end.** The route ends on Elm Road at the centre's way in.

### Checker

`node tools/centres/check_route.mjs redditch-1`: 2.9 km; **61%** on likely roads (Hewell Road 658 m, Clive Road 446 m,
Birmingham Road 402 m, Elm Road 202 m, Bromsgrove Road 48 m); 4 of 8 at known junctions; spacing met (closest 326 m,
the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=redditch-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** Both roundabouts are small (9 m and 11 m to the outer edge) and the car goes round them clear of their
islands.

Fixed on the way (in the route): the car met coming up Birmingham Road goes out round cars parked at its kerb.

Checked again on 23 December 2026 on the current engine: the four drives, the drive alone, the checker and the pull-up check all pass.
