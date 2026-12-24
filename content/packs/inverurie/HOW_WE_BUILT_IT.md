# How the Inverurie route was built

Route 1 (23 December 2026, the build-all order, row 197 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Garioch Indoor Bowling Centre, Harlaw Industrial Estate, Inverurie AB51 4FR, with car tests; the trace source gives the same address. 23 traces. `content/sources/pass2/inverurie-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up Harlaw Road and right into Bainzie Road, round by North Street and Brankie Road to Burghmuir Drive, along Blackhall Road by its roundabout, and back through the North Street mini-roundabout and Allan Place. It keeps off the Burghmuir Drive roundabout, where the car cannot clear the islands on the map.

## 3. Build

`python3 -I tools/centres/fetch_osm.py inverurie.osm 57.29372 -2.38801 1500 3 --patches content/packs/inverurie/osm-patches.json`, then
`node tools/scenes/build_scene.mjs inverurie-route-1 "Inverurie" 57.29372 -2.38801 1300 inverurie.osm - - 1093518577` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 57 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/inverurie.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
