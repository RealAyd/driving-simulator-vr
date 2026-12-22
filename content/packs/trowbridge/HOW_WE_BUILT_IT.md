# How the Trowbridge route was built

Route 1 (22 December 2026, the build-all order, row 170 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Longfield Community Centre, Weavers Drive, Trowbridge BA14 7DZ; DVSA's position agrees. routepov.com has 10 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/trowbridge-evidence.json`.

## 2. Choose

The centre is on an estate about 700 m from the nearest traced road (County Way). The traced roads make a ring round the town: County Way, The Halve, Union Street, Church Street, Wicker Hill and Stallard Street.

## 3. Build

`node tools/scenes/build_scene.mjs trowbridge-route-1 "Trowbridge test centre" 51.31794 -2.20727 900 <osm> 51.3139,-2.20224 51.31405,-2.20285`
on OpenStreetMap data fetched 22 December 2026. Three metres of the one-way system (way 238802574) have no name between two pieces of Longfield Road: named the same, since the planner does not turn on to a short road with no name (`osm-patches.json`). Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
