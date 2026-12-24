# How the Huntly route was built

Route 1 (23 December 2026, the build-all order, row 225 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 11 recorded traces name George V Avenue 11, Depot Road 10, Deveron Road 9, Aberdeen Road 8, Bogie Street 7, Market Street 7, Bridge of Gibston 6, Meadow Bridge 5. An older published route list (intensivelessons.co.uk, undated) names 22 roads, used for their names only. `content/sources/pass2/huntly-evidence.json`.

## 2. Choose

George V Avenue is on all 11 traces, Depot Road on 10, Deveron Road on 9 and Market Street on 7. Bogie Street and Aberdeen Road lead out to the east, and Deveron Road on to the A96. King Street, Steven Road, Mitchell Avenue and Scott Drive, all on the older list, join them in the town. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py huntly.osm 57.44489 -2.79466 1700 2`, then
`node tools/scenes/build_scene.mjs huntly-route-1 "Huntly" 57.44489 -2.79466 900 huntly.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/huntly.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
