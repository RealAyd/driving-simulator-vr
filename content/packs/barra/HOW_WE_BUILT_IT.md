# How the Barra route was built

Route 1 (23 December 2026, the build-all order, row 252 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 5 recorded traces name Rathad Naomh Bhrianan 5, The Square 5, Baile na Creige 4, Rathad na Horgh 4, An Gleann 3, Cuithir 2, Leanish 2, Leideag 2. `content/sources/pass2/barra-evidence.json`.

## 2. Choose

The Square and Rathad Naomh Bhrianan are on all 5 traces and Rathad na Horgh on 4: they make one loop west of Castlebay. Main Street, one way round the harbour, turns the car back to it. An Gleann, on 3, is mostly one lane wide with passing places. 2.6 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py barra.osm 56.95504 -7.48832 1700 2 --patches content/packs/barra/osm-patches.json`, then
`node tools/scenes/build_scene.mjs barra-route-1 "Barra" 56.95468 -7.49376 640 barra.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: The map counts one lane on this two-way main road, but measures it as 6 m wide in the middle of the town: two cars pass on it. The map gives no width for this one-way street round the harbour. At the default single 3 m lane its tight bends were narrower than a car's way round and had a lamp in them, so it is drawn two lanes wide. The road is named by its number so the planner can turn on to it.

The route files were generated from a short spec (`tools/centres/draft/specs/barra.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
