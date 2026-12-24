# Buckie decision route

**Evidence weak: 78% of the length is on roads the sources name; 42% is on the roads most used by the 15 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 222) from the Buckie test centre, The Fire Station, East Cathcart Street, Buckie, AB56 1QJ
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/buckie-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces name High Street 14, Bridge Place 10, Commercial Road 10, Great Western Road 10, Main Street 10, Station Road 10, Bank Street 9, Gordon Street 9. An older published route list (intensivelessons.co.uk, undated) names 24 roads, used for their names only. In all 2 roads are *confirmed* (two sources) and 27 *likely* (one).

**Start and finish.** On East Cathcart Street outside the fire station, heading for the High Street lights; the drive ends back on it. Start 57.67586, -2.96141; end 57.67583, -2.96163.

## High Street and Cameron Crescent (scene `buckie-route-1`, 3.3 km)

Left at the lights on to High Street, right into Cameron Crescent, left along Steinbeck Road, right on to High Street, the third exit at the roundabout into Fairway Road, left along Work Way, right round Munro Way, left on to High Street and back along it, and right at the lights into East Cathcart Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, left: East Cathcart Street on to High Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 2 | Right turn across oncoming traffic: High Street into Cameron Crescent | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Pull up on Cameron Crescent | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Steinbeck Road on to High Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Roundabout, right: High Street at the Fairway Road roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Emerging left: Munro Way on to High Street | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, right: High Street on to East Cathcart Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: traffic lights, turning left (1) and right (8), a right turn across oncoming traffic (2), the pull-up and move-off pair (3, 4), emerging right (5), a roundabout (6) and emerging left (7). **Not here:** a pedestrian crossing as a challenge (the ones at the lights run with them; the zebra crossings are on Cluny Square, west of the lights) and a mini-roundabout as a challenge.

**Known junctions** (5 of 8): High Street lights (1); High Street at Cameron Crescent (2); Steinbeck Road at High Street (5); Fairway Road roundabout (6); High Street lights (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.67529, -2.96346; 2 57.67241, -2.96105; 3 57.67043, -2.96479; 4 57.67041, -2.96481; 5 57.67058, -2.95949; 6 57.66786, -2.95686; 7 57.66917, -2.95811; 8 57.67500, -2.96364.

### Checker

`node tools/centres/check_route.mjs buckie-1`: 3.3 km; **78%** on confirmed or likely roads (42% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 323 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: High Street 1419 m, Cameron Crescent 480 m, Steinbeck Road 416 m, East Cathcart Street 298 m, Munro Way 259 m, Work Way 184 m, Fairway Road 169 m, a942-98599803 51 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 42% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: "At the lights, turn left, please."; "At the lights, turn right, please.".
