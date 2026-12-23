# Dundee decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 106) from the Dundee test centre,
Block 23B, Kilspindie Place, Dunsinane Industrial Estate, Dundee DD2 3QH (gov.uk's centre finder, read 22 December
2026). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/dundee-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 35 recorded traces (Dunsinane Avenue 34, King's Cross Road 33,
Kilspindie Road 30, Kingsway West 29, Coupar Angus Road 27, Harefield Road 22, Carlunie Road and Kilspindie Street 19).
So every road is *likely*, none *confirmed*.

## Dunsinane Avenue and Harefield Road (scene `dundee-route-1`, 3.9 km)

Left out of Kilspindie Place on to Kilspindie Road, right on to Dunsinane Avenue, right on to King's Cross Road, right
at the Harefield Road lights, west along Harefield Road, round the junction on to Coupar Angus Road, north to the
roundabout, right on to Dunsinane Avenue, right into Carlunie Road, left into Kilspindie Street, left on to Kilspindie
Road and left into Kilspindie Place. It ends at the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left: Kilspindie Place on to Kilspindie Road | A white car from the right | Look right, signal left, give way; look right and left, go |
| 2 | Emerging right: Dunsinane Avenue on to King's Cross Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Traffic lights, right turn: King's Cross Road on to Harefield Road | The lights, red then green | Mirrors, signal right; wait at the red; look right and left, go on the green |
| 4 | Pedestrian crossing: the signal crossing on Harefield Road | A pedestrian crossing on the red | Interior mirror, slow; wait; check both ways, go |
| 5 | Roundabout, turn right (second exit): Coupar Angus Road on to Dunsinane Avenue | A red car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Pull up on Dunsinane Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Dunsinane Avenue into Carlunie Road | A grey car coming along Dunsinane Avenue | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (2), traffic lights (3), a pedestrian crossing (4), a roundabout (5), the
pull-up and move-off pair (6, 7) and a right turn across oncoming traffic (8). **Not here: a mini-roundabout**: the
scene's only one is on a private service road off King's Cross Road, not on a traced road.

**Known junctions** (5 of 8, all *our reading*: places where traced roads meet): the centre's way out on to Kilspindie
Road (1), Dunsinane Avenue's end on King's Cross Road (2), the King's Cross Road and Harefield Road lights (3), the
Coupar Angus Road and Dunsinane Avenue roundabout (5), and Carlunie Road's end on Dunsinane Avenue (8).

**Driven through without a challenge**: the small roundabout on Harefield Road west of the lights (150 m after
challenge 3, inside the 300 m spacing), the second signal crossing on Harefield Road, the one-way junction where
Harefield Road meets Coupar Angus Road and Liff Road, and the signal crossings on Coupar Angus Road and Dunsinane
Avenue.

### Checker

`node tools/centres/check_route.mjs dundee-1`: 3.9 km; **95%** on likely roads (Dunsinane Avenue 918 m, Coupar Angus
Road 792 m, Harefield Road 754 m, King's Cross Road 594 m, Kilspindie Road 420 m, Carlunie Road 147 m, Kilspindie
Street 112 m; Kilspindie Place, the centre's own road, is the rest); 5 of 8 at known junctions; spacing met (closest
304 m, the pull-up and move-off pair aside). All rules met, the new review checks included.

### Drive

`ROUTES=dundee-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (22 December 2026, with the
engine's roundabout lane fix merged).

**What held it back.** The roundabout where Coupar Angus Road meets Dunsinane Avenue (challenge 5) is a small one, 9 m
to the middle of its carriageway, with bollards on its splitters. Before the lane fix the car's middle crossed the
pavement's corner on the way off, for 0.2 s in every drive, and no shift of the line cleared both the corner and the
bollard. With the fix it stays on the road.

**In the route.** The Harefield Road lights are mapped as one set with the crossing on the way out of the junction, so
the whole set is held (`lightsAll`). The stops at the lights and at the signal crossing are 6 m before the stop line,
where the car stops for a red light by itself. The line is eased 0.4 m left past the bollard on the way in to the
roundabout, and 0.5 m right round the tight left turn at (25, -204) in the scene.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Put right: the car's line out of the Dunsinane Avenue roundabout, off the pavement; and Dryburgh Gardens' junction with Coupar
Angus Road is kept clear of background traffic as the car passes (one turned across it).
