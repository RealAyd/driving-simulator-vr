# Kingussie decision route

**Evidence weak: 73% of the length is on roads the sources name; 33% is on the roads most used by the 3 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 240) from the Kingussie test centre, Kingussie Shinty Club, The Market Stance, Ruthven Road, Kingussie, PH21 1EN
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/kingussie-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 3 recorded traces name High Street 3, Kingussie Road 3, Main Street 3, Newtonmore Road 3, Perth Road 3, Ruthven Road 3, Market Lane 2, Raliabeag Road 2. An older published route list (intensivelessons.co.uk, undated) names 12 roads, used for their names only. In all 3 roads are *confirmed* (two sources) and 10 *likely* (one).

**Start and finish.** On Market Lane, 150 m from the test centre, heading up to Ruthven Road; the drive ends on Ruthven Road by the end of Market Lane. Start 57.07706, -4.05515; end 57.07796, -4.05218.

## Middle Terrace and East Terrace (scene `kingussie-route-1`, 3.0 km)

Left up Ruthven Road, left along Newtonmore Road, right into Tait's Brae, right along Middle Terrace, right down Gynack Road, left along High Street, left at the lights into Ardbroilach Road, right along East Terrace and Garraline Terrace, right down Dunbarry Road, right on to High Street, left into Duke Street, right along Spey Street, and left into Ruthven Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Market Lane on to Ruthven Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Newtonmore Road into Tait's Brae | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Emerging right: Middle Terrace on to Gynack Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Traffic lights, left: High Street on to Ardbroilach Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 5 | Pedestrian stepping out: East Terrace | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Dunbarry Road on to High Street | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pull up on Spey Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging left (1) and right (3, 6), a right turn across oncoming traffic (2), traffic lights, turning left (4), a pedestrian stepping out (5) and the pull-up and move-off pair (7, 8). **Not here:** a roundabout or mini-roundabout (the town has none) and a pedestrian crossing away from the lights (the only ones are at them).

**Known junctions** (4 of 8): Market Lane at Ruthven Road (1); Middle Terrace at Gynack Road (3); High Street lights (4); Dunbarry Road at High Street (6) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.07741, -4.05189; 2 57.07888, -4.05624; 3 57.08263, -4.05552; 4 57.08019, -4.05155; 5 57.08178, -4.04890; 6 57.08155, -4.04579; 7 57.07943, -4.04908; 8 57.07942, -4.04913.

### Checker

`node tools/centres/check_route.mjs kingussie-1`: 3.0 km; **73%** on confirmed or likely roads (33% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 303 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Gynack Road 387 m, Spey Street 360 m, Ruthven Road 348 m, Tait's Brae 305 m, East Terrace 302 m, High Street 269 m, Market Lane 208 m, Newtonmore Road 180 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 33% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: "At the lights, turn left, please.".
