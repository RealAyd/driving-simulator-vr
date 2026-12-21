# How the Worcester route was built

Route 1 (21 December 2026, the build-all order, row 33 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled on Stanier Road. DVSA's position (content/centres/test-centres.json, 10,516 tests, WR4 9FE) is there; routepov.com gives Stanier Road, Warndon, WR4 9FE, and all 13 of its recorded traces start at 2 Stanier Road. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/worcester-evidence.json`.

## 2. Choose

Brindley Road, Stanier Road and Berkeley Way make the loop with Wainwright Road. Woodgreen Drive and Cotswold Way leave the same roundabout and would make a second route; Blackpole Road, Grange Way and Nunnery Way are further out.

## 3. Build

`node tools/scenes/build_scene.mjs worcester-route-1 ...` on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`,
3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
