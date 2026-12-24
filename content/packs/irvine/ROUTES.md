# Irvine decision route

**89% on traced roads, from 12 traces.** One "Decisions only" practice route (the build-all order, 22 December 2026, row 119) from the Irvine test centre, Century Court, 11 Riverside Way, Riverside Business Park, Irvine KA11 5DJ (gov.uk's Find a driving test centre, read 22 December 2026: not moved). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/irvine-evidence.json`. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 12 recorded traces, **a thin record** (Long Drive and Riverside Way 12 of 12, Greenwood Interchange 11, Annick Road 9). Every road is *likely*, none *confirmed*. High Street, Townhead and East Road are in the town centre, 1.5 km west, and not used.

**Eight, not seven.** The earlier scouting found room for seven, starting 17 m from Riverside Way. Starting where the centre's car park is, on the west arm of Century Court, the way out is itself a challenge and eight fit 300 m apart, so this route does not use the seven-challenge allowance.

## Riverside Way and Long Drive (scene `irvine-route-1`, 2.5 km)

Out of Century Court, right on to Riverside Way, left at the Long Drive roundabout, north along Long Drive through both Greenwood Interchange roundabouts, the first exit at the Newmoor Interchange on to Annick Road, left into Riverside Way and all along it, and right into Century Court. Departure 55.60215, -4.63807; return 55.60210, -4.63817.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Century Court on to Riverside Way (55.60231, -4.63721) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, ahead: Long Drive at the southern Greenwood Interchange roundabout (55.60486, -4.63636) | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 3 | Roundabout, left: Long Drive at the Newmoor Interchange (55.60858, -4.64011) | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Left turn, someone crossing the side road: Annick Road into Riverside Way (55.60930, -4.64364) | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |
| 5 | Pull up on Riverside Way (55.60621, -4.64531) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off (55.60618, -4.64533) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Riverside Way (55.60324, -4.64334) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Riverside Way into Century Court (55.60242, -4.63725) | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1), two roundabouts (2, 3), a left turn with someone crossing (4), the pull-up and move-off pair (5, 6), someone stepping out (7), a right turn across traffic (8). **Not here: traffic lights, a crossing, a mini-roundabout and emerging left**: the loop meets none (the nearest lights are over 600 m off it).

Exits are counted on the real roads: at the southern Greenwood roundabout from Long Drive (from the south), the A71 westbound slip is the first and Long Drive the second (the arm from the east only comes in); at the Newmoor Interchange, Annick Road is the first. The northern Greenwood roundabout and the Riverside Way and Long Drive roundabout are driven with no challenge: at the northern one nobody but a car turning back on itself passes the learner's way in, and the other is 130 m after the first challenge.

### Checker

`node tools/centres/check_route.mjs irvine-1`: 2.5 km; **89%** on likely roads; at known junctions: 2 (2 at the Greenwood Interchange, 4 at Riverside Way and Annick Road); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=irvine-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (run in four parts side by side with `-t`, each check once). **Listed.** No new examiner sentences.

Route map: `content/sources/pass2/irvine/irvine-route-1.png`.

**Changed after review (22 December 2026):** the wait to turn right into Century Court moved 22 m on, to about 9 m from the junction (it was 30 m short). Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: the pull-up on Riverside Way is at the kerb (a parked car had pushed the car's line out), and the A71 slip is kept
clear of background traffic as the car crosses it.
