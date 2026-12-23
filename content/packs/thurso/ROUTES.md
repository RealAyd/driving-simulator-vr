# Thurso decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 232) from the Thurso test centre, Naver House, Naver Road, Naver Business Park, Thurso, KW14 7QA
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/thurso-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 7 recorded traces name Castlegreen Road 7, Dale Road 7, Pennyland Drive 7, Smith Terrace 7, Olrig Street 6, Ormlie Road 6, Naver Road 5, Sir George's Street 5. An older published route list (intensivelessons.co.uk, undated) names 31 roads, used for their names only. In all 5 roads are *confirmed* (two sources) and 29 *likely* (one).

**Start and finish.** On Naver Road outside Naver House, heading east; the drive ends back on it. Start 58.59254, -3.53759; end 58.59252, -3.53737.

## Castlegreen Road and Olrig Street (scene `thurso-route-1`, 3.2 km)

East along Naver Road, left on to Dale Road, right along Pennyland Drive, left up Castlegreen Road, right along Smith Terrace and Olrig Street, right into Traill Street, on at the lights into Sir George's Street, right round Sir John's Square, left down Princes Street, right into Castlegreen Road, left into Pennyland Drive, and back by Dale Road to Naver Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Pennyland Drive on to Castlegreen Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: Castlegreen Road on to Smith Terrace | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pull up on Smith Terrace | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, ahead: Traill Street at Sir George's Street | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 6 | Right turn across oncoming traffic: Princes Street into Castlegreen Road | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian stepping out: Castlegreen Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Pedestrian stepping out: Pennyland Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging left (1) and right (2), the pull-up and move-off pair (3, 4), traffic lights (5), a right turn across oncoming traffic (6) and pedestrians stepping out (7, 8). **Not here:** a roundabout and a mini-roundabout (the town has none), and a pedestrian crossing as a challenge (the one on Traill Street is 130 m from the lights).

**Known junctions** (4 of 8): Pennyland Drive at Castlegreen Road (1); Castlegreen Road at Smith Terrace (2); Traill Street lights (5); Princes Street at Castlegreen Road (6) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 58.59397, -3.53384; 2 58.59799, -3.53282; 3 58.59723, -3.52789; 4 58.59722, -3.52785; 5 58.59371, -3.52164; 6 58.59050, -3.52803; 7 58.59181, -3.53181; 8 58.59367, -3.53551.

### Checker

`node tools/centres/check_route.mjs thurso-1`: 3.2 km; **99%** on confirmed or likely roads (78% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 318 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Castlegreen Road 975 m, Olrig Street 476 m, Princes Street 430 m, Pennyland Drive 383 m, Smith Terrace 337 m, Naver Road 171 m, Traill Street 144 m, Dale Road 127 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
