# Golspie decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 244) from the Golspie test centre, Golspie Fire Station Fire Station, Back Road, Back Road, Golspie, KW10 6SP
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/golspie-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 8 recorded traces name Back Road 8, Main Street 8, Station Road 8, Golspie Bridge 6, Old Bank Road 6, Backies Road 5, Dunrobin Glen Road 5, Ross Street 5. In all 0 roads are *confirmed* (two sources) and 7 *likely* (one).

**Start and finish.** On Main Street, 400 m from the test centre, heading towards it; the drive ends on Station Road, 80 m short of the end of Back Road. Start 57.97241, -3.97846; end 57.97194, -3.98143.

## Back Road and Main Street (scene `golspie-route-1`, 3.4 km)

Along Main Street and Station Road, right into Back Road past the test centre and all the way along it, right along Main Street and Station Road, right into Back Road again, right down Seaforth Road, and right along Main Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Right turn across oncoming traffic: Station Road into Back Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 2 | Pull up on Back Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Back Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging right: Back Road on to Main Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pedestrian crossing (lights): Main Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Pedestrian stepping out: Main Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging right: Seaforth Road on to Main Street | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: a right turn across oncoming traffic (1), the pull-up and move-off pair (2, 3), pedestrians stepping out (4, 7), emerging right (5, 8) and a signal crossing (6). **Not here:** traffic lights at a junction and a roundabout (the town has neither; the mini-roundabout in the business park is new and on no trace) and emerging left (none on this loop).

**Known junctions** (4 of 8): Station Road at Back Road (1); Back Road at Main Street (5); Main Street crossing (6); Seaforth Road at Main Street (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.97249, -3.98356; 2 57.97502, -3.97949; 3 57.97504, -3.97945; 4 57.97642, -3.97386; 5 57.97579, -3.96739; 6 57.97382, -3.97497; 7 57.97197, -3.97948; 8 57.97281, -3.97784.

### Checker

`node tools/centres/check_route.mjs golspie-1`: 3.4 km; **91%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 308 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Back Road 1443 m, Main Street 1163 m, Station Road 518 m, Seaforth Road 258 m, Alistair Road 13 m, Church Street 12 m, Rhives Road 5 m, Ross Street 3 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
