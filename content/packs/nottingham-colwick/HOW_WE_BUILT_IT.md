# How the Nottingham (Colwick) route was built

Route 1 (21 December 2026, the build-all order, row 20 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Private Road No. 5 (11,849 tests); all 13 of routepov.com's traces start on Private Road 3 by its
end. One source, so every road is likely. `content/sources/pass2/nottingham-colwick-evidence.json`.

## 2. Choose

Private Road No. 5 and No. 3 are the only way out of the estate. Victoria Road's piece east of the Meadow Road
mini-roundabout is one-way westbound, so the loop runs out by Colwick Loop Road and Victoria Road and back by Meadow
Road and Chaworth Road. Station Road and Mile End Road are further out.

## 3. Build

`node tools/scenes/build_scene.mjs nottingham-colwick-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.9610, -1.0750, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
