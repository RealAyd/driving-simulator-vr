# How the Montrose route was built

Route 1 (23 December 2026, the build-all order, row 205 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Montrose Fire Station, 10 Garrison Road, Montrose DD10 8EE, with car tests; the trace source gives the same address. 5 traces. `content/sources/pass2/montrose-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Out by Ferry Road and Wharf Street to Basin View, round the Medicine Well Drive roundabout and back, through the Western Road mini-roundabout to High Street, and home by George Street and Caledonia Street.

## 3. Build

`python3 -I tools/centres/fetch_osm.py montrose.osm 56.70617 -2.46114 1500 3 --patches content/packs/montrose/osm-patches.json`, then
`node tools/scenes/build_scene.mjs montrose-route-1 "Montrose" 56.70617 -2.46114 1300 montrose.osm - - 724223866` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 19 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/montrose.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
