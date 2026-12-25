# Ullapool decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 248) from the Ullapool test centre, Ullapool Fire Station, Lady Smith Street, Ullapool, IV26 2UW
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/ullapool-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 5 recorded traces name Ladysmith Street 5, Mill Street 5, North Road 5, Castle Terrace 4, Garve Road 4, Riverside Terrace 4, West Argyle Street 4, West Terrace 4. An older published route list (intensivelessons.co.uk, undated) names 15 roads, used for their names only. In all 6 roads are *confirmed* (two sources) and 11 *likely* (one).

**Start and finish.** On Ladysmith Street, 200 m from the test centre, heading up past it; the drive ends on Market Street, 100 m away. Start 57.89814, -5.15902; end 57.89765, -5.16001.

## Riverside Terrace and Shore Street (scene `ullapool-route-1`, 3.4 km)

Up Ladysmith Street, right along Riverside Terrace, left at the mini-roundabout into Old Moss Road, right on to North Road and down Mill Street, right along Shore Street, right up Quay Street, left along West Argyle Street, right up West Terrace, right along Castle Terrace, right down Quay Street, and left into Market Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Mini-roundabout, left: Riverside Terrace at Moss Road | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Emerging right: Old Moss Road on to North Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pull up on North Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Mill Street into Shore Street | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Right turn across oncoming traffic: Shore Street into Quay Street | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian stepping out: West Terrace | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging right: Castle Terrace on to Quay Street | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: a mini-roundabout (1), emerging right (2, 8), the pull-up and move-off pair (3, 4), right turns across oncoming traffic (5, 6) and a pedestrian stepping out (7). **Not here:** traffic lights and a large roundabout (the town has neither), the zebra crossing on Mill Street as a challenge (driven over, 230 m before the turn on to Shore Street) and emerging left.

**Known junctions** (5 of 8): Moss Road mini-roundabout (1); Old Moss Road at North Road (2); Mill Street at Shore Street (5); Shore Street at Quay Street (6); Castle Terrace at Quay Street (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.90140, -5.15869; 2 57.90439, -5.15937; 3 57.90212, -5.15782; 4 57.90209, -5.15780; 5 57.89671, -5.15491; 6 57.89558, -5.15975; 7 57.89693, -5.16617; 8 57.89923, -5.16272.

### Checker

`node tools/centres/check_route.mjs ullapool-1`: 3.4 km; **99%** on confirmed or likely roads (69% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 320 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: North Road 648 m, West Terrace 438 m, Old Moss Road 366 m, Shore Street 322 m, Castle Terrace 302 m, West Argyle Street 294 m, Quay Street 270 m, Mill Street 256 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
