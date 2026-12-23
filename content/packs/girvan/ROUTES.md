# Girvan decision route

**Evidence weak: 58% of the length is on traced roads (under 60%), from one source with 13 traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 224) from the Girvan test centre, The Carrick Buildings Learning Centre, Henrietta Street, Girvan, KA26 9AL
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/girvan-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 13 recorded traces name Henrietta Street 13, Shallochpark Roundabout 13, Coalpots Road 12, Knockcushan Street 12, Glendoune Street 11, Vicarton Street 11, Old Street 10, Bridge Street 9. In all 0 roads are *confirmed* (two sources) and 8 *likely* (one).

**Start and finish.** On Henrietta Street outside the Carrick Buildings, heading south; the drive ends back on Henrietta Street from the north. Start 55.24185, -4.85851; end 55.24254, -4.85858.

## Henrietta Street and Coalpots Road (scene `girvan-route-1`, 4.5 km)

South along Henrietta Street, left through Young Street, left up Glendoune Street, right into Piedmont Road, left along Coalpots Road, left down The Avenue, right by Church Square on to Montgomerie Street, left on to Old Street and Bridge Street, right at the lights along Knockcushan Street, and left at the mini-roundabout into Henrietta Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Henrietta Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: Glendoune Street into Piedmont Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging left: Piedmont Road on to Coalpots Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pedestrian stepping out: Coalpots Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: The Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging left: Montgomerie Street on to Old Street | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Traffic lights, right: Bridge Street on to Knockcushan Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: the pull-up and move-off pair (1, 2), a right turn across oncoming traffic (3), emerging left (4, 7), pedestrians stepping out (5, 6) and traffic lights, turning right (8). **Not here:** a large roundabout (Shallochpark is at the north end of the town; going round by it and the bypass makes over 6 km), a mini-roundabout as a challenge (the one at Knockcushan Street is 200 m from the Bridge Street lights) and emerging right.

**Known junctions** (4 of 8): Glendoune Street at Piedmont Road (3); Piedmont Road at Coalpots Road (4); Montgomerie Street at Old Street (7); Bridge Street lights (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.23871, -4.85810; 2 55.23869, -4.85809; 3 55.23648, -4.85598; 4 55.23357, -4.84829; 5 55.23665, -4.84552; 6 55.23995, -4.84385; 7 55.24615, -4.85257; 8 55.24350, -4.85547.

### Checker

`node tools/centres/check_route.mjs girvan-1`: 4.5 km; **58%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 432 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Henrietta Street 965 m, The Avenue 818 m, Coalpots Road 737 m, Piedmont Road 608 m, Glendoune Street 317 m, Montgomerie Street 295 m, Old Street 244 m, Knockcushan Street 198 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: "At the lights, turn right, please.".
