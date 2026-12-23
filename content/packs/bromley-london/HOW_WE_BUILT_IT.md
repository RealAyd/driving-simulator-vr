# How the Bromley (London) route was built

Route 1 (21 December 2026, the build-all order, row 28 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Burnt Ash Lane (10,868 tests); routepov.com's 14 traces start there. One source, so every road is
likely. `content/sources/pass2/bromley-london-evidence.json`.

## 2. Choose

Burnt Ash Lane and Plaistow Lane, with Edward Road and Garden Road turning the loop round east of them. The town-centre
roads (Bromley Road, Masons Hill, High Street, Kentish Way, Tweedy Road) are further south.

## 3. Build

`node tools/scenes/build_scene.mjs bromley-london-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 51.4150, 0.0200, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
