# How the Castle Douglas route was built

Route 1 (23 December 2026, the build-all order, row 209 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Carlingwark Cottage, Carlingwark Arc, Buchan Street, Castle Douglas DG7 1TH, with car tests; the trace source gives the same address. 19 traces. `content/sources/pass2/castle-douglas-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Out by the C3s back to the Buchan Brig road, then the one-way streets of the centre (King Street, St Andrew Street, Queen Street) and back. The loop is short on choice: only six met the rules.

## 3. Build

`python3 -I tools/centres/fetch_osm.py castle-douglas.osm 54.93145 -3.936 1500 3 --patches content/packs/castle-douglas/osm-patches.json`, then
`node tools/scenes/build_scene.mjs castle-douglas-route-1 "Castle Douglas" 54.93145 -3.936 1100 castle-douglas.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 15 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/castle-douglas.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
