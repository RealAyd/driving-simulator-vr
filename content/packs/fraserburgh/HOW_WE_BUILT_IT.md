# How the Fraserburgh route was built

Route 1 (23 December 2026, the build-all order, row 211 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Office No.7, Business Park South, Harbour Road, Fraserburgh AB43 9TN, with car tests; the trace source gives the same address. 7 traces. `content/sources/pass2/fraserburgh-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Along the harbour front to Broad Street, a turn round Commerce Street and the harbour, then out by Saltoun Place and Gallowhill Road and back through High Street and the Broad Street lights.

## 3. Build

`python3 -I tools/centres/fetch_osm.py fraserburgh.osm 57.69062 -2.00318 1500 3 --patches content/packs/fraserburgh/osm-patches.json`, then
`node tools/scenes/build_scene.mjs fraserburgh-route-1 "Fraserburgh" 57.69062 -2.00318 1200 fraserburgh.osm - - 841304250` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 10 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/fraserburgh.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
