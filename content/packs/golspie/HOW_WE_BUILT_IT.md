# How the Golspie route was built

Route 1 (23 December 2026, the build-all order, row 244 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 8 recorded traces name Back Road 8, Main Street 8, Station Road 8, Golspie Bridge 6, Old Bank Road 6, Backies Road 5, Dunrobin Glen Road 5, Ross Street 5. `content/sources/pass2/golspie-evidence.json`.

## 2. Choose

Back Road, Main Street and Station Road are on all 8 traces and make one loop past the test centre's door. Seaforth Road closes a second, shorter one, which gives the last junction. Golspie Bridge, Backies Road and Dunrobin Glen Road leave the town. 3.4 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py golspie.osm 57.97297 -3.98372 1700 2`, then
`node tools/scenes/build_scene.mjs golspie-route-1 "Golspie" 57.97405 -3.9761 620 golspie.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/golspie.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
