# How the Stornoway route was built

Route 1 (23 December 2026, the build-all order, row 216 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 5 recorded traces name Ceann a' Bhàigh 5, Mol a Deas 5, Mol a Tuath 5, Rathad MhicAmhlaidh 5, Rathad MhicAnndra 5, Rathad Pheirseabhail 5, Rathad Shanndabhaig 5, Sràid Chrombail 5. `content/sources/pass2/stornoway-evidence.json`.

## 2. Choose

All five traces use the same eight roads: a loop out by Sandwick Road and Anderson Road and back by Perceval Road, Macaulay Road, Bayhead, Cromwell Street and the beaches, about 6 km. This route keeps the return half and Perceval Road, and goes out by James Street and Matheson Road instead, for the town's only junction with lights. 4.1 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py stornoway.osm 58.20779 -6.39111 1700 2 --patches content/packs/stornoway/osm-patches.json`, then
`node tools/scenes/build_scene.mjs stornoway-route-1 "Stornoway" 58.21318 -6.38173 1100 stornoway.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: The map has no island here; the one the engine makes up by rule stood where the car's way at the roundabout goes.

The route files were generated from a short spec (`tools/centres/draft/specs/stornoway.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
