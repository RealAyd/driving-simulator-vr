# How the Dorchester route was built

Route 1 (22 December 2026, the build-all order, row 137 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position
(content/centres/test-centres.json, 4,561 tests) is beside it, and routepov.com's traces start here. The free route
sheets on drivingtesttips.biz start from an older site (Athelstan Road, east of the town).
`content/sources/pass2/dorchester-evidence.json`.

## 2. Choose

Bridport Road (all 30 traces) both ways with Peverell Avenue West (28) and Damers Road (16), closed by the streets the
older route sheets use. The Dorchester Bypass, Monkey's Jump, London Road and the High Streets are further out. The
Queen Mother Square roundabout has only two arms on the map, so nobody comes from the right there: no challenge.

## 3. Build

`node tools/scenes/build_scene.mjs dorchester-route-1 "Dorchester" 50.71315 -2.4713 1550 <scratch>/dorchester.osm - - 416716195,203037305` on OpenStreetMap data fetched 22 December 2026, with the fixes in `osm-patches.json`. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
