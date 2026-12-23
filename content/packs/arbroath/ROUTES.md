# Arbroath decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 220) from the Arbroath test centre, Asda Supermarket, Westway Retail Park, Dundee Rd, Arbroath, DD11 2NQ
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/arbroath-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 15 recorded traces name Arbirlot Road 15, Burnside Drive 15, Cairnie Street 15, Keptie Road 15, Viewfield Road 15, Westway 15, Guthrie Port 14, Fisheracre 13. An older published route list (intensivelessons.co.uk, undated) names 35 roads, used for their names only. In all 8 roads are *confirmed* (two sources) and 27 *likely* (one).

**Start and finish.** On the way out of the ASDA car park at Westway Retail Park, heading for Westway; the drive ends back on it. Start 56.55053, -2.61326; end 56.55041, -2.61347.

## Westway and Viewfield Road (scene `arbroath-route-1`, 3.3 km)

Left on to Westway, right into Arbirlot Road, right down Viewfield Road, on across the Infirmary Brae mini-roundabout, right at the next along Dundee Road, right at the Westway mini-roundabout, and left into the retail park.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: the test centre's way out on to Westway | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Westway into Arbirlot Road | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Pull up on Arbirlot Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Viewfield Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Mini-roundabout, ahead: Viewfield Road at Infirmary Brae | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 7 | Pedestrian crossing (lights): Westway | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix**: emerging left (1), a right turn across oncoming traffic (2), the pull-up and move-off pair (3, 4), a pedestrian stepping out (5), a mini-roundabout (6) and a signal crossing (7). Seven: an eighth does not fit 300 m apart (the owner's decision allows seven). The signal crossing on Dundee Road is left out by the scene builder, because the map splits the road at it. **Not here:** traffic lights at a junction and a large roundabout (the Elliot and Guthrie Port roundabouts are over 1.5 km away, on the far sides of the town) and emerging right.

**Known junctions** (4 of 7): Westway at the retail park (1); Westway at Arbirlot Road (2); Infirmary Brae mini-roundabout (6); Westway crossing (7) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.55113, -2.61163; 2 56.55806, -2.61191; 3 56.55856, -2.60728; 4 56.55856, -2.60723; 5 56.55730, -2.60211; 6 56.55432, -2.59823; 7 56.55047, -2.61070.

### Checker

`node tools/centres/check_route.mjs arbroath-1`: 3.3 km; **63%** on confirmed or likely roads (63% on the roads most used by the traces); 4 of 7 at known junctions; closest two challenges 340 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Westway 949 m, Dundee Road 924 m, Viewfield Road 671 m, Arbirlot Road 452 m, Driving Test Centre 272 m, Infirmary Brae 9 m, Antiquary Place 3 m, Annesley Drive 3 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
