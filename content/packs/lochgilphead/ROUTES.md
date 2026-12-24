# Lochgilphead decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 235) from the Lochgilphead test centre, Lochgilphead Community Centre, Manse Brae, Lochgilphead, PA31 8QX
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/lochgilphead-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 4 recorded traces name Highbank Park 4, Lochnell Street 4, Manse Brae 4, Poltalloch Street 4, Argyll Street 2, Bishopton Road 2, Cairnbaan Bridge 2, Cairnbaan Lea 2. An older published route list (intensivelessons.co.uk, undated) names 13 roads, used for their names only. In all 4 roads are *confirmed* (two sources) and 11 *likely* (one).

**Start and finish.** On Manse Brae, 300 m north of the community centre, heading down past it; the drive ends back at the same place. (The planner ends a route near the start of its last road, so it cannot end at the centre's own door.) Start 56.03900, -5.42724; end 56.03910, -5.42736.

## Manse Brae and Bishopton Road (scene `lochgilphead-route-1`, 3.0 km)

Down Manse Brae past the test centre, right on to Lochnell Street, on across the mini-roundabout along Poltalloch Street and the A83, right at the next mini-roundabout up the A816, right into Bishopton Road, on along Oban Road, and on across the mini-roundabout into Manse Brae.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Manse Brae | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Emerging right: Manse Brae on to Lochnell Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Mini-roundabout, ahead: Lochnell Street at Argyll Street | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Mini-roundabout, right: the A83 at the A816 | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Right turn across oncoming traffic: the A816 into Bishopton Road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian stepping out: Bishopton Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Mini-roundabout, ahead: Oban Road at Argyll Street | A black car from the right | Interior mirror, no signal; look right, give way; look right, go |

**The mix**: the pull-up and move-off pair (1, 2), emerging right (3), three mini-roundabouts (4, 5, 8), a right turn across oncoming traffic (6) and a pedestrian stepping out (7). **Not here:** traffic lights at a junction and a large roundabout (the town has neither), a pedestrian crossing as a challenge (the only signal crossing is at the school, 600 m east) and emerging left.

**Known junctions** (4 of 8): Manse Brae at Lochnell Street (3); Argyll Street mini-roundabout (4); A816 at Bishopton Road (6); Oban Road mini-roundabout (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.03802, -5.42678; 2 56.03800, -5.42677; 3 56.03520, -5.42971; 4 56.03655, -5.43320; 5 56.03745, -5.44129; 6 56.04263, -5.44081; 7 56.04157, -5.43732; 8 56.03917, -5.43271.

### Checker

`node tools/centres/check_route.mjs lochgilphead-1`: 3.0 km; **70%** on confirmed or likely roads (65% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Manse Brae 859 m, a816-187149471 596 m, Bishopton Road 569 m, Lochnell Street 275 m, Poltalloch Street 246 m, a83-117591915 181 m, Oban Road 160 m, A83 100 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
