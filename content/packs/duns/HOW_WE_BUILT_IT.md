# How the Duns route was built

Route 1 (23 December 2026, the build-all order, row 239 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Currie Street 10, Bridgend 8, Easter Street 8, Langtongate 5, South Street 5, Main Street 4, Preston Road 3, Station Road 3. An older published route list (intensivelessons.co.uk, undated) names 14 roads, used for their names only. `content/sources/pass2/duns-evidence.json`.

## 2. Choose

Currie Street is on all 10 traces, Bridgend and Easter Street on 8 and Langtongate and South Street on 5: they are joined by Newtown Street and Teindhill Green, on the older list. Winterfield Gardens and The Crescent turn the car round at the east end. 3.5 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py duns.osm 55.77783 -2.34819 1700 2 --patches content/packs/duns/osm-patches.json`, then
`node tools/scenes/build_scene.mjs duns-route-1 "Duns" 55.77783 -2.34148 640 duns.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: The middle of Easter Street through the market place has no name on the map: named so the planner can go through it.

The route files were generated from a short spec (`tools/centres/draft/specs/duns.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
