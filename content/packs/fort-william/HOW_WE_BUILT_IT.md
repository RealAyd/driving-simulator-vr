# How the Fort William route was built

Route 1 (23 December 2026, the build-all order, row 219 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 11 recorded traces name An Aird Road 11, An Aird Roundabout 11, Belford Road 11, Macfarlane Way 11, North Road 11, Glenmhor Terrace 10, Middle Street 10, Carmichael Way 9. An older published route list (intensivelessons.co.uk, undated) names 30 roads, used for their names only. `content/sources/pass2/fort-william-evidence.json`.

## 2. Choose

Carmichael Way, the An Aird roundabout, An Aird Road, Belford Road and North Road are five of the eight roads used most. North Road runs out of the town, so the loop comes to it through Inverlochy by Wades Road and Montrose Avenue, both on the older list. Macfarlane Way and Middle Street are one way or lead west, away from it. 3.1 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py fort-william.osm 56.82215 -5.10578 1700 2 --patches content/packs/fort-william/osm-patches.json`, then
`node tools/scenes/build_scene.mjs fort-william-route-1 "Fort William" 56.82215 -5.10414 1000 fort-william.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link: the route planner will not route through an unnamed way under 40 m, so it takes its road's name. Carmichael Way's way off the An Aird roundabout, drawn as one two-way arm (see the other half). Carmichael Way's way on to the An Aird roundabout. Its two halves are mapped oneway=-1, which the scene builder does not read, so cars used either one both ways; the other half is kept as one two-way arm.

The route files were generated from a short spec (`tools/centres/draft/specs/fort-william.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
