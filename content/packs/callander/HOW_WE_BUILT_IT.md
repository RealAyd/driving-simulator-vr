# How the Callander route was built

Route 1 (23 December 2026, the build-all order, row 237 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 8 recorded traces name Lubnaig Drive 8, Main Street 6, Bridge of Teith 4, Bridge Street 4, Stirling Road 4, Balkerach Street 2, Cuthil Brae 2, Ballinton Road 1. `content/sources/pass2/callander-evidence.json`.

## 2. Choose

Main Street, Bridge Street and Stirling Road are three of the eight roads used most and make one line through the town. Glen Gardens, Livingstone Avenue and Murdiston Avenue turn the drive round at the east end, so it uses Main Street both ways. Lubnaig Drive, on all 8 traces, is a dead end 700 m south. The traces themselves are long, 15 to 19 miles, mostly on country roads. 2.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py callander.osm 56.24136 -4.21777 1700 2`, then
`node tools/scenes/build_scene.mjs callander-route-1 "Callander" 56.24298 -4.20888 900 callander.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/callander.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
