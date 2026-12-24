# How the High Wycombe route was built

Route 1 (22 December 2026, the build-all order, row 144 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (3,891 tests) is by John
Hall Way at the Handy Cross roundabout, on all 20 of routepov.com's traces. The free route sheets on
drivingtesttips.biz start from an older site (Wellington Road, about 1.5 km north), and the other addresses seen in
pass 1 are not the listed one. `content/sources/pass2/high-wycombe-evidence.json`.

## 2. Choose

John Hall Way (all 20 traces), Marlow Road (13) and Marlow Hill (14), joined by Cressex Road from the route sheets.
The loops by the Cressex Road and John Hall Way roundabout hit a splitter bollard there (the known lane-path limit),
so this one goes by Cressex Link. The Handy Cross roundabout is left out (see where the route ends, in ROUTES.md).

## 3. Build

`node tools/scenes/build_scene.mjs high-wycombe-route-1 "High Wycombe" 51.61325 -0.77071 900 <scratch>/high-wycombe.osm - - ` on OpenStreetMap data fetched 22 December 2026. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
