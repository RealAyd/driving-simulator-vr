# How the Ipswich route was built

Route 1 (21 December 2026, the build-all order, row 30 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Wentworth Road (10,724 tests); routepov.com's traces start at 38 Bluestem Road beside it. One
source, so every road is likely. `content/sources/pass2/ipswich-evidence.json`.

## 2. Choose

Wentworth Road, Central Avenue and Ransomes Way, back by Bluestem Road. Felixstowe Road, Fore Street, Bishops Hill,
Derby Road and Fore Hamlet are further out.

## 3. Build

`node tools/scenes/build_scene.mjs ipswich-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
3 x 3 tiles round 52.0300, 1.2150, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
