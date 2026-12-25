# Isles of Scilly decision route

**Evidence weak: 77% of the length is on roads the sources name; the only source is an older published list, with no recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 254) from the Isles of Scilly test centre, Town Hall, St Marys, Isles of Scilly, TR21 0LW
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/isles-of-scilly-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** An older published route list (intensivelessons.co.uk, undated) names 12 roads, used for their names only. In all 0 roads are *confirmed* (two sources) and 12 *likely* (one).

**Start and finish.** On Church Street in Hugh Town, 100 m from the test centre at the Town Hall, heading out of the town; the drive ends at the end of Well Cross. Start 49.91453, -6.31425; end 49.91522, -6.31299.

## Telegraph Road and Old Town Lane (scene `isles-of-scilly-route-1`, 3.2 km)

Along Church Street, left up Church Road, right along Carn Thomas and Telegraph Road, on up Pump Road, right along Parting Carn Lane, right down Old Town Lane, on along Old Town Road and Church Road back to Hugh Town, and right into Well Cross.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Church Road on to Carn Thomas | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Telegraph Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Right turn across oncoming traffic: Pump Road into Parting Carn Lane | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Right turn across oncoming traffic: Parting Carn Lane into Old Town Lane | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Old Town Lane | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Church Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Church Street into Well Cross | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1, 4), the pull-up and move-off pair (2, 3), two right turns across oncoming traffic (5, 8) and pedestrians stepping out (6, 7). **Not here:** traffic lights, a roundabout, a mini-roundabout and a marked pedestrian crossing (the island has none of them) and emerging left.

**Known junctions** (4 of 8): Church Road at Carn Thomas (1); Pump Road at Parting Carn Lane (4); Parting Carn Lane at Old Town Lane (5); Church Street at Well Cross (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 49.91598, -6.31111; 2 49.91707, -6.30709; 3 49.91708, -6.30705; 4 49.91844, -6.30049; 5 49.91796, -6.29717; 6 49.91371, -6.29930; 7 49.91308, -6.30810; 8 49.91477, -6.31246.

### Checker

`node tools/centres/check_route.mjs isles-of-scilly-1`: 3.2 km; **77%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Old Town Lane 705 m, Old Town Road 552 m, Church Road 495 m, Telegraph Road 412 m, Church Street 329 m, Pump Road 314 m, Parting Carn Lane 264 m, Carn Thomas 91 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 0% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.

### After the review, 25 December 2026

Parting Carn Lane is the road that gives way at Pump Road (Telegraph Road carries straight on), so challenge 4 is a right turn across a car coming towards.
