# Oban decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 221) from the Oban test centre, Cameron House, Albany Street, Oban, PA34 4AE
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/oban-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Albany Street 10, Glenshellach Road 9, Shore Street 9, Lochavullin Road 8, Soroba Road 8, Combie Street 7, Glenshellach Terrace 7, Glencruitten Road 6. An older published route list (intensivelessons.co.uk, undated) names 28 roads, used for their names only. In all 5 roads are *confirmed* (two sources) and 26 *likely* (one).

**Start and finish.** On Albany Street outside Cameron House, heading south-west (it is one way); the drive ends back on it. Start 56.41128, -5.47398; end 56.41150, -5.47350.

## Soroba Road and Glenshellach Road (scene `oban-route-1`, 2.9 km)

Down Albany Street, right round into Shore Street, the third exit at Argyll Square into Combie Street, on along Soroba Road, right at the lights into Lynn Road, left at the mini-roundabout along Lochavullin Road, right on to Glenshellach Road, on along Glenshellach Terrace and High Street, and left round Argyll Square into Albany Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, right: Shore Street at the Argyll Square roundabout | A white car from the right | Mirrors, signal right; look right, give way; look right, go |
| 2 | Pedestrian crossing (lights): Combie Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Traffic lights, right: Soroba Road on to Lynn Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Pull up on Lynn Road, past Mill Lane (Albany Street is one lane: nobody could pass) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Emerging right: Lochavullin Road on to Glenshellach Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Glenshellach Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging left: High Street on to Argyll Square | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: the pull-up and move-off pair (4, 5), a roundabout (1), a signal crossing (2), traffic lights, turning right (3), emerging right (6), a pedestrian stepping out (7) and emerging left (8). **Not here:** a right turn across oncoming traffic (none on this loop) and a mini-roundabout as a challenge (the two at Lochavullin Road are met, too near the Lynn Road lights for one).

**Known junctions** (5 of 8): Argyll Square (1); Combie Street crossing (2); Soroba Road at Lynn Road (3); Lochavullin Road at Glenshellach Road (6); Argyll Square (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.41064, -5.47544; 2 56.41063, -5.47548; 3 56.41203, -5.47269; 4 56.41078, -5.46985; 5 56.40738, -5.46898; 6 56.40638, -5.47596; 7 56.40893, -5.47707; 8 56.41176, -5.47162.

### Checker

`node tools/centres/check_route.mjs oban-1`: 2.9 km; **93%** on confirmed or likely roads (80% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 301 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Lochavullin Road 433 m, Glenshellach Terrace 377 m, Soroba Road 363 m, Shore Street 348 m, Albany Street 290 m, Glenshellach Road 283 m, Lynn Road 273 m, Combie Street 182 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: "At the lights, turn right, please.".
