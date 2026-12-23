# How the Wallasey route was built

Route 1 (23 December 2026, the build-all order, row 194 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives 17c King Street, Wallasey CH44 8AT, with car tests; the trace source gives the same address. 5 traces. `content/sources/pass2/wallasey-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up King Street and Seabank Road, round the estate behind Webster Avenue for a left turn back on to Seabank Road, then down Brighton Street through its lights and crossings, right into Leopold Street and home by Borough Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py wallasey.osm 53.41882 -3.02734 1500 3 --patches content/packs/wallasey/osm-patches.json`, then
`node tools/scenes/build_scene.mjs wallasey-route-1 "Wallasey" 53.41882 -3.02734 1200 wallasey.osm - - 850916278` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 21 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/wallasey.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
