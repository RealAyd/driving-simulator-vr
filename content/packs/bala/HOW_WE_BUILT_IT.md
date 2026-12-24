# How the Bala route was built

Route 1 (23 December 2026, the build-all order, row 206 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Unit 4, Penllyn Workshops, Bala LL23 7SP, with car tests; the trace source gives the same address. 11 traces. `content/sources/pass2/bala-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Along Y Stryd Fawr and Heol Tegid by the lake road, right into Ffordd y Gerddi, out to Heol Pensarn and back. The other traced roads are outside the town, so no loop does much better than 56%.

## 3. Build

`python3 -I tools/centres/fetch_osm.py bala.osm 52.90888 -3.60026 1500 3 --patches content/packs/bala/osm-patches.json`, then
`node tools/scenes/build_scene.mjs bala-route-1 "Bala" 52.90888 -3.60026 1100 bala.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 25 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/bala.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
