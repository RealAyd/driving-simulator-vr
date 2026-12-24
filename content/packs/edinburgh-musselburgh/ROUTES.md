# Edinburgh (Musselburgh) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 64) from the Edinburgh (Musselburgh)
test centre, Newhailes Industrial Estate, Newhailes Road, Olivebank, Musselburgh EH21 6SJ (gov.uk's centre finder,
read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/edinburgh-musselburgh-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Newhailes Road 15, Newcraighall Road and
Whitehill Street 9, Duddingston Park South, Edinburgh Road and Millerhill Road 8, The Wisp 7, Bridge Street 6). So
every road is *likely*, none *confirmed*.

## Newhailes Road and Newcraighall (scene `edinburgh-musselburgh-route-1`, 3.6 km)

Left out of the test centre on to Newhailes Road, second exit at the Olive Bank Road roundabout, the A6095 west through
the Clayknowes Crescent lights and the Newcraighall Road roundabout to Whitehill Street in Newcraighall; right into
Bauld Drive, right into Benhar Road, left back on to Whitehill Street; and back the same way, turning right into the
test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left on to Newhailes Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Traffic lights, ahead: Newhailes Road at Clayknowes Crescent | Red, then green | Interior mirror, slow; wait at the line; look, go |
| 3 | Pull up on Newhailes Road, beyond the Newcraighall Road roundabout | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Whitehill Street into Bauld Drive | An oncoming grey car | Mirrors, signal right; wait; check in, turn |
| 6 | Emerging left: Benhar Road on to Whitehill Street | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Newhailes Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, first exit: Newhailes Road at the Olive Bank Road roundabout | A silver car coming round from Olive Bank Road | Mirrors, signal left; look right, give way; look right, go |

**The mix**: emerging left (1, 6), lights (2), the pull-up and move-off pair (3, 4), a right turn across oncoming
traffic (5), a pedestrian stepping out (7), a roundabout (8). **Not here: a mini-roundabout, emerging right and a
pedestrian crossing as challenges**: the route has no mini-roundabout, and its turns out of side roads are both to the
left.

### Checker

`node tools/centres/check_route.mjs edinburgh-musselburgh-1`: 3.6 km; **80%** on likely roads (Newhailes Road 2474 m,
Whitehill Street 339 m, Newcraighall Road 51 m; some 200 m of the A6095 by Clayknowes Place and Clayknowes Drive is
counted to those streets, whose lines in the scene lie nearer the car's way than Newhailes Road's own, so the true
share is higher); 3 of 8 at known junctions (1 at the test centre's road, 2 at the Clayknowes Crescent lights, 8 at the
Olive Bank Road roundabout); spacing met; the review checks met. All rules met.

### Drive

`ROUTES=edinburgh-musselburgh-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**
(the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip
ahead). **Listed.**

In traffic pattern 4 the car waits 45 seconds to get on to the Newcraighall Road roundabout on the way back (a stream
of background cars; inside the test's limit).

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
Changed for it: the pinch by the mini-roundabout and the Clayknowes lights kept clear of traffic until the car is past on the way back.
