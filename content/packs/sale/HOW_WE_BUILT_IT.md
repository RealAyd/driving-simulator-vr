# How the Sale (Manchester) route was built

Route 1 (21 December 2026, the build-all order, row 36 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Cheetham Hill (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled on Poplar Grove. DVSA's position (content/centres/test-centres.json, 9,977 tests, M33 7ER) is there; routepov.com gives 36 - 38 Poplar Grove, Sale, M33 7ER. gov.uk's centre finder could not be read from this machine (to recheck there). One source (39 recorded traces), so every road is likely. `content/sources/pass2/sale-evidence.json`.

## 2. Choose

Poplar Grove, Hope Road and Marsland Road, all traced, and back by Derbyshire Road, a short stretch of Northenden Road (traced) and Wardle Road (not traced) to Poplar Grove. Washway Road, Manchester Road, Wythenshawe Road and Altrincham Road are further off; Washway Road's lights with Marsland Road are recorded in the evidence but not used.

## 3. Build

`node tools/scenes/build_scene.mjs sale-route-1 "Sale (Manchester)" 53.41934 -2.32002 1100 sale.osm 53.419250,-2.320623 53.419322,-2.321015`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes. The road users' paths
are planned on the scene's lanes.

## 4. Check and drive

See `ROUTES.md`.
