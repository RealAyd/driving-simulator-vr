# How the Stirling route was built

Route 1 (22 December 2026, the build-all order, row 142 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,111 tests) is beside St
Ninians Road, and all 15 of routepov.com's traces and every free route sheet start and finish there. The Springkerse
address seen on one page in pass 1 is not the listed one. `content/sources/pass2/stirling-evidence.json`.

## 2. Choose

St Ninians Road (all 15 traces), Newhouse and Randolph Terrace (9 each) both ways, and Wellgreen Road (11), closed by
Lennox Avenue and Williamfield Avenue at the south end and the Wellgreen roundabout at the north (first by Upper Craigs, whose right turn on to Wellgreen is banned). The first loop went by Main
Street and Burghmuir Road: more roundabouts, but 43% on traced roads, under the bar.

## 3. Build

`node tools/scenes/build_scene.mjs stirling-route-1 "Stirling" 56.11055 -3.93952 1550 <scratch>/stirling.osm - - ` on OpenStreetMap data fetched 22 December 2026. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
