# Maidstone decision route

**65% on traced roads, from 16 traces.** One "Decisions only" practice route (the build-all order, 22 December 2026, row 99) from the Maidstone test centre, Unit 1 North Court, South Park Business Village, Armstrong Road, Maidstone ME15 6JZ (gov.uk's Find a driving test centre, read 22 December 2026: not moved). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/maidstone-evidence.json`. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 16 recorded traces, **a thin record** (Armstrong Road 16 of 16, Loose Road 15). Every road is *likely*, none *confirmed*. The other six traced roads are the town-centre one-way system 1 km north, and not used.

**Eight, not seven.** The earlier scouting found room for seven, starting on Enterprise Road level with the centre. Starting 55 m further back, at the business park's entrance on Enterprise Road, the lights on to Loose Road are far enough on to be a challenge of their own and eight fit 300 m apart, so this route does not use the seven-challenge allowance.

## Loose Road and Armstrong Road (scene `maidstone-route-1`, 2.3 km)

Up Enterprise Road, right on to Armstrong Road, left at the lights on to Loose Road, round the one-way system by Sheals Crescent, Postley Road and Old Tovil Road, back down Loose Road, right at the lights into Armstrong Road, and left into Enterprise Road. Departure 51.25991, 0.52557; return 51.26036, 0.52562.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Enterprise Road on to Armstrong Road (51.26100, 0.52563) | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Traffic lights, left: Armstrong Road on to Loose Road (51.26162, 0.52917) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Pull up on Loose Road (51.26390, 0.52823) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.26393, 0.52822) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Postley Road (51.26532, 0.52384) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: Old Tovil Road (51.26648, 0.52672) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Traffic lights, right: Loose Road on to Armstrong Road (51.26179, 0.52934) | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 8 | Zebra crossing: Armstrong Road (51.26125, 0.52740) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: emerging right (1), lights left and lights right (2, 7), the pull-up and move-off pair (3, 4), someone stepping out (5, 6), a zebra (8). **Not here: a roundabout, a mini-roundabout, emerging left and an unsignalled right turn**: the loop meets none.

The same crossroads is used twice, from two arms: left out of Armstrong Road, then right out of Loose Road. **To check on the ground:** Old Tovil Road's end at the A229. The map has a signal on the A229 9 m before it and none on Old Tovil Road, so it is not certain who has priority there; the route drives it with no challenge.

### Checker

`node tools/centres/check_route.mjs maidstone-1`: 2.3 km; **65%** on likely roads; at known junctions: 2 (2 and 7, both at the Armstrong Road and Loose Road lights); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=maidstone-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (run in four parts side by side with `-t`, each check once). **Listed.** No new examiner sentences.

Route map: `content/sources/pass2/maidstone/maidstone-route-1.png`.

**Changed after review (22 December 2026):** the car keeps to the left of Loose Road's two lanes, and the pull-up moved 30 m back, at the kerb and 17 m short of Beech Hurst Close (it was in the outer lane, 3 m from it). Checked with `tools/centres/pull_up_places.mjs`; the six drive checks were run again after it.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
