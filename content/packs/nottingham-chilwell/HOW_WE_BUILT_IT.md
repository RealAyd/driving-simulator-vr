# How the Nottingham (Chilwell) route was built

Route 1 (21 December 2026, the build-all order, row 32 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled on Eldon Road. DVSA's position (content/centres/test-centres.json, 10,561 tests, NG9 6DZ) is there; routepov.com gives Unit 24, Eldon Business Park, Eldon Road, NG9 6DZ, and all 25 of its recorded traces start on Eldon Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/nottingham-chilwell-evidence.json`.

## 2. Choose

Eldon Road and Nottingham Road, with High Road and Stapleford Lane to the west; Swiney Way and Ranson Road (not traced) bring it back. Derby Road, Bramcote Lane, Toton Lane and Bramcote Avenue are further north and west.

## 3. Build

`node tools/scenes/build_scene.mjs nottingham-chilwell-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
