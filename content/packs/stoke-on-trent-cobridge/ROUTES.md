# Stoke-On-Trent (Cobridge) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 94) from the Stoke-On-Trent (Cobridge)
test centre, 8 Elder Road, Cobridge, Stoke-On-Trent ST6 2HE (checked on gov.uk's Find a driving test centre, 22
December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/stoke-on-trent-cobridge-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces from 8 Elder Road (Elder Road 15, Leek New
Road and Waterloo Road 14, Potteries Way and Sandbach Road 13, Nile Street 10, Ashburton Street and Hanley Road 9; the
page was last updated 6 January 2025). So every road is *likely*, none *confirmed*. fskdriving.co.uk and YouTube were
not read in this pass.

## Elder Road, Waterloo Road and Nile Street (scene `stoke-on-trent-cobridge-route-1`, 2.3 km)

South down Elder Road to the lights, right on to Waterloo Road, north-west along it towards Burslem, right into
Auckland Street, right on to Nile Street and right again into Elder Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Elder Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Traffic lights, right turn: Elder Road at Waterloo Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 4 | Signal crossing: Waterloo Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 5 | Pedestrian stepping out: Waterloo Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pedestrian stepping out: Waterloo Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Auckland Street on to Nile Street | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Nile Street into Elder Road | A blue car oncoming | Mirrors, signal right; wait; check the side road, turn |

**The mix**: the pull-up and move-off pair (1, 2), lights with a right turn (3), a signal crossing (4), pedestrians
stepping out (5, 6), emerging right (7) and a right turn across oncoming traffic (8). **Not here: a roundabout, a
mini-roundabout and emerging left**: the scene has no mini-roundabout, the nearest roundabouts are in Burslem and on
Leek New Road beyond the loop, and every give way on this loop is a right turn.

**Known junctions** (2 of 8): Elder Road's lights on Waterloo Road (3) and Nile Street at Elder Road (8), each where
two traced roads meet (*our reading*).

**Start and finish.** Leaves from Elder Road by the centre (149, -151 in the scene) heading south; ends on Elder Road
about 55 m north of the centre, coming down from Nile Street. It is not run on past the centre: the last 60 m would
then be driven twice, which the route checker cannot follow.

### Checker

`node tools/centres/check_route.mjs stoke-on-trent-cobridge-1`: 2.3 km; **91%** on likely roads (Waterloo Road 1,023
m, Elder Road 801 m, Nile Street 306 m); 2 of 8 at known junctions; spacing met (closest 303 m, the pull-up and
move-off pair aside); the review checks pass. All rules met.

### Drive

`ROUTES=stoke-on-trent-cobridge-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6
of 6** (run after the last change). **Listed.**

Fixed on the way (in the route): the pull-up moved 30 m back, clear of a car parked on the far kerb, and then 8 m on, 14 m clear of Elm
Street.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
