# Stranraer decision route

**Evidence weak: 83% of the length is on roads the sources name; 46% is on the roads most used by the 10 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 228) from the Stranraer test centre, Northwest Castle Hotel, Wigtownshire, Stranraer, DG9 8EH
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/stranraer-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Harbour Street 10, North Strand Street 10, Cairnryan Road 9, London Road 9, Port Rodie 9, Market Street 8, Stoneykirk Road 7, Agnew Crescent 6. An older published route list (intensivelessons.co.uk, undated) names 32 roads, used for their names only. In all 6 roads are *confirmed* (two sources) and 28 *likely* (one).

**Start and finish.** On Port Rodie by the North West Castle Hotel, on the eastbound side (the two sides are one way each); the drive ends back on it. Start 54.90568, -5.02183; end 54.90564, -5.02213.

## Cairnryan Road and London Road (scene `stranraer-route-1`, 4.0 km)

East along Port Rodie and Cairnryan Road, right down Ladies Walk, right on to London Road, on at the London Road roundabout, left along Dalrymple Street, the second exit at the Stoneykirk Road roundabout into Lewis Street, on across the mini-roundabout into Church Street, left into George Street, right into Queen Street, right along Market Street, on at the harbour roundabout along Harbour Street, and on at the next back to Port Rodie.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Cairnryan Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: Cairnryan Road into Ladies Walk | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging right: Ladies Walk on to London Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 5 | Roundabout, ahead: London Road at the London Road roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Roundabout, right: Dalrymple Street at the Stoneykirk Road roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Mini-roundabout, ahead: Lewis Street at Bridge Street | A black car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Pedestrian crossing (lights): Harbour Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: the pull-up and move-off pair (1, 2), a right turn across oncoming traffic (3), emerging right (4), two roundabouts (5, 6), a mini-roundabout (7) and a signal crossing (8). **Not here:** traffic lights at a junction (the town has none) and emerging left.

**Known junctions** (5 of 8): Cairnryan Road at Ladies Walk (3); Ladies Walk at London Road (4); London Road roundabout (5); Stoneykirk Road roundabout (6); Harbour Street crossing (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 54.90567, -5.01640; 2 54.90568, -5.01636; 3 54.90703, -5.01128; 4 54.90380, -5.01073; 5 54.90335, -5.02051; 6 54.89783, -5.02300; 7 54.90360, -5.02754; 8 54.90549, -5.02625.

### Checker

`node tools/centres/check_route.mjs stranraer-1`: 4.0 km; **83%** on confirmed or likely roads (46% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 304 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: London Road 837 m, Lewis Street 710 m, Dalrymple Street 605 m, Cairnryan Road 460 m, Ladies Walk 373 m, Port Rodie 270 m, Harbour Street 208 m, Princes Street 135 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 46% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.
