# How the Grantown-On-Spey route was built

Route 1 (23 December 2026, the build-all order, row 231 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 9 recorded traces name Woodside Avenue 9, Inverallan Roundabout 7, Speybridge Roundabout 7, Woodlands Terrace 6, High Street 5, Woodlands Crescent 5, Castle Road East 4, Inverallan Road 4. An older published route list (intensivelessons.co.uk, undated) names 10 roads, used for their names only. `content/sources/pass2/grantown-on-spey-evidence.json`.

## 2. Choose

Woodside Avenue is on all 9 traces; Woodlands Terrace, Woodlands Crescent and High Street on 5 or 6. They make most of a loop round the town; Forest Road, Grant Road and Spey Avenue, on the older list, close it. The two roundabouts on the A95 are on 7 traces each, but the roads between them have no names on the map and none in the sources. 2.7 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py grantown-on-spey.osm 57.32705 -3.60932 1700 2`, then
`node tools/scenes/build_scene.mjs grantown-on-spey-route-1 "Grantown-On-Spey" 57.32705 -3.60932 850 grantown-on-spey.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/grantown-on-spey.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
