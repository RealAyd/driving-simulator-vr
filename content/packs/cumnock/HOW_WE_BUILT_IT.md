# How the Cumnock route was built

Route 1 (23 December 2026, the build-all order, row 198 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Town Hall, 2 Hall Terrace, Cumnock KA18 1DX, with car tests; the trace source gives the same address. 11 traces. `content/sources/pass2/cumnock-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Out by Ayr Road, New Bridge Street and Lugar Street, a second lap by Car Road and Market Lane, then up Auchinleck Road through the lights and back by the Ayr Road mini-roundabout.

## 3. Build

`python3 -I tools/centres/fetch_osm.py cumnock.osm 55.4516 -4.26414 1500 3 --patches content/packs/cumnock/osm-patches.json`, then
`node tools/scenes/build_scene.mjs cumnock-route-1 "Cumnock" 55.4516 -4.26414 1200 cumnock.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 13 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/cumnock.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
