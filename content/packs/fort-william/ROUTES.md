# Fort William decision route

**Evidence weak: 60% of the length is on roads the sources name; 42% is on the roads most used by the 11 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 219) from the Fort William test centre, Lochaber College, An Aird, Fort William, PH33 6AN
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/fort-william-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 11 recorded traces name An Aird Road 11, An Aird Roundabout 11, Belford Road 11, Macfarlane Way 11, North Road 11, Glenmhor Terrace 10, Middle Street 10, Carmichael Way 9. An older published route list (intensivelessons.co.uk, undated) names 30 roads, used for their names only. In all 2 roads are *confirmed* (two sources) and 33 *likely* (one).

**Start and finish.** On Carmichael Way by the college, heading south to the An Aird roundabout; the drive ends back on it. Start 56.82325, -5.10650; end 56.82293, -5.10666.

## An Aird and Belford Road (scene `fort-william-route-1`, 3.1 km)

The first exit at the An Aird roundabout on to Camanachd Crescent, along Ardlinnhe Road and round Camanachd Crescent, on along Wades Road, right on to Montrose Avenue, on along Earl of Inverness Road, right at its small roundabout on to North Road, on across the Glen Nevis mini-roundabout along Belford Road and the A82, the second exit at the roundabout on to An Aird Road, and the second exit at the An Aird roundabout into Carmichael Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, left: Carmichael Way at the An Aird roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pull up on Camanachd Crescent | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging right: Wades Road on to Montrose Avenue | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Pedestrian stepping out: Earl of Inverness Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Mini-roundabout, ahead: North Road at Glen Nevis Road | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Pedestrian crossing (lights): Belford Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Roundabout, right: the A82 at the An Aird Road roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |

**The mix**: two roundabouts (1, 8), the pull-up and move-off pair (2, 3), emerging right (4), a pedestrian stepping out (5), a mini-roundabout (6) and a signal crossing (7). **Not here:** traffic lights at a junction (the town has none), a right turn across oncoming traffic (every right turn on this loop is at a road's end or a roundabout) and emerging left.

**Known junctions** (4 of 8): An Aird roundabout (1); Glen Nevis mini-roundabout (6); Belford Road crossing (7); An Aird Road roundabout (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.82207, -5.10694; 2 56.82256, -5.09994; 3 56.82257, -5.09990; 4 56.82574, -5.09508; 5 56.82337, -5.09410; 6 56.82150, -5.09418; 7 56.82121, -5.09933; 8 56.82040, -5.10749.

### Checker

`node tools/centres/check_route.mjs fort-william-1`: 3.1 km; **60%** on confirmed or likely roads (42% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 312 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Belford Road 644 m, Camanachd Crescent 487 m, Carmichael Way 267 m, Wades Road 241 m, Ardlinnhe Road 237 m, Montrose Avenue 219 m, North Road 209 m, Earl of Inverness Road 175 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 42% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.
