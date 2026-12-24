# Inveraray decision route

**Evidence weak: 54% of the length is on roads the sources name; the only source is an older published list, with no recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 245) from the Inveraray test centre, The Pier, Front Street, Inverary, PA32 8UY
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/inveraray-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** An older published route list (intensivelessons.co.uk, undated) names 4 roads, used for their names only. In all 0 roads are *confirmed* (two sources) and 4 *likely* (one).

**Start and finish.** On Main Street South just past Church Square, 200 m from the test centre, heading out of the town; the drive ends in Barn Brae. Start 56.22948, -5.07386; end 56.22565, -5.07817.

## Main Street South and Barn Park (scene `inveraray-route-1`, 3.6 km)

Down Main Street South, right into Barn Brae, left along Barn Park, right along Riochan, right up Upper Riochan, right along Barn Park, round by Barn Brae and right along Barn Park again, right along the road behind the town, right on to the A819, right on to Front Street, right down Main Street, round Church Square, down Main Street South, and right into Barn Brae.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Main Street South into Barn Brae | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Pull up on Riochan | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Barn Brae on to Barn Park | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Pedestrian stepping out: the road from Barn Park | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: the road from Barn Park on to Dalmally Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Emerging right: Dalmally Road on to Front Street | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Pedestrian stepping out: Main Street South | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: a right turn across oncoming traffic (1), the pull-up and move-off pair (2, 3), emerging right (4, 6, 7) and pedestrians stepping out (5, 8). **Not here:** traffic lights at a junction (the only ones are the signals on the two narrow bridges on the A83, 500 m north of the town), a roundabout as a challenge (Church Square is a one-way square, driven over), a pedestrian crossing (the town has no marked one) and emerging left.

**Known junctions** (3 of 8): Main Street South at Barn Brae (1); Barn Brae at Barn Park (4); Dalmally Road at Front Street (7) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.22574, -5.07682; 2 56.22465, -5.08022; 3 56.22465, -5.08027; 4 56.22567, -5.07832; 5 56.22837, -5.08036; 6 56.23234, -5.07744; 7 56.23190, -5.07383; 8 56.22897, -5.07471.

### Checker

`node tools/centres/check_route.mjs inveraray-1`: 3.6 km; **54%** on confirmed or likely roads; 3 of 8 at known junctions; closest two challenges 310 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Main Street South 1019 m, Barn Park 665 m, unclassified-113694039 648 m, Barn Brae 269 m, Upper Riochan 254 m, Damally Road 224 m, Riochan 151 m, Front Street 113 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 0% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.
