# How the Orkney route was built

Route 1 (23 December 2026, the build-all order, row 218 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Grainshore Road 9, Ayre Road 8, Berstane Road 7, Bignold Park Road 7, East Road 7, Holm Branch Road 7, Junction Road 7, Old Finstown Road 7. `content/sources/pass2/orkney-evidence.json`.

## 2. Choose

Grainshore Road is on 9 of 10 traces, Ayre Road on 8 and Junction Road on 7. Pickaquoy Road closes the loop back to the auction mart. East Road, Berstane Road, Bignold Park Road and Holm Branch Road are on the other side of the town and would make it over 7 km. 4.1 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py orkney.osm 58.99101 -2.97272 1700 2 --patches content/packs/orkney/osm-patches.json`, then
`node tools/scenes/build_scene.mjs orkney-route-1 "Orkney" 58.98472 -2.96749 1150 orkney.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: The map has no island here; the one the engine makes up by rule stood where the car's way at the roundabout goes.

The route files were generated from a short spec (`tools/centres/draft/specs/orkney.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
