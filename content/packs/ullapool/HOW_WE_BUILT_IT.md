# How the Ullapool route was built

Route 1 (23 December 2026, the build-all order, row 248 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 5 recorded traces name Ladysmith Street 5, Mill Street 5, North Road 5, Castle Terrace 4, Garve Road 4, Riverside Terrace 4, West Argyle Street 4, West Terrace 4. An older published route list (intensivelessons.co.uk, undated) names 15 roads, used for their names only. `content/sources/pass2/ullapool-evidence.json`.

## 2. Choose

Ladysmith Street, Mill Street and North Road are on all 5 traces, and Castle Terrace, Riverside Terrace, West Argyle Street and West Terrace on 4. With Old Moss Road, Shore Street and Quay Street, on the older list, they make one loop round the whole town. 3.4 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py ullapool.osm 57.89881 -5.15918 1700 2`, then
`node tools/scenes/build_scene.mjs ullapool-route-1 "Ullapool" 57.89989 -5.16121 640 ullapool.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/ullapool.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
