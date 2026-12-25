# Callander decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 237) from the Callander test centre, Callander Youth Hostel, 6 Bridgend, Callander, FK17 8AG
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/callander-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 8 recorded traces name Lubnaig Drive 8, Main Street 6, Bridge of Teith 4, Bridge Street 4, Stirling Road 4, Balkerach Street 2, Cuthil Brae 2, Ballinton Road 1. In all 0 roads are *confirmed* (two sources) and 4 *likely* (one).

**Start and finish.** On the A81 just south of the hostel on Bridge Street, heading north into the town; the drive ends back outside it. Start 56.24162, -4.21785; end 56.24200, -4.21759.

## Main Street and Stirling Road (scene `callander-route-1`, 2.9 km)

Up Bridge Street, right at the lights along Main Street and Stirling Road, left into Glen Gardens, left along Livingstone Avenue and Murdiston Avenue, left down Bracklinn Road, right along Main Street, and left at the lights into Bridge Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: Bridge Street on to Main Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Pull up on Main Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Stirling Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Left turn: Glen Gardens into Livingstone Avenue | A pedestrian crossing the side road | Mirrors, signal left; wait; look left, left mirror, go |
| 6 | Pedestrian stepping out: Murdiston Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Bracklinn Road on to Main Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Traffic lights, left: Main Street on to Bridge Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix**: traffic lights, turning right (1) and left (8), the pull-up and move-off pair (2, 3), pedestrians stepping out (4, 6), a left turn with someone crossing the side road (5) and emerging right (7). **Not here:** a pedestrian crossing as a challenge (the zebra crossing by the hostel is driven over twice, 200 m from the lights each time), a mini-roundabout (two are on the A81 south of the hostel: going round by Lubnaig Drive adds 2 km and brings the traced share under half), a large roundabout (none) and a right turn across oncoming traffic (none on this loop).

**Known junctions** (4 of 8): Bridge Street lights (1); Glen Gardens at Livingstone Avenue (5); Bracklinn Road at Main Street (7); Bridge Street lights (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.24402, -4.21638; 2 56.24292, -4.21151; 3 56.24291, -4.21147; 4 56.24111, -4.20366; 5 56.24124, -4.19975; 6 56.24166, -4.20354; 7 56.24222, -4.20819; 8 56.24406, -4.21599.

### Checker

`node tools/centres/check_route.mjs callander-1`: 2.9 km; **66%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Main Street 1175 m, Murdiston Avenue 427 m, Stirling Road 401 m, Bridge Street 355 m, a81-25512203 205 m, Glen Gardens 138 m, Livingstone Avenue 119 m, Bracklinn Road 61 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: "At the lights, turn right, please."; "At the lights, turn left, please.".
