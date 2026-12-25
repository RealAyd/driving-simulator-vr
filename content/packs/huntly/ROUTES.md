# Huntly decision route

**Evidence weak: 98% of the length is on roads the sources name; 39% is on the roads most used by the 11 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 225) from the Huntly test centre, Huntly Fire Station, Depot Road, Huntly, AB54 8JX
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/huntly-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 11 recorded traces name George V Avenue 11, Depot Road 10, Deveron Road 9, Aberdeen Road 8, Bogie Street 7, Market Street 7, Bridge of Gibston 6, Meadow Bridge 5. An older published route list (intensivelessons.co.uk, undated) names 22 roads, used for their names only. In all 5 roads are *confirmed* (two sources) and 20 *likely* (one).

**Start and finish.** On Depot Road by the fire station, heading east; the drive ends back on it. Start 57.44544, -2.79565; end 57.44512, -2.79430.

## George V Avenue and King Street (scene `huntly-route-1`, 3.0 km)

East along Depot Road and Market Street, right on to George V Avenue, right into Steven Road, right off it by Clashmach View back to Depot Road, left up King Street, left on to Deveron Road, left down Mitchell Avenue, left along Scott Drive, right down King Street, and right into Depot Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Market Street on to George V Avenue | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: George V Avenue into Steven Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Pull up on Steven Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Depot Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Left turn, someone crossing the side road: King Street into Deveron Road | A pedestrian crossing | Mirrors, signal left; wait for them; look and left mirror, go |
| 7 | Emerging right: Scott Drive on to King Street | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Pedestrian stepping out: King Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: emerging right (1, 7) and left (6), a right turn across oncoming traffic (2), the pull-up and move-off pair (3, 4) and pedestrians stepping out (5, 8). **Not here:** traffic lights, a pedestrian crossing and a mini-roundabout (the town has none on the map), and a large roundabout (the two are on the A96 and by the supermarket: the first leads only on to the A96, the second to streets with no other way out for a car).

**Known junctions** (3 of 8): Market Street at George V Avenue (1); George V Avenue at Steven Road (2); King Street at Deveron Road (6) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.44420, -2.79094; 2 57.44234, -2.79379; 3 57.44368, -2.79748; 4 57.44370, -2.79752; 5 57.44558, -2.79627; 6 57.44847, -2.78989; 7 57.44760, -2.79080; 8 57.44552, -2.79249.

### Checker

`node tools/centres/check_route.mjs huntly-1`: 3.0 km; **98%** on confirmed or likely roads (39% on the roads most used by the traces); 3 of 8 at known junctions; closest two challenges 301 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: King Street 773 m, Steven Road 575 m, Depot Road 487 m, Scott Drive 286 m, George V Avenue 273 m, Deveron Road 256 m, Market Street 154 m, Mitchell Avenue 120 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 39% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.

### After the review, 25 December 2026

Deveron Street gives way where it comes out at King Street (the give way sign is on the map), so nobody comes from the right with priority: challenge 6 is someone crossing the end of Deveron Road.
