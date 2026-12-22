# How the Basingstoke route was built

Route 1 (22 December 2026, the build-all order, row 125 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled at the Brighton Hill Centre. gov.uk's Find a driving test centre (22 December 2026) gives Brighton Hill Centre, Basingstoke, RG22 4LR; DVSA's position (content/centres/test-centres.json, 4,940 tests) is on the building OpenStreetMap names Basingstoke Driving Test Centre, between Sullivan Road and Brighton Hill; routepov.com gives the same address, with Brighton Way on all 25 traces and Sullivan Road on 20. One source, so every road is likely. `content/sources/pass2/basingstoke-evidence.json`.

## 2. Choose

Brighton Way, Hatch Warren Way and Sullivan Road make a loop almost wholly on traced roads (3.3 km), but no junction on it has traffic lights. Going north instead, by the Brighton Hill Roundabout and back by The Harrow Way and the Viables Roundabout, brings lights, a crossing and a right turn across traffic, with about 70% still on traced roads. 3.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py basingstoke.osm 51.24526 -1.11246 1500 3`, then
`node tools/scenes/build_scene.mjs basingstoke-route-1 "Basingstoke" 51.24526 -1.11246 1080 basingstoke.osm` on OpenStreetMap data
fetched 22 December 2026. No map fixes were needed.

The route files were generated from a short spec with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
