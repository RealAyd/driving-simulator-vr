# How the Whitby route was built

Route 1 (23 December 2026, the build-all order, row 210 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Unit F11, St Hilda's Business Centre, Green Lane, Whitby YO22 4ET, with car tests; the trace source gives the same address. 15 traces. `content/sources/pass2/whitby-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up Green Lane and Abbots Road to Helredale Road, right into Helredale Gardens, back by the Helredale crossing to Spital Bridge, then Larpool Lane through its lights and home by The Ropery.

## 3. Build

`python3 -I tools/centres/fetch_osm.py whitby.osm 54.4825 -0.60814 1500 3 --patches content/packs/whitby/osm-patches.json`, then
`node tools/scenes/build_scene.mjs whitby-route-1 "Whitby" 54.4825 -0.60814 1200 whitby.osm - - 184454125` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 28 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/whitby.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
