# Lerwick decision route

**Evidence weak: 59% of the length is on traced roads (under 60%), from one source with 8 traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 213) from the Lerwick test centre, Isleburgh House, King Harald Street, Lerwick, ZE1 0DJ
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/lerwick-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 8 recorded traces name North Road 8, Scalloway Road 8, South Road 8, Gremista Road 7, Holmsgarth Road 7, King Harald Street 7, Blackhill Industrial Estate 6, Church Road 5. In all 0 roads are *confirmed* (two sources) and 7 *likely* (one).

**Start and finish.** Isleburgh House has no car park way in of its own on the map that a turn can be made from, so the drive starts and ends at the kerb of King Harald Street outside it, heading south. Start 60.15364, -1.14894; end 60.15366, -1.14892.

## South Road and Clickimin Loch (scene `lerwick-route-1`, 2.9 km)

South on King Harald Street, right on to Scalloway Road and on along South Road, the third exit at the Sea Road roundabout on to South Lochside, on along North Lochside, the third exit at the North Loch Drive roundabout, right at the next roundabout on to North Road, and right into King Harald Street, back to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: King Harald Street on to Scalloway Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): South Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Roundabout, right: South Road at the Sea Road roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Pull up on South Lochside | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian crossing (lights): North Lochside | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Roundabout, ahead (third exit): North Lochside at the North Loch Drive roundabout | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Right turn across oncoming traffic: North Road into King Harald Street | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1), two signal crossings (2, 6), two roundabouts (3, 7), the pull-up and move-off pair (4, 5) and a right turn across oncoming traffic (8). **Not here:** traffic lights at a junction (Lerwick has none), a mini-roundabout (the ones at the Market Cross and Church Road are in the one-way streets by the harbour, off this loop) and emerging left.

**Known junctions** (4 of 8): King Harald Street at Scalloway Road (1); South Road crossing by Cairnfield Road (2); Sea Road roundabout (3); North Road at King Harald Street (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 60.15195, -1.14810; 2 60.15084, -1.15390; 3 60.14898, -1.16007; 4 60.15004, -1.15971; 5 60.15006, -1.15970; 6 60.15338, -1.16045; 7 60.15635, -1.15941; 8 60.15706, -1.15151.

### Checker

`node tools/centres/check_route.mjs lerwick-1`: 2.9 km; **59%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 302 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: King Harald Street 588 m, North Lochside 560 m, South Road 533 m, South Lochside 487 m, North Road 346 m, Scalloway Road 225 m, a970-23469944 32 m, a970-1124866414 30 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

Fixed on the way: the car's line moved 0.6 m to the right at the way off the Sea Road roundabout, where it touched the pavement.

New examiner sentences without a voice clip: none.
