# How the Arbroath route was built

Route 1 (23 December 2026, the build-all order, row 220 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 15 recorded traces name Arbirlot Road 15, Burnside Drive 15, Cairnie Street 15, Keptie Road 15, Viewfield Road 15, Westway 15, Guthrie Port 14, Fisheracre 13. An older published route list (intensivelessons.co.uk, undated) names 35 roads, used for their names only. `content/sources/pass2/arbroath-evidence.json`.

## 2. Choose

Westway, Arbirlot Road and Viewfield Road are on all 15 traces and join end to end; Dundee Road closes the loop. Keptie Road, Burnside Drive, Cairnie Street, Guthrie Port and Fisheracre lead on into the middle of the town and would make it over 6 km. 3.3 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py arbroath.osm 56.55026 -2.6126 1700 2 --patches content/packs/arbroath/osm-patches.json`, then
`node tools/scenes/build_scene.mjs arbroath-route-1 "Arbroath" 56.55475 -2.60934 1100 arbroath.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: The test centre's way in has no name on the map: named so the planner can turn into it (the owner's decision, 21 November 2026).

The route files were generated from a short spec (`tools/centres/draft/specs/arbroath.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
