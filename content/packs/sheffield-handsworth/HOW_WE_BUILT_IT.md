# How the Sheffield (Handsworth) route was built

Route 1 (21 December 2026, the build-all order, row 42 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chingford (London) and Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position and routepov.com's address are on Orgreave Way off Retford Road (S13 9LT); drivingtesttips.biz's lists
are from the former Richmond Park Road site. `content/sources/pass2/sheffield-handsworth-evidence.json`.

## 2. Choose

The south loop by the traced roads (Retford Road, Beaver Hill Road, Market Street), back by Station Road and Furnace
Lane to Retford Road. The north loop (Orgreave Drive, Rotherham Road) is left for route 2.

## 3. Build

`python3 -I tools/centres/fetch_osm.py <scratch>/hw.osm 53.3655 -1.3680 1000 3`, then
`node tools/scenes/build_scene.mjs sheffield-handsworth-route-1 "Sheffield (Handsworth)" 53.3655 -1.3680 1000
<scratch>/hw.osm 53.368294,-1.364454`, on OpenStreetMap data fetched 21 December 2026. No map fixes.

## 4. Check and drive

See `ROUTES.md`.
