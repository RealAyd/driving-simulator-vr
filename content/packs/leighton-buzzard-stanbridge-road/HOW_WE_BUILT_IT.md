# How the Leighton Buzzard (Stanbridge Road) route was built

Route 1 (22 December 2026, the build-all order, row 71 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give Leighton Road, Stanbridge, LU7 4QG; DVSA's position is by Commerce
Way, the estate road off Leighton Road (7,529 tests). routepov.com's 5 traces are the one source, so every road is
likely, and the evidence is thin. `content/sources/pass2/leighton-buzzard-stanbridge-road-evidence.json`.

## 2. Choose

Leighton Road and Stanbridge Road are the traced roads within reach. A loop north by Fraserfields Way and Hockliffe
Road is about 46% on traced roads, under the bar; east, Leighton Road runs 1.2 km to the Billington Road fork with
nothing to turn round on. West, Stanbridge Road has Lywood Road and Weston Avenue, a triangle of side streets to turn
round on, which makes an out-and-back route 67% on traced roads.

## 3. Build

`node tools/scenes/build_scene.mjs leighton-buzzard-stanbridge-road-route-1 ...` on OpenStreetMap data fetched 22
December 2026 (`fetch_osm.py`, 3 x 3 tiles round 51.91183, -0.63085, half 1400 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
