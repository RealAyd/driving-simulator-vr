# Southend-on-Sea decision route

**Unlisted (no button): drive 2 of 6.** The right-answers drive comes to every pause as depicted, but leaving the East
Street and Sutton Road roundabout by Sutton Road north the car touches the bollard at the end of the splitter island
(the engine's roundabout lane path: a fix is on another branch). To be driven again once that is in.

One "Decisions only" practice route (the build-all order, 22 December 2026, row 131) from the Southend-on-Sea test
centre, The Tickfield Centre, Tickfield Industrial Estate, Tickfield Avenue, Southend-on-Sea SS2 6LL (gov.uk's centre
finder, read 22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/southend-on-sea-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 10 recorded traces (few). Its page lists only the eight roads used
most (East Street 10, Eastern Avenue 9, London Road 9, Sutton Road 9, Tickfield Avenue 8, Victoria Avenue 8, Queensway
7, Priory Crescent 6). Every road is *likely*, none *confirmed*.

## East Street and Priory Crescent (scene `southend-on-sea-route-1`, 2.9 km)

North-east along Tickfield Avenue, right on to East Street, left at the roundabout up Sutton Road, left at the Eastern
Avenue roundabout, west along Eastern Avenue, down Priory Crescent, left at the lights down Victoria Avenue, left at
the lights into East Street, right into Tickfield Avenue and back to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Tickfield Avenue on to East Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Roundabout, left turn: East Street on to Sutton Road | A grey car coming round from Sutton Road | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Zebra crossing: Sutton Road, before the Eastern Avenue roundabout | A pedestrian on the zebra | Slow, stop at the line; go once across |
| 4 | Pull up on Priory Crescent | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 5 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 6 | Traffic lights, left turn: Priory Crescent on to Victoria Avenue | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 7 | Traffic lights, left turn: Victoria Avenue into East Street | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 8 | Right turn across oncoming traffic: East Street into Tickfield Avenue | A grey car coming the other way | Mirrors, signal right; wait; look into the road, turn |

**The mix**: emerging right (1), a roundabout (2), a zebra (3), the pull-up and move-off pair (4, 5), lights (6, 7), a
right turn across traffic (8). **Not here: a mini-roundabout and emerging left**: the scene has no mini-roundabout, and
the loop's give ways are a right turn and a roundabout.

**Known junctions** (6 of 8): Tickfield Avenue and East Street (1, 8), the East Street and Sutton Road roundabout (2),
the Sutton Road and Eastern Avenue roundabout (3, the zebra on its approach), the Priory Crescent and Victoria Avenue
lights (6), the Victoria Avenue and East Street lights (7): where two traced roads meet (*our reading*).

**The end.** The route ends at Tickfield Avenue's junction with Crowborough Road, about 30 m from the centre.

**Driven twice.** Tickfield Avenue between the centre and East Street (190 m) is driven out and back, in opposite
lanes. No challenge is on the way back.

### Checker

`node tools/centres/check_route.mjs southend-on-sea-1`: 2.9 km; **96%** on likely roads (East Street 684 m, Priory
Crescent 546 m, Eastern Avenue 463 m, Tickfield Avenue 418 m, Sutton Road 374 m, Victoria Avenue 301 m); 6 of 8 at
known junctions; spacing met (closest 309 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=southend-on-sea-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6**
(the authoring rules and the planned way pass). Every drive touches the splitter bollard on Sutton Road leaving the
East Street roundabout (276.8, -84.3); in one of the traffic drives the cyclist also came past the car too close at the
pull-up on Priory Crescent (to look at when it is driven again). **Unlisted.**

Tried (and taken out): moving the way 0.15 to 0.6 m to the left through that exit (`shifts`): the car then puts a
wheel on the pavement on the other side, so the exit as built is narrower than the car's way needs. Other loops: the
planner cannot turn right from Victoria Avenue into Priory Crescent (it goes round by Cuckoo Corner, 5.5 km), and a
loop by St Benet's Road is 3.7 km with three roundabouts.
