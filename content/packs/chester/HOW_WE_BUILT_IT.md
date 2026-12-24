# How the Chester route was built

Route 1 (22 December 2026, the build-all order, row 61 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) and Horsforth routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Chester Gates, Dunkirk (8,026 tests, CH1 6LT); routepov.com gives Unit 16, Telford Court,
Dunkirk Trading Estate, Chester Gates, and all 18 of its traces (updated 21 July 2026) use Chester Gates, Dunkirk Way
and the Dunkirk Roundabout. No sign of a move. One source, so every road is likely.
`content/sources/pass2/chester-evidence.json`.

## 2. Choose

Chester Gates is a loop off Dunkirk Way (the A5117, 50 and 60 mph, no footways), closed to traffic at its far end
(Bridle Lane meets it by a footpath only), so every route leaves and comes back by the Chester Gates lights. The one
loop of a fair length on local roads: Dunkirk Way south-west through the Dunkirk Roundabout, round Powey Lane, and back.
Parkgate Road, Capenhurst Lane, Chester Road and Townfield Lane are 1.5 km and more out. The drive starts 300 m round
Chester Gates from the centre's site, so the pedestrian on Chester Gates and the lights are 300 m apart.

## 3. Build

`node tools/scenes/build_scene.mjs chester-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
4 x 4 tiles round 53.24675, -2.93282, half 1400). No map fixes. The pull-up is 75 m past a car the scene parks on Powey
Lane: closer, the pull-in ran the planned way within a car's width of it. The grey car the right turn into Powey Lane
waits for drives the car's own lane north-east along Dunkirk Way (a lane planned from further back turned into Powey
Lane itself).

## 4. Check and drive

See `ROUTES.md`.
