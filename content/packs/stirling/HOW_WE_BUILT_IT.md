# How the Stirling route was built

Route 1 (22 December 2026, the build-all order, row 142 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,111 tests) is beside St
Ninians Road, and all 15 of routepov.com's traces and every free route sheet start and finish there. The Springkerse
address seen on one page in pass 1 is not the listed one. `content/sources/pass2/stirling-evidence.json`.

## 2. Choose

St Ninians Road (all 15 traces), Newhouse, Randolph Terrace, Wellgreen (9 each), Wellgreen Road (11) and Main Street
(8) are all on it, joined by Burghmuir Road from the route sheets. The Craigs Roundabout has lanes marked in a spiral
on the road; the challenge there takes the first exit from the left-hand lane, which is right either way.

## 3. Build

`node tools/scenes/build_scene.mjs stirling-route-1 "Stirling" 56.11055 -3.93952 1550 <scratch>/stirling.osm - - ` on OpenStreetMap data fetched 22 December 2026. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
