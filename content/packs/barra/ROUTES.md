# Barra decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 252) from the Barra test centre, The Pier, Castlebay, Isle of Barra, HS9 5XD
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/barra-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 5 recorded traces name Rathad Naomh Bhrianan 5, The Square 5, Baile na Creige 4, Rathad na Horgh 4, An Gleann 3, Cuithir 2, Leanish 2, Leideag 2. In all 0 roads are *confirmed* (two sources) and 5 *likely* (one).

**Start and finish.** On The Square, the main road through Castlebay, 200 m west of the test centre, heading out of the village; the drive ends back at the same place. Start 56.95565, -7.48985; end 56.95568, -7.48999.

## Castlebay and Rathad na Horgh (scene `barra-route-1`, 2.6 km)

Along The Square, on into Rathad na Horgh, on round Rathad Naomh Bhrianan, right on to the A888 and back along The Square, right round Main Street, and left on to The Square again.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on The Square | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Pedestrian stepping out: Rathad na Horgh | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Rathad Naomh Bhrianan | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Rathad Naomh Bhrianan on to the A888 | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: The Square | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Right turn across oncoming traffic: The Square into Main Street | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Emerging left: Main Street on to The Square | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: the pull-up and move-off pair (1, 2), pedestrians stepping out (3, 4, 6), emerging right (5) and left (8), and a right turn across oncoming traffic (7). **Not here:** traffic lights, a roundabout, a mini-roundabout and a marked pedestrian crossing (the island has none of them), which is why there are three pedestrians.

**Known junctions** (3 of 8): Rathad Naomh Bhrianan at the A888 (5); The Square at Main Street (7); Main Street at The Square (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.95591, -7.49173; 2 56.95591, -7.49178; 3 56.95420, -7.49590; 4 56.95382, -7.49928; 5 56.95648, -7.50147; 6 56.95575, -7.49528; 7 56.95510, -7.48624; 8 56.95528, -7.48893.

### Checker

`node tools/centres/check_route.mjs barra-1`: 2.6 km; **80%** on confirmed or likely roads; 3 of 8 at known junctions; closest two challenges 308 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: The Square 1127 m, Rathad Naomh Bhrianan 484 m, Rathad na Horgh 455 m, Main Street 391 m, A888 133 m, Cismaol Cottages 3 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
