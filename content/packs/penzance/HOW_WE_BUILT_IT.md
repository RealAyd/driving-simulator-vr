# How the Penzance route was built

Route 1 (23 December 2026, the build-all order, row 203 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives 1 Alverton Terrace, Penzance TR18 4JH, with car tests; the trace source gives the same address. 12 traces. `content/sources/pass2/penzance-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Along Alverton Road to the seafront and Newlyn, round by New Road, and back along the front. The other traced roads (Boscathnoe Lane, Stringers Hill, Mount Misery) are narrow lanes out of town, so the share stays near half.

## 3. Build

`python3 -I tools/centres/fetch_osm.py penzance.osm 50.1183 -5.54212 1500 3 --patches content/packs/penzance/osm-patches.json`, then
`node tools/scenes/build_scene.mjs penzance-route-1 "Penzance" 50.1183 -5.54212 1200 penzance.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 46 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/penzance.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
