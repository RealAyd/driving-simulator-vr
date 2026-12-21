# How the Middlesbrough route was built

Route 1 (21 December 2026, the build-all order, row 47 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Maxwell Road, South Bank (8,952 tests); routepov.com gives Maxwell Road and 31 of 34 traces use
it; drivingtesttips.biz's route list starts every route there. `content/sources/pass2/middlesbrough-evidence.json`.

## 2. Choose

Written route 1 goes Sotherby Road, Queensway, South Bank Road to Cargo Fleet Lane; on the map Queensway has no
junction with Sotherby Road, so the loop goes by Telford Road to South Bank Road instead, left at the Cargo Fleet Lane
lights, down Cargo Fleet Lane and back east along Sotherby Road. Skipper's Lane, Wallis Road and Trunk Road, east of the
centre, would carry a second route.

## 3. Build

`node tools/scenes/build_scene.mjs middlesbrough-route-1 "Middlesbrough" 54.57153 -1.1896 1100 m.osm 54.57153,-1.1896`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
