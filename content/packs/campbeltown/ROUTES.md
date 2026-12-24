# Campbeltown decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 242) from the Campbeltown test centre, Crown Buildings, Hall Street, Campbeltown, PA28 6BU
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/campbeltown-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Witchburn Road 9, Kinloch Road 8, Dalaruan Street 7, Esplanade 7, High Street 7, Kilkerran Road 7, Millknowe Road 7, Hall Street 6. An older published route list (intensivelessons.co.uk, undated) names 29 roads, used for their names only. In all 8 roads are *confirmed* (two sources) and 21 *likely* (one).

**Start and finish.** On Kilkerran Road by the shore, 600 m south-east of the test centre, heading for the harbour; the drive ends on Main Street, 200 m from the centre. Start 55.42058, -5.59882; end 55.42363, -5.60597.

## Esplanade and Millknowe Road (scene `campbeltown-route-1`, 3.0 km)

In along Kilkerran Road, right into New Quay Street, left at the mini-roundabout along Hall Street, right at the Old Quay Head roundabout into Kinloch Road, right along the Esplanade and Prince's Street, left along High Street and Dalaruan Street, left down Millknowe Road, left along Aqualibrium Avenue and Kinloch Road, and the second exit at the Old Quay Head roundabout into Main Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Kilkerran Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: Kinloch Road into Esplanade | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging left: Prince's Street on to High Street | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pedestrian stepping out: Dalaruan Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging left: Dalaruan Street on to Millknowe Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Millknowe Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, ahead: Kinloch Road at the Old Quay Head roundabout | A red car from the right | Interior mirror, no signal; look right, give way; look right, go |

**The mix**: the pull-up and move-off pair (1, 2), a right turn across oncoming traffic (3), emerging left (4, 6), pedestrians stepping out (5, 7) and a roundabout (8). **Not here:** traffic lights at a junction (the town has none), the mini-roundabout at New Quay Street as a challenge (driven over; no traffic can come from its right but from the pier) and the signal crossing on Main Street (driven over, 90 m after the last challenge).

**Known junctions** (4 of 8): Kinloch Road at the Esplanade (3); Prince's Street at High Street (4); Dalaruan Street at Millknowe Road (6); Kinloch Road at the Esplanade (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.42154, -5.60012; 2 55.42157, -5.60014; 3 55.42548, -5.60446; 4 55.42932, -5.60280; 5 55.43018, -5.60669; 6 55.43144, -5.61166; 7 55.42811, -5.61003; 8 55.42498, -5.60356.

### Checker

`node tools/centres/check_route.mjs campbeltown-1`: 3.0 km; **91%** on confirmed or likely roads (77% on the roads most used by the traces); 4 of 8 at known junctions; closest two challenges 306 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Millknowe Road 560 m, Dalaruan Street 453 m, Kinloch Road 378 m, Kilkerran Road 299 m, Esplanade 256 m, Hall Street 241 m, Main Street 195 m, Prince's Street 186 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
