# Wick decision route

**Evidence weak: 71% of the length is on roads the sources name; 49% is on the roads most used by the 14 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 226) from the Wick test centre, Driving Test Centre Wick, Airport Industrial Estate, Wick, KW1 4QS
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/wick-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 14 recorded traces name Bridge Street 12, George Street 12, North Road 12, Ackergill Street 8, Cliff Road 8, Wick Airport Road 8, Church Street 7, Francis Street 7. An older published route list (intensivelessons.co.uk, undated) names 50 roads, used for their names only. In all 5 roads are *confirmed* (two sources) and 48 *likely* (one).

**Start and finish.** On the airport industrial estate road, heading west to North Road; the drive ends back on it from the Wick Airport Road end. Start 58.45031, -3.09408; end 58.44939, -3.09001.

## George Street and Bridge Street (scene `wick-route-1`, 3.3 km)

Left on to North Road, on along George Street and down the A99, right at the lights into Bridge Street, on at the mini-roundabout along Cliff Road, right at the lights into Thurso Street, right along Bankhead and Station Road, left at the mini-roundabout back along Bridge Street, left at the lights up the A99, right into Church Street, on along Louisburgh Street, left up Coach Road and Ackergill Street, on along Wick Airport Road, and left into the estate.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the airport estate road on to North Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on George Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Traffic lights, right: the A99 on to Bridge Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 5 | Traffic lights, right: Cliff Road on to Thurso Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 6 | Mini-roundabout, left: Station Road at Bridge Street | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Right turn across oncoming traffic: the A99 into Church Street | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Pedestrian stepping out: Coach Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging left (1), the pull-up and move-off pair (2, 3), traffic lights, turning right (4, 5), a mini-roundabout (6), a right turn across oncoming traffic (7) and a pedestrian stepping out (8). **Not here:** a large roundabout (Wick has none), a pedestrian crossing as a challenge (the car goes over seven signal and zebra crossings; each is too near a junction challenge) and emerging right.

**Known junctions** (5 of 8): North Road at the airport estate road (1); Bridge Street lights (4); Cliff Road lights (5); Bridge Street mini-roundabout (6); Church Street (7) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 58.44947, -3.09625; 2 58.44727, -3.09522; 3 58.44725, -3.09524; 4 58.44282, -3.09225; 5 58.43971, -3.09411; 6 58.44134, -3.09453; 7 58.44408, -3.09485; 8 58.44600, -3.09070.

### Checker

`node tools/centres/check_route.mjs wick-1`: 3.3 km; **71%** on confirmed or likely roads (49% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 315 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: a99-73386690 535 m, George Street 432 m, Bridge Street 406 m, Ackergill Street 288 m, unclassified-73352741 246 m, Coach Road 230 m, Cliff Road 209 m, Thurso Street 191 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 49% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: "At the lights, turn right, please.".
