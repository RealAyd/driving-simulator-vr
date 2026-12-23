# How the Burgess Hill route was built

Route 1 (21 December 2026, the build-all order, row 24 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is by Charles Avenue (11,191 tests); routepov.com's traces start at 1 William Way. One source, so every
road is likely. `content/sources/pass2/burgess-hill-evidence.json`.

## 2. Choose

Charles Avenue, Jane Murray Way and York Road make a loop of about 2 km, too short for eight challenges 300 m apart;
Albert Drive, Victoria Gardens, Consort Way and Jubilee Road lengthen it east of Charles Avenue. London Road, Dumbrells
Farm Way, Cuckfield Road and West End Farm Avenue are further out.

## 3. Build

`node tools/scenes/build_scene.mjs burgess-hill-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 50.9523, -0.1528, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
