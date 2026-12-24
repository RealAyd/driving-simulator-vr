# How the Malton route was built

Route 1 (23 December 2026, the build-all order, row 207 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives 3 Milton Avenue, Malton YO17 7LB, with car tests; the trace source gives the same address. 15 traces. `content/sources/pass2/malton-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up through Peasey Hills and Church Hill to the Wheelgate lights, out by Pasture Lane and Highfield Road to the Old Malton mini-roundabout and roundabout, and back.

## 3. Build

`python3 -I tools/centres/fetch_osm.py malton.osm 54.14067 -0.79051 1500 3 --patches content/packs/malton/osm-patches.json`, then
`node tools/scenes/build_scene.mjs malton-route-1 "Malton" 54.14067 -0.79051 1200 malton.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 28 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/malton.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
