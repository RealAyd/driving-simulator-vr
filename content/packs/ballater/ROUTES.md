# Ballater decision route

**Evidence weak: 97% of the length is on roads the sources name; 51% is on the roads most used by the 15 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 233) from the Ballater test centre, The Lecture Room, Ballater Fire Station, Anderson Road, Ballater, AB35 5QW
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/ballater-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces name Pass of Ballater 13, Braemar Road 12, Bridge Street 11, Braichlie Road 10, Craigview Road 10, South Deeside Road 10, Hawthorn Place 9, Salisbury Road 8. An older published route list (intensivelessons.co.uk, undated) names 21 roads, used for their names only. In all 6 roads are *confirmed* (two sources) and 17 *likely* (one).

**Start and finish.** On Braichlie Road by the fire station, heading north-west; the drive ends back on it from the other end. Start 57.04577, -3.03968; end 57.04737, -3.04223.

## Hawthorn Place and Bridge Street (scene `ballater-route-1`, 3.0 km)

Along Braichlie Road, right into Victoria Road, on along Hawthorn Place, right through Sir Patrick Geddes Way and Craigview Road, right down Tullich Road, left round Bridge Square, right along Bridge Street and Braemar Road, left into Invercauld Road, left along Queen's Road, right on to Viewfield Road, left into Viewfield Place, and on along Braichlie Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Braichlie Road into Victoria Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Pull up on Hawthorn Place | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Craigview Road on to Tullich Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Emerging right: Bridge Square on to Bridge Street | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: Bridge Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Invercauld Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging right: Queen's Road on to Viewfield Road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: a right turn across oncoming traffic (1), the pull-up and move-off pair (2, 3), emerging right (4, 5, 8) and pedestrians stepping out (6, 7). **Not here:** traffic lights, a pedestrian crossing, a mini-roundabout and a roundabout (the village has none on the map) and emerging left.

**Known junctions** (3 of 8): Braichlie Road at Victoria Road (1); Craigview Road at Tullich Road (4); Bridge Square at Bridge Street (5) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.04695, -3.04159; 2 57.04994, -3.03630; 3 57.04996, -3.03626; 4 57.05091, -3.03292; 5 57.04762, -3.03756; 6 57.04941, -3.04039; 7 57.04988, -3.04624; 8 57.04918, -3.04215.

### Checker

`node tools/centres/check_route.mjs ballater-1`: 3.0 km; **97%** on confirmed or likely roads (51% on the roads most used by the traces); 3 of 8 at known junctions; closest two challenges 316 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Hawthorn Place 481 m, Tullich Road 419 m, Bridge Street 395 m, Braichlie Road 277 m, Queen's Road 277 m, Victoria Road 213 m, Craigview Road 198 m, Braemar Road 176 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
