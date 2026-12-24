# How the Alnwick route was built

Route 1 (23 December 2026, the build-all order, row 196 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Roxburgh House, Green Batt, Alnwick NE66 1JX, with car tests; the trace source gives the same address. 13 traces. `content/sources/pass2/alnwick-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. By Hotspur Street and Bondgate Without to the Alnmouth Road roundabout, round West Acres and back through the roundabout, then the town by Bondgate Within, Market Street and Clayport Street with their crossings.

## 3. Build

`python3 -I tools/centres/fetch_osm.py alnwick.osm 55.41181 -1.70541 1500 3 --patches content/packs/alnwick/osm-patches.json`, then
`node tools/scenes/build_scene.mjs alnwick-route-1 "Alnwick" 55.41181 -1.70541 1200 alnwick.osm - - 129694930` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 18 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/alnwick.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
