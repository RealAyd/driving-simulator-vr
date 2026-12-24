# How the Wick route was built

Route 1 (23 December 2026, the build-all order, row 226 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 14 recorded traces name Bridge Street 12, George Street 12, North Road 12, Ackergill Street 8, Cliff Road 8, Wick Airport Road 8, Church Street 7, Francis Street 7. An older published route list (intensivelessons.co.uk, undated) names 50 roads, used for their names only. `content/sources/pass2/wick-evidence.json`.

## 2. Choose

North Road, George Street, Bridge Street, Cliff Road, Church Street, Ackergill Street and Wick Airport Road are seven of the eight roads used most, and join up. Ackergill Street is one way northbound in part, which sets the direction. The turn round by Thurso Street, Bankhead and Station Road, on the older list, adds the second set of lights and the mini-roundabout. 3.3 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py wick.osm 58.45032 -3.08987 1700 2`, then
`node tools/scenes/build_scene.mjs wick-route-1 "Wick" 58.44403 -3.08987 900 wick.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/wick.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
