# How the Portsmouth route was built

Route 1 (21 December 2026, the build-all order, row 23 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Southampton Road (11,305 tests); all 18 of routepov.com's traces start at 1 Southampton Road. One
source, so every road is likely. `content/sources/pass2/portsmouth-evidence.json`.

## 2. Choose

The traced roads are dual carriageways and their junctions: Southampton Road, Northern Road, the Portsbridge Roundabout
and Western Road make one loop, and Compass Road turns the car round at the start without a U-turn. London Road, Copnor
Road and Eastern Road are further south.

## 3. Build

`node tools/scenes/build_scene.mjs portsmouth-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 50.8426, -1.0807, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
