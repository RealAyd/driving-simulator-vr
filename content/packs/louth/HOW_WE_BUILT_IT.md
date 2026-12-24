# How the Louth route was built

Route 1 (23 December 2026, the build-all order, row 200 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Meridian Leisure Centre, Wood Lane, Louth LN11 8RS, with car tests; the trace source gives the same address. 12 traces. `content/sources/pass2/louth-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. By Sycamore Drive and Wood Lane to Stewton Lane and Kenwick Road, out along Legbourne Road with a turn round Field Drive, and back by Wood Way and St Bernards Avenue. The town's zebras and lights are on Church Street, Eastgate and Newmarket, away from the traced roads.

## 3. Build

`python3 -I tools/centres/fetch_osm.py louth.osm 53.36364 0.01554 1500 3 --patches content/packs/louth/osm-patches.json`, then
`node tools/scenes/build_scene.mjs louth-route-1 "Louth" 53.36364 0.01554 1300 louth.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 9 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/louth.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
