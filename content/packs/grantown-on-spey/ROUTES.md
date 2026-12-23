# Grantown-On-Spey decision route

**Evidence weak: 85% of the length is on roads the sources name; 49% is on the roads most used by the 9 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 231) from the Grantown-On-Spey test centre, Grantown-on-Spey Fire Station, Woodside Avenue, Grantown on Spey, Grantown-on-Spey, PH26 3JR
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/grantown-on-spey-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 9 recorded traces name Woodside Avenue 9, Inverallan Roundabout 7, Speybridge Roundabout 7, Woodlands Terrace 6, High Street 5, Woodlands Crescent 5, Castle Road East 4, Inverallan Road 4. An older published route list (intensivelessons.co.uk, undated) names 10 roads, used for their names only. In all 2 roads are *confirmed* (two sources) and 14 *likely* (one).

**Start and finish.** On Woodside Avenue outside the fire station, heading north-east; the drive ends back on it. Start 57.32723, -3.60941; end 57.32569, -3.61141.

## High Street and Grant Road (scene `grantown-on-spey-route-1`, 2.7 km)

North-east along Woodside Avenue, left into Forest Road, left at the lights along High Street, on at the next lights and down Woodlands Crescent, right from Woodlands Terrace into Grant Road, right along Seafield Avenue, right at the lights on to High Street, left at the next lights into Spey Avenue, and right along Woodside Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Woodside Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Traffic lights, left: Forest Road on to High Street | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 3 | Right turn across oncoming traffic: Woodlands Terrace into Grant Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Pull up on Grant Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Grant Road on to Seafield Avenue | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Traffic lights, left: High Street on to Spey Avenue | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 8 | Pedestrian stepping out: Woodside Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: pedestrians stepping out (1, 8), traffic lights, turning left (2, 7), a right turn across oncoming traffic (3), the pull-up and move-off pair (4, 5) and emerging right (6). **Not here:** a roundabout (the Speybridge and Inverallan roundabouts are on the A95, 60 mph roads south of the town: going round by them keeps under half of the drive on named roads), a mini-roundabout (none), a pedestrian crossing as a challenge (they run with the lights) and emerging left.

**Known junctions** (3 of 8): High Street lights at Forest Road (2); Woodlands Terrace at Grant Road (3); High Street lights at Spey Avenue (7) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.32836, -3.60805; 2 57.33065, -3.60764; 3 57.32637, -3.61401; 4 57.32833, -3.61436; 5 57.32835, -3.61433; 6 57.33155, -3.61044; 7 57.32938, -3.60994; 8 57.32733, -3.60923.

### Checker

`node tools/centres/check_route.mjs grantown-on-spey-1`: 2.7 km; **85%** on confirmed or likely roads (49% on the roads most used by the traces); 3 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Woodside Avenue 729 m, Grant Road 671 m, High Street 416 m, b9102-168954648 216 m, Spey Avenue 166 m, Forest Road 157 m, Seafield Avenue 151 m, Woodlands Crescent 140 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 49% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: "At the lights, turn left, please.".
