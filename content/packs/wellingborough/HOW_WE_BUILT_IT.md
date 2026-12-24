# How the Wellingborough route was built

Route 1 (23 December 2026, the build-all order, row 190 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Glamis Hall, Goldsmith Road, Wellingborough NN8 3RU, with car tests; the trace source gives the same address. 7 traces. `content/sources/pass2/wellingborough-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Up Burns Road and Queensway to the Northampton Road lights, the Westfield Road mini-roundabout, right into Lea Way and back by Brickhill Road.

## 3. Build

`python3 -I tools/centres/fetch_osm.py wellingborough.osm 52.30194 -0.72366 1500 3 --patches content/packs/wellingborough/osm-patches.json`, then
`node tools/scenes/build_scene.mjs wellingborough-route-1 "Wellingborough" 52.30194 -0.72366 1200 wellingborough.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 9 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/wellingborough.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
