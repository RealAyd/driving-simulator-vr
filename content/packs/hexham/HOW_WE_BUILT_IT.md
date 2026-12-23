# How the Hexham route was built

Route 1 (23 December 2026, the build-all order, row 195 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives St Andrews House, Haugh Lane, Hexham NE46 3EW, with car tests; the trace source gives the same address. 10 traces. `content/sources/pass2/hexham-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up Eilansgate and round by Allendale Road to the Hencotes lights, through Battle Hill and Priestpopple to Corbridge Road, and back down Station Road past the zebra.

## 3. Build

`python3 -I tools/centres/fetch_osm.py hexham.osm 54.97453 -2.10965 1500 3 --patches content/packs/hexham/osm-patches.json`, then
`node tools/scenes/build_scene.mjs hexham-route-1 "Hexham" 54.97453 -2.10965 1200 hexham.osm - - 348694838` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 71 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/hexham.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
