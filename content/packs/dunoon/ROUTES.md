# Dunoon decision route

**Evidence weak: 79% of the length is on roads the sources name; 35% is on the roads most used by the 5 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 230) from the Dunoon test centre, Dunoon Business Centre, Unit 20 Highland Avenue, Sandbank Business Park, Dunoon, PA23 8BP
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/dunoon-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 5 recorded traces name George Street 5, Marine Parade 5, Shore Road 5, Alexandra Parade 4, Argyll Street 4, Church Street 4, High Road 4, Pier Esplanade 4. An older published route list (intensivelessons.co.uk, undated) names 31 roads, used for their names only. In all 7 roads are *confirmed* (two sources) and 24 *likely* (one).

**Start and finish.** On Highland Avenue in Sandbank Business Park, heading out to the main road; the drive ends back on it. Start 55.97517, -4.93643; end 55.97488, -4.94001.

## Sandbank and Hunter's Quay (scene `dunoon-route-1`, 3.9 km)

Round Highland Avenue, right on to the main road and on along High Road, right into Rankin's Brae, right along Shore Road, right up Fir Brae, on along Ferry Road, right on to the main road, and right into Highland Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Highland Avenue on to the main road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on High Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Right turn across oncoming traffic: High Road into Rankin's Brae | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 5 | Right turn across oncoming traffic: Shore Road into Fir Brae | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Ferry Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Ferry Road on to the main road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: the main road into Highland Avenue | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1, 7), the pull-up and move-off pair (2, 3), right turns across oncoming traffic (4, 5, 8) and a pedestrian stepping out (6). **Not here:** traffic lights, a pedestrian crossing, a mini-roundabout and a roundabout (Sandbank has none; Dunoon has one set of lights and one mini-roundabout, 3 km south, which would make the drive over 8 km) and emerging left.

**Known junctions** (5 of 8): Highland Avenue at the main road (1); High Road at Rankin's Brae (4); Shore Road at Fir Brae (5); Ferry Road at the main road (7); Highland Avenue at the main road (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.97444, -4.94083; 2 55.97745, -4.94438; 3 55.97747, -4.94440; 4 55.98099, -4.94819; 5 55.98049, -4.93636; 6 55.97650, -4.93394; 7 55.97025, -4.93539; 8 55.97434, -4.94090.

### Checker

`node tools/centres/check_route.mjs dunoon-1`: 3.9 km; **79%** on confirmed or likely roads (35% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 355 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Ferry Road 826 m, Shore Road 737 m, High Road 629 m, Highland Avenue 443 m, a885-114954123 429 m, a885-604238164 387 m, Fir Brae 382 m, Rankin's Brae 111 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 35% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.
