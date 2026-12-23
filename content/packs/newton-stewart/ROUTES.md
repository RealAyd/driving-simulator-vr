# Newton Stewart decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 229) from the Newton Stewart test centre, Driving Test Centre Newton Stewart, The Crown Hotel, Newton Stewart, DG8 6JW
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/newton-stewart-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces name Wigtown Road 15, Newton Stewart Bypass 14, St Couan's Road 11, Edgedale Drive 10, Station Road 10, Douglas Terrace 8, King Street 8, New Galloway Road 8. An older published route list (intensivelessons.co.uk, undated) names 15 roads, used for their names only. In all 4 roads are *confirmed* (two sources) and 15 *likely* (one).

**Start and finish.** On Queen Street outside the Crown Hotel, heading south; the drive ends back on it from the north. Start 54.95392, -4.48242; end 54.95522, -4.48316.

## the bypass and Station Road (scene `newton-stewart-route-1`, 3.9 km)

South along Queen Street and Wigtown Road, the third exit at the roundabout on to the bypass, right at its west end, right along St Couan's Road and on across the mini-roundabout, on along Station Road, left up Queen Street, Albert Street and Victoria Street, right through Mortons Entry, right down Riverside Road, right along Goods Lane, and left down Albert Street to Queen Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, right: Wigtown Road at the Wigtown Road roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Right turn across oncoming traffic: the bypass into the road to St Couan's Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Mini-roundabout, ahead: St Couan's Road at Georgewell Drive | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 4 | Pull up on St Couan's Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging left: Station Road on to Queen Street | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian crossing (lights): Victoria Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Emerging left: Goods Lane on to Albert Street | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: a large roundabout (1), a right turn across oncoming traffic (2), a mini-roundabout (3), the pull-up and move-off pair (4, 5), emerging left (6, 8) and a signal crossing (7). **Not here:** traffic lights at a junction (the town has none) and emerging right (met without a challenge).

**Known junctions** (4 of 8): Wigtown Road roundabout (1); The west end of the bypass (2); St Couan's Road mini-roundabout (3); Station Road at Queen Street (6) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 54.95039, -4.48012; 2 54.95144, -4.49591; 3 54.95251, -4.49321; 4 54.95293, -4.48997; 5 54.95290, -4.48994; 6 54.95353, -4.48237; 7 54.95788, -4.48267; 8 54.95713, -4.48244.

### Checker

`node tools/centres/check_route.mjs newton-stewart-1`: 3.9 km; **84%** on confirmed or likely roads (63% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 311 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Newton Stewart Bypass 1027 m, St Couan's Road 602 m, Station Road 455 m, Queen Street 446 m, Wigtown Road 382 m, Albert Street 253 m, Riverside Road 227 m, Goods Lane 129 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
