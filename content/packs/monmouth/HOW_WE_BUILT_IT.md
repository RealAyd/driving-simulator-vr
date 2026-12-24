# How the Monmouth route was built

Route 1 (23 December 2026, the build-all order, row 191 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Old Dixton Road, Monmouth NP25 3DP, with car tests; the trace source gives the same address. 14 traces. `content/sources/pass2/monmouth-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Round by Dixton Road and the A40 roundabout, back through the town by Priory Street and Monnow Street, over the river and home by Rockfield and Osbaston, so that the loop meets the Monnow Street and Rockfield crossings.

## 3. Build

`python3 -I tools/centres/fetch_osm.py monmouth.osm 51.81364 -2.70981 1500 3 --patches content/packs/monmouth/osm-patches.json`, then
`node tools/scenes/build_scene.mjs monmouth-route-1 "Monmouth" 51.81364 -2.70981 1200 monmouth.osm - - 155366582,413688438` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 65 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/monmouth.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
