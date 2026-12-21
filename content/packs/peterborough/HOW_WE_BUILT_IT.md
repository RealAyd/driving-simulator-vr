# How the Peterborough route was built

Route 1 (21 December 2026, the build-all order, row 25 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is off Fengate (11,021 tests); all 15 of routepov.com's traces start on Second Drove. One source, so
every road is likely. `content/sources/pass2/peterborough-evidence.json`.

## 2. Choose

Fengate, Bishop's Road, Boongate and the Boongate Roundabout make the loop, joined by St. John's Street. Lincoln Road,
Padholme Road East and Bourges Boulevard are further out.

## 3. Build

`node tools/scenes/build_scene.mjs peterborough-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.5720, -0.2290, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
