# How the Bolton (Manchester) route was built

Route 1 (21 December 2026, the build-all order, row 19 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Weston Street (11,879 tests); all 26 of routepov.com's traces start at 143 Weston Street. One
source, so every road is likely. `content/sources/pass2/bolton-manchester-evidence.json`.

## 2. Choose

Weston Street east to Manchester Road, north up Manchester Road, and back by Orlando Street, Moncrieffe Street, Lever
Street and Grecian Crescent. Lever Street is not joined to Manchester Road in OpenStreetMap (its eastern end stops short
of Nelson Street), so the loop reaches it by Orlando Street and the sharp turn into Moncrieffe Street. Fletcher Street,
St Peter's Way, Raikes Lane and the Bridgeman roads are further out.

## 3. Build

`node tools/scenes/build_scene.mjs bolton-manchester-route-1 ...` on OpenStreetMap data fetched 21 December 2026.

## 4. Check and drive

See `ROUTES.md`.
