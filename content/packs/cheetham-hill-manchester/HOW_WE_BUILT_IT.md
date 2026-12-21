# How the Cheetham Hill (Manchester) route was built

Route 1 (21 December 2026, the build-all order, row 29 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled on Alderglen Road, by Elizabeth Street. DVSA's position (content/centres/test-centres.json, 10,768 tests, M8 0AL) is there; routepov.com gives Alderglen Road, M8 0AL, and its 15 recorded traces start on Amina Road beside it. The route starts on Elizabeth Street. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/cheetham-hill-manchester-evidence.json`.

## 2. Choose

Elizabeth Street, Queens Road, Cheetham Hill Road and Waterloo Road, all traced. The left turn from Waterloo Road into Elizabeth Street is not planned at the crossroads, so the loop comes back by Alderglen Road and Thorngate Road. Hulme Hall Lane, Fairfield Street, Oldham Road and Whitworth Street are in the city centre, further south.

## 3. Build

`node tools/scenes/build_scene.mjs cheetham-hill-manchester-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
