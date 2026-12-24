# How the Brecon route was built

Route 1 (23 December 2026, the build-all order, row 189 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Camden Road, Brecon LD3 7RT, with car tests; the trace source gives the same address. 5 traces. `content/sources/pass2/brecon-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Down Camden Road, Watton and Heol Gouesnou, then up The Struet and round the St John's Road streets for a right turn, and back by the Free Street lights.

## 3. Build

`python3 -I tools/centres/fetch_osm.py brecon.osm 51.94647 -3.38417 1500 3 --patches content/packs/brecon/osm-patches.json`, then
`node tools/scenes/build_scene.mjs brecon-route-1 "Brecon" 51.94647 -3.38417 1100 brecon.osm - - 791391004` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 29 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/brecon.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
