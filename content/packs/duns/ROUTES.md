# Duns decision route

**Evidence weak: 85% of the length is on roads the sources name; 52% is on the roads most used by the 10 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 239) from the Duns test centre, Duns Library, 49 Newtown Street, Duns, TD11 3AU
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/duns-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Currie Street 10, Bridgend 8, Easter Street 8, Langtongate 5, South Street 5, Main Street 4, Preston Road 3, Station Road 3. An older published route list (intensivelessons.co.uk, undated) names 14 roads, used for their names only. In all 6 roads are *confirmed* (two sources) and 10 *likely* (one).

**Start and finish.** On Newtown Street by the test centre, heading into the town; the drive ends back on it. Start 55.77752, -2.34864; end 55.77785, -2.34760.

## Tannage Brae and Bridgend (scene `duns-route-1`, 3.5 km)

Along Newtown Street, left into Castle Street and up Teindhill Green, right into Tannage Brae and Easter Street, left on to Currie Street, left at the mini-roundabout along Bridgend, right into Berrywell Drive and round by Winterfield Gardens and The Crescent, left on to Bridgend, right at the mini-roundabout, left along Easter Street through the market place, South Street and Langtongate, and right up New Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Newtown Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: Teindhill Green into Tannage Brae | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging left: Easter Street on to Currie Street | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Right turn across oncoming traffic: Bridgend into Berrywell Drive | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Winterfield Gardens | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Mini-roundabout, right: Bridgend at Station Road | A red car from the right | Mirrors, signal right; look right, give way; look right, go |
| 8 | Emerging right: Langtongate on to New Road | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: the pull-up and move-off pair (1, 2), two right turns across oncoming traffic (3, 5), emerging left (4) and right (8), a pedestrian stepping out (6) and a mini-roundabout (7). **Not here:** traffic lights, a large roundabout and a marked pedestrian crossing (the town has none of the three).

**Known junctions** (5 of 8): Teindhill Green at Tannage Brae (3); Easter Street at Currie Street (4); Bridgend at Berrywell Drive (5); Station Road mini-roundabout (7); Langtongate at New Road (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.77808, -2.34683; 2 55.77810, -2.34679; 3 55.78123, -2.34112; 4 55.77839, -2.34252; 5 55.77678, -2.33370; 6 55.77527, -2.33637; 7 55.77686, -2.34081; 8 55.77662, -2.34935.

### Checker

`node tools/centres/check_route.mjs duns-1`: 3.5 km; **85%** on confirmed or likely roads (52% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 382 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Bridgend 732 m, Easter Street 442 m, Currie Street 379 m, Newtown Street 351 m, Teindhill Green 337 m, Berrywell Drive 242 m, Winterfield Gardens 222 m, Langtongate 182 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
