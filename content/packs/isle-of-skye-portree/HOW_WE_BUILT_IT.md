# How the Isle of Skye (Portree) route was built

Route 1 (23 December 2026, the build-all order, row 238 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 15 recorded traces name Bridge Road 15, Dunvegan Road 15, Home Farm Road 15, Ionad na Liseagaraidh 15, Woodpark Road 15, Rathad nan Ciobairean 14, Blaven Road 13, Struan Road 13. `content/sources/pass2/isle-of-skye-portree-evidence.json`.

## 2. Choose

Dunvegan Road, Woodpark Road, Home Farm Road and Bridge Road are on all 15 traces and Rathad nan Ciobairean on 14: together they are one loop round the town. Struan Road, on 13, leaves the town to the west. Driven clockwise so that the roundabout and the lights are right turns with traffic to wait for. 3.2 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py isle-of-skye-portree.osm 57.41987 -6.21017 1700 2 --patches content/packs/isle-of-skye-portree/osm-patches.json`, then
`node tools/scenes/build_scene.mjs isle-of-skye-portree-route-1 "Isle of Skye (Portree)" 57.41641 -6.20316 720 isle-of-skye-portree.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: The map has no island here; the one the engine makes up by rule stood where the car's way goes. The road is named by its number so the planner can turn on to it from the test centre.

The route files were generated from a short spec (`tools/centres/draft/specs/isle-of-skye-portree.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
