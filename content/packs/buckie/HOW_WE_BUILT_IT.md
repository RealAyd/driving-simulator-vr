# How the Buckie route was built

Route 1 (23 December 2026, the build-all order, row 222 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 15 recorded traces name High Street 14, Bridge Place 10, Commercial Road 10, Great Western Road 10, Main Street 10, Station Road 10, Bank Street 9, Gordon Street 9. An older published route list (intensivelessons.co.uk, undated) names 24 roads, used for their names only. `content/sources/pass2/buckie-evidence.json`.

## 2. Choose

High Street is on 14 of 15 traces, more than any other road, and the only one of the eight used most near the fire station: the others are along the coast, 1 to 2 km west and east. The route uses High Street both ways, joined by Cameron Crescent and Steinbeck Road, both on the older list, and by Fairway Road, Work Way and Munro Way. 3.3 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py buckie.osm 57.67316 -2.97252 1700 2`, then
`node tools/scenes/build_scene.mjs buckie-route-1 "Buckie" 57.67136 -2.96916 1000 buckie.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/buckie.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
