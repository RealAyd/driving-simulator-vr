# Chester decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 61) from the Chester test centre,
Unit 16, Telford Court, Dunkirk Trading Estate, Chester Gates, Chester CH1 6LT (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/chester-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 18 recorded traces (Chester Gates, the Dunkirk Roundabout and
Dunkirk Way 18, Parkgate Road 16, Capenhurst Lane and Chester Road 9, the Parkgate Roundabout and Townfield Lane 7).
So every road is *likely*, none *confirmed*. Telford Court is not on the map: the route starts and ends on Chester
Gates.

## Chester Gates and Dunkirk Way (scene `chester-route-1`, 3.3 km)

Round Chester Gates to its end, left at the lights on to Dunkirk Way, through the Dunkirk Roundabout, right into Powey
Lane and round it, left back on to Dunkirk Way, first exit at the Dunkirk Roundabout, and right at the lights into
Chester Gates.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Chester Gates | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, left turn: Chester Gates on to Dunkirk Way | Red, then green | Mirrors, signal left, slow; wait at the line; look, go |
| 3 | Right turn into Powey Lane | An oncoming grey car | Mirrors, signal right; wait; check Powey Lane, turn |
| 4 | Pull up on Powey Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging left: Powey Lane on to Dunkirk Way | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Roundabout, first exit: the Dunkirk Roundabout from the south-west | A white car coming round off the A494 | Mirrors, signal left; look right, give way; look right, go |
| 8 | Traffic lights, right turn: Dunkirk Way into Chester Gates | Red, then green | Mirrors, signal right, slow; wait at the line; look, go |

**The mix**: a pedestrian stepping out (1), lights (2, 8), a right turn across oncoming traffic (3), the pull-up and
move-off pair (4, 5), emerging left (6), a roundabout (7). **Not here: a mini-roundabout, emerging right and a
pedestrian crossing**: Dunkirk Way and Powey Lane have none, and Chester Gates is reached only by its lights.

### Checker

`node tools/centres/check_route.mjs chester-1`: 3.3 km; **75%** on likely roads (Dunkirk Way 1866 m, Chester Gates
440 m, the Dunkirk Roundabout 132 m); 3 of 8 at known junctions (2 and 8 at the Chester Gates lights, 7 at the Dunkirk
Roundabout); spacing met. All rules met.

### Drive

`ROUTES=chester-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead). **Listed.**

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
