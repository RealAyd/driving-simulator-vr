# How the Boston route was built

Route 1 (22 December 2026, the build-all order, row 138 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,521 tests) is on Redstone
Road, and all 19 of routepov.com's traces and every free route sheet start and finish there.
`content/sources/pass2/boston-evidence.json`.

## 2. Choose

Spalding Road, Redstone Road and London Road (all 19 traces) make the frame. The loops by Main Ridge East need a turn
straight back at the lights, and those by South Square from John Adams Way put a wheel on the pavement, so the loop
goes through the town centre the way the route sheets do.

## 3. Build

`node tools/scenes/build_scene.mjs boston-route-1 "Boston" 52.97031 -0.03023 1100 <scratch>/boston.osm - - ` on OpenStreetMap data fetched 22 December 2026. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
