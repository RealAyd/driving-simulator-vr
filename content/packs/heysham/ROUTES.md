# Heysham decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 148) from the Heysham test centre,
Office 106 Lancaster Training Services, 5 Penrod Way, Heysham LA3 2UZ (gov.uk's Find a driving test centre, read 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/heysham-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads for the current site: routepov.com's 38 recorded traces (Heysham Road 35, Smithy
Lane 34, Penrod Way 32, Port Way 32, Rothesay Road 32, Trumacar Lane 32, Middleton Road 31, Oxcliffe Road 30; the page
lists only these eight). Every road is *likely*, none *confirmed*. Older route lists for this centre leave from an old
site and are not used (named in the evidence file). fskdriving.co.uk could not be read from this machine (22 December
2026); YouTube was not searched.

## Rothesay Road and Middleton Way (scene `heysham-route-1`, 3.2 km)

Along Penrod Way, left on to Port Way, left at the lights along Rothesay Road and Trumacar Lane, left at the
roundabout up Middleton Road, on by Middleton Way, left back down Middleton Road, right along Smithy Lane and left
into Penrod Way. Departure 54.03682, -2.90198; return 54.03703, -2.90306 (Penrod Way, by the centre's way in).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: Port Way on to Rothesay Road (54.03529, -2.90512) | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Pedestrian stepping out: Rothesay Road (54.03558, -2.90065) | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pedestrian stepping out: Middleton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian crossing (lights): Middleton Way (54.03942, -2.89494) | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 5 | Right turn across oncoming traffic: Middleton Road into Smithy Lane (54.04083, -2.89635) | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pull up on Smithy Lane (54.04045, -2.90282) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off (54.04043, -2.90286) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Emerging left: Smithy Lane on to Penrod Way (54.03728, -2.90418) | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: lights (1), pedestrians stepping out (2, 3), a signal crossing (4), a right turn across
traffic (5), the pull-up and move-off pair (6, 7), emerging left (8). **Not here: a roundabout, a mini-roundabout and
emerging right.** The nearest mini-roundabouts are on Kingsway and Mossgate Park, off the traced roads.

### Checker

`node tools/centres/check_route.mjs heysham-1`: 3.2 km; **84%** on likely roads; 3 of 8 at known junctions; spacing
met; the review checks pass. All rules met.

### Drive

`ROUTES=heysham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.** The paused pictures have not been looked at on a screen.

Route map: `content/sources/pass2/heysham/heysham-route-1.png`.

### After the review, 25 December 2026

Challenge 3 was a left turn at the Trumacar Lane roundabout. The map gives that turn a slip road of its own, does not say who gives way at its end, and the planner cannot be sent along it. The car still turns left there; the question is now someone stepping out further up Middleton Road.
