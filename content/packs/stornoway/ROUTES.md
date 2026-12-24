# Stornoway decision route

**Evidence weak: 56% of the length is on traced roads (under 60%), from one source with 5 traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 216) from the Stornoway test centre, Fishermans Mission, 1 Quay Street, Stornaway, Isle of Lewis, HS1 2XX
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/stornoway-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 5 recorded traces name Ceann a' Bhàigh 5, Mol a Deas 5, Mol a Tuath 5, Rathad MhicAmhlaidh 5, Rathad MhicAnndra 5, Rathad Pheirseabhail 5, Rathad Shanndabhaig 5, Sràid Chrombail 5. In all 0 roads are *confirmed* (two sources) and 8 *likely* (one). Road names are in Gaelic on the map, and so in the scene: Rathad MhicMhathain is Matheson Road, Rathad MhicAmhlaidh Macaulay Road, Rathad Pheirseabhail Perceval Road, Rathad Shanndabhaig Sandwick Road, Ceann a' Bhàigh Bayhead, Sràid Chrombail Cromwell Street, Mol a Deas and Mol a Tuath South and North Beach.

**Start and finish.** On South Beach (Mol a Deas) at the corner of Quay Street, by the Fishermen's Mission, heading east; the drive ends back there. Start 58.20755, -6.39150; end 58.20754, -6.39140.

## Matheson Road and Perceval Road (scene `stornoway-route-1`, 4.1 km)

East along South Beach, left at the Newton Street mini-roundabout into James Street, left at the Sandwick Road mini-roundabout on to Matheson Road, on across the lights, on at the Bayhead roundabout along Macaulay Road, the third exit at the next roundabout on to Perceval Road, right into Rathad MhicLeoid, right along Slighe Phortrona, left on to Macaulay Road, on at the Bayhead roundabout along Bayhead and Cromwell Street, right along North Beach, left through Castle Street and right on to South Beach.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): Mol a Deas | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Mini-roundabout, left: Sràid Sheumais at Rathad Shanndabhaig | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Traffic lights, ahead: Rathad MhicMhathain at Rathad Chnoc nan Gobhar | (lights red) | Interior mirror, slow; wait at the line; look, go on green |
| 4 | Roundabout, right: Rathad MhicAmhlaidh at the Rathad Pheirseabhail roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Right turn across oncoming traffic: Rathad Pheirseabhail into Rathad MhicLeoid | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Emerging left: Slighe Phortrona on to Rathad MhicAmhlaidh | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pull up on Sràid Chrombail | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: a signal crossing (1), a mini-roundabout (2), traffic lights (3), a roundabout (4), a right turn across oncoming traffic (5), emerging left (6) and the pull-up and move-off pair (7, 8). **Not here:** emerging right (its two places, on to Slighe Phortrona and on to South Beach, are too near other challenges).

**Known junctions** (4 of 8): Mol a Deas crossing (1); Rathad Shanndabhaig mini-roundabout (2); Rathad Pheirseabhail roundabout (4); Rathad Pheirseabhail at Rathad MhicLeoid (5) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 58.20802, -6.38765; 2 58.20858, -6.38162; 3 58.21091, -6.38262; 4 58.21928, -6.38614; 5 58.21850, -6.38010; 6 58.21797, -6.38577; 7 58.21027, -6.38869; 8 58.21025, -6.38869.

### Checker

`node tools/centres/check_route.mjs stornoway-1`: 4.1 km; **56%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 319 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Rathad MhicMhathain 835 m, Rathad MhicAmhlaidh 573 m, Ceann a' Bhàigh 518 m, Mol a Deas 445 m, Rathad Pheirseabhail 365 m, Slighe Phortrona 305 m, Sràid Sheumais 266 m, Sràid Chrombail 260 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
