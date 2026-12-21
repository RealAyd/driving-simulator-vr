# How the Leicester (Cannock Street) route was built

Route 1 (21 December 2026, the build-all order, row 21 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Cannock Street (11,638 tests); all 33 of routepov.com's traces start on Cannock Street. One
source, so every road is likely. `content/sources/pass2/leicester-cannock-street-evidence.json`.

## 2. Choose

Cannock Street, Barkbythorpe Road, Humberstone Lane and Thurmaston Lane make the loop's western half; Waterside Road,
Tuxford Road and Cannock Street's southern loop with Wenlock Way bring it back (a loop on the traced roads alone is under
2 km). Gipsy Lane, Melton Road and Barkby Road are further out.

## 3. Build

`node tools/scenes/build_scene.mjs leicester-cannock-street-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.6629, -1.0798, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
