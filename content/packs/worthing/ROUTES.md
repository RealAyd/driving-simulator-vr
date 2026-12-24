# Worthing decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 66) from the Worthing test centre,
DVSA Art Room, Field Place, The Boulevard, Worthing BN13 1NP (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/worthing-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 16 recorded traces (Field Place and Shaftesbury Avenue 16, Goring
Road 15, George V Avenue 14, West Parade 12, Marine Parade and The Boulevard 11, Eirene Road 9). So every road is
*likely*, none *confirmed*.

## Shaftesbury Avenue and Goring Road (scene `worthing-route-1`, 2.5 km)

Out of Field Place at the Strand Parade Roundabout, Shaftesbury Avenue south to the lights, left on to Goring Road,
first exit at the George V Avenue roundabout, left into Trent Road, right on to Shaftesbury Avenue, and the third exit
at the Strand Parade Roundabout back into Field Place.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, first exit: Field Place at the Strand Parade Roundabout | A white car coming round from The Boulevard | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pull up on Shaftesbury Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, left turn: Shaftesbury Avenue on to Goring Road | Red, then green | Mirrors, signal left, slow; wait at the line; look, go |
| 5 | Roundabout, first exit: Goring Road into George V Avenue | A grey car coming round from George V Avenue south | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pedestrian stepping out: Trent Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian crossing (lights): Shaftesbury Avenue | A pedestrian, red then green | Mirror, slow down; wait; look both ways, go |
| 8 | Roundabout, turn right (third exit): Shaftesbury Avenue into Field Place | A blue car coming round from The Boulevard | Mirrors, signal right; look right, give way; look right, go |

**The mix**: roundabouts (1, 5, 8), the pull-up and move-off pair (2, 3), lights (4), a pedestrian stepping out (6), a
pedestrian crossing (7). **Not here: a mini-roundabout, emerging left or right as a challenge, and a right turn across
oncoming traffic**: there is no mini-roundabout within 1.2 km, and the loop is too short to give the right turn out of
Trent Road its own 300 m (the car makes that turn unasked).

### Checker

`node tools/centres/check_route.mjs worthing-1`: 2.5 km; **84%** on likely roads (Shaftesbury Avenue 1274 m, Goring Road
416 m, Field Place 205 m, George V Avenue 155 m); 4 of 8 at known junctions (1 and 8 at the Strand Parade Roundabout,
4 at the Goring Road lights, 5 at the George V Avenue roundabout); spacing met; the review checks (next road, gaps,
road users reaching the car's way) met. All rules met.

### Drive

`ROUTES=worthing-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead).
**Listed.**

The car's line is moved sideways at Field Place's way out and at the George V Avenue roundabout to clear bollards and
a parked car the planned lane ran into (`HOW_WE_BUILT_IT.md`, section 3). Worth a look by eye at those two places.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
