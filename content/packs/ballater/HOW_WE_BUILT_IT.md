# How the Ballater route was built

Route 1 (23 December 2026, the build-all order, row 233 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 15 recorded traces name Pass of Ballater 13, Braemar Road 12, Bridge Street 11, Braichlie Road 10, Craigview Road 10, South Deeside Road 10, Hawthorn Place 9, Salisbury Road 8. An older published route list (intensivelessons.co.uk, undated) names 21 roads, used for their names only. `content/sources/pass2/ballater-evidence.json`.

## 2. Choose

Bridge Street, Braemar Road, Braichlie Road, Craigview Road and Hawthorn Place are five of the eight roads used most, and Tullich Road, Queen's Road, Invercauld Road and Victoria Road are on the older list: they make a loop all round the village. The Pass of Ballater, on 13 of 15 traces, and South Deeside Road are country roads outside it. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py ballater.osm 57.04555 -3.04124 1700 2 --patches content/packs/ballater/osm-patches.json`, then
`node tools/scenes/build_scene.mjs ballater-route-1 "Ballater" 57.04555 -3.04124 750 ballater.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Bridge Street).

The route files were generated from a short spec (`tools/centres/draft/specs/ballater.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
