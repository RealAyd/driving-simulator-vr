# How the Hawick route was built

Route 1 (23 December 2026, the build-all order, row 214 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 26 recorded traces name Burnfoot Road 24, Appletreehall Road 23, Guthrie Drive 19, Eildon Road 13, Galalaw Road 13, Wilton Hill 13, Henderson Road 10, Stirches Road 9. An older published route list (intensivelessons.co.uk, undated) names 39 roads, used for their names only. `content/sources/pass2/hawick-evidence.json`.

## 2. Choose

Burnfoot Road is on 24 of the 26 traces and Wilton Hill on 13. Mansfield Road and Hamilton Road, on the older list, close the loop by the river. Appletreehall Road, on 23, leaves the town for the country, and Guthrie Drive, on 19, is a side trip in the Burnfoot estate. 4.8 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py hawick.osm 55.43631 -2.76725 1700 2`, then
`node tools/scenes/build_scene.mjs hawick-route-1 "Hawick" 55.43335 -2.77216 1000 hawick.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/hawick.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
