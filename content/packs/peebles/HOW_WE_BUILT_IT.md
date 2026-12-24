# How the Peebles route was built

Route 1 (23 December 2026, the build-all order, row 208 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives Tweeddale District Council, Rosetta Road, Peebles EH45 8DN, with car tests; the trace source gives the same address. 8 traces. `content/sources/pass2/peebles-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. From Rosetta Road round Kingsland Square, along March Street to Edinburgh Road, round the Innerleithen Road roundabout, through High Street past its crossing and back by Old Town and Young Street.

## 3. Build

`python3 -I tools/centres/fetch_osm.py peebles.osm 55.65747 -3.19414 1500 3 --patches content/packs/peebles/osm-patches.json`, then
`node tools/scenes/build_scene.mjs peebles-route-1 "Peebles" 55.65747 -3.19414 1200 peebles.osm` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 6 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them).

The route files were generated from `tools/centres/draft/specs/peebles.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
