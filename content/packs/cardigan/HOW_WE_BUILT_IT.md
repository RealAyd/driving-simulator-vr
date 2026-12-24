# How the Cardigan route was built

Route 1 (23 December 2026, the build-all order, row 193 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Crown Buildings, Napier Street, Cardigan SA43 1ED, with car tests; the trace source gives the same address. 32 traces. `content/sources/pass2/cardigan-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up through the estate to Aberystwyth Road, right at the lights to the bypass roundabout, over Pont-y-Cleifion and through the town by North Road, with a right turn into Ger-y-Meini.

## 3. Build

`python3 -I tools/centres/fetch_osm.py cardigan.osm 52.08549 -4.65839 1500 3 --patches content/packs/cardigan/osm-patches.json`, then
`node tools/scenes/build_scene.mjs cardigan-route-1 "Cardigan" 52.08549 -4.65839 1100 cardigan.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 31 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/cardigan.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
