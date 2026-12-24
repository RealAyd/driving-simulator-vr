# How the Girvan route was built

Route 1 (23 December 2026, the build-all order, row 224 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 13 recorded traces name Henrietta Street 13, Shallochpark Roundabout 13, Coalpots Road 12, Knockcushan Street 12, Glendoune Street 11, Vicarton Street 11, Old Street 10, Bridge Street 9. `content/sources/pass2/girvan-evidence.json`.

## 2. Choose

Henrietta Street, Glendoune Street, Coalpots Road, Old Street, Bridge Street and Knockcushan Street are six of the eight roads used most. In the traces they are joined by the bypass and the Shallochpark roundabout; here Piedmont Road and The Avenue join them inside the town. Piedmont Road is one way at its west end, which sets the direction. 4.5 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py girvan.osm 55.24131 -4.85812 1700 2`, then
`node tools/scenes/build_scene.mjs girvan-route-1 "Girvan" 55.24131 -4.85812 1100 girvan.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/girvan.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
