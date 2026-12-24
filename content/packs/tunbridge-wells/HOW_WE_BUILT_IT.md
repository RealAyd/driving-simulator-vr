# How the Tunbridge Wells route was built

Route 1 (22 December 2026, the build-all order, row 129 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives 8 Upper Grosvenor Road, TN1 2ES; DVSA's position (4,887 tests) is there, where Upper
Grosvenor Road meets the town's one-way system. routepov.com has 30 traces and lists the eight roads used most. One
source, so every road is likely. `content/sources/pass2/tunbridge-wells-evidence.json`.

## 2. Choose

The traced roads near the centre are Upper Grosvenor Road, the one-way system (Meadow Road, Goods Station Road,
Grosvenor Road) and Goods Station Road north-east of it. London Road, Mount Pleasant Road and Pembury Road are 500 m
to 1.5 km south; North Farm Road is outside the scene. A loop up Upper Grosvenor Road, over Grosvenor Bridge and back
down Goods Station Road is 2.1 km and 60% on traced roads, but too short for eight challenges 300 m apart (seven fit).
Carried on from the one-way system along Grosvenor Road, St John's Road, Woodbury Park Road and Park Road it is 3.1 km
and 53%, with the Grosvenor Road mini-roundabout. That is the route.

## 3. Build

`node tools/scenes/build_scene.mjs tunbridge-wells-route-1 "Tunbridge Wells test centre" 51.1385 0.2660 1000 <osm> 51.1366,0.2643 51.1375,0.2652`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 51.1385, 0.2660, half 1000 m). No
map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the
planned way: stop lines and crossings from the scene, the lights challenges stopped 6 m before the line, road users'
ways planned on the scene's lanes and timed 2.6 to 3.1 s from the learner's way (EXAMINER-RULES section 4).

## 4. Check and drive

See `ROUTES.md`.
