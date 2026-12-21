# How the Coventry route was built

Route 1 (21 December 2026, the build-all order, row 44 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Bayton Road, Exhall (9,102 tests); routepov.com gives 42 Bayton Road and all 21 traces use it;
drivingtesttips.biz's newer route list starts every route there. The Cheylesmore address one page gives is the older
site. `content/sources/pass2/coventry-evidence.json`.

## 2. Choose

Bayton Road west to the Coventry Road Exhall lights (both sources), north on Coventry Road Exhall towards Black Bank
(the written routes' way), and back by Colliery Lane and Bayton Road: the shortest loop on the confirmed roads without a
U-turn. Longford Road and Blackhorse Road, south of the lights, would carry a second route (with the Blackhorse Road
mini-roundabout).

## 3. Build

`node tools/scenes/build_scene.mjs coventry-route-1 "Coventry" 52.46363 -1.47582 1100 coventry.osm 52.46363,-1.47582`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
