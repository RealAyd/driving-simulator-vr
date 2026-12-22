# How the Dundee route was built

Route 1 (22 December 2026, the build-all order, row 106 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder (read 22 December 2026) lists Dundee at Block 23B, Kilspindie Place, Dunsinane Industrial
Estate, DD2 3QH; DVSA's position is beside Kilspindie Place (5,851 tests); routepov.com gives the same address, and 34
of its 35 traces start and finish there. One source names roads, so every road is likely.
`content/sources/pass2/dundee-evidence.json`.

## 2. Choose

A loop round the estate on the roads the traces use most: Kilspindie Road and Dunsinane Avenue out to King's Cross
Road, down to the Harefield Road lights, west along Harefield Road, north up Coupar Angus Road to its roundabout with
Dunsinane Avenue, and back by Dunsinane Avenue, Carlunie Road, Kilspindie Street and Kilspindie Road. Kingsway West
(the A90, 29 of 35) is left out: a 40 and 50 mph dual carriageway with grade-separated junctions, no place for eight
decisions on a short loop. The map's Kilspindie Road stops short of Coupar Angus Road (a stub at each end, no way
through), so the way back from Coupar Angus Road is by the roundabout.

The right turn across oncoming traffic is into Carlunie Road, not Kilspindie Road: at Kilspindie Road a car parked on
the far side of Dunsinane Avenue stands where the car would wait, so oncoming traffic moves out towards it there.

## 3. Build

`node tools/scenes/build_scene.mjs dundee-route-1 "Dundee" 56.477312 -3.009765 740 <osm> 56.478741,-3.006756 56.478696,-3.005812`
on OpenStreetMap data fetched 22 December 2026 (`tools/centres/fetch_osm.py`, no map fixes needed).

## 4. Check and drive

See `ROUTES.md`: the checker's rules are met; the drive test fails at the way off the Coupar Angus Road roundabout, so
the route is unlisted.
