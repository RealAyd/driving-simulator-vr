# How the Peterhead route was built

Route 1 (23 December 2026, the build-all order, row 192 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Suite 21, Burnside Business Centre, Burnside Road, Peterhead AB42 3AW, with car tests; the trace source gives the same address. 10 traces. `content/sources/pass2/peterhead-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up the bypass from the Invernettie Roundabout, along Kinmundy Road and Meethill Road by their roundabouts, then School Road and Skerry Drive back to South Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py peterhead.osm 57.48708 -1.80175 1500 3 --patches content/packs/peterhead/osm-patches.json`, then
`node tools/scenes/build_scene.mjs peterhead-route-1 "Peterhead" 57.48708 -1.80175 2100 peterhead.osm - - 916338155` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 31 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/peterhead.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
