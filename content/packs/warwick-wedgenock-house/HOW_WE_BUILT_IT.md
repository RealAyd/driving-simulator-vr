# How the Warwick (Wedgenock House) route was built

Route 1 (21 December 2026, the build-all order, row 27 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

All 10 of routepov.com's traces start at 4 Rothwell Road, off Wedgnock Lane, by Wedgnock House; DVSA's position (10,900
tests) is about 900 m south-west. The traces are taken as the site. One thin source, so every road is likely.
`content/sources/pass2/warwick-wedgenock-house-evidence.json`.

## 2. Choose

Wedgnock Lane, Cape Road, North Rock and Birmingham Road (by Saltisford) make the loop. Primrose Hill, Coventry Road,
Bowling Green Street and Emscote Road are further out.

## 3. Build

`node tools/scenes/build_scene.mjs warwick-wedgenock-house-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.2890, -1.5980, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
