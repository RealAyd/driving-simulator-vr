# How the Norwich (Peachman Way) route was built

Route 1 (21 December 2026, the build-all order, row 26 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Peachman Way (11,012 tests); routepov.com's 21 traces start there. One source, so every road is
likely. `content/sources/pass2/norwich-peachman-way-evidence.json`.

## 2. Choose

Cranley Road, Broadland Way and Peachman Way make a loop of about 1.5 km; Maple Way and Poppy Way lengthen it (driven
anticlockwise: the planner would not take them the other way round). Green Lane, Plumstead Road East and Salhouse Road
lead away north.

## 3. Build

`node tools/scenes/build_scene.mjs norwich-peachman-way-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.6360, 1.3780, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
