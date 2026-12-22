# How the Elgin route was built

Route 1 (22 December 2026, the build-all order, row 177 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Crown Buildings, 21 Trinity Road, Elgin IV30 1UE; DVSA's position agrees. routepov.com has 33 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/elgin-evidence.json`.

## 2. Choose

Five of the eight traced roads are round the centre: Boroughbriggs Road, Haugh Road, Alexandra Road, Cumming Street and North Street. The loop is on them but for a turn round by Morriston Road. Row 177 is taken in place of Aberdeen North LGV (row 172), which holds no car tests.

## 3. Build

`node tools/scenes/build_scene.mjs elgin-route-1 "Elgin test centre" 57.65397 -3.31126 1050 <osm> 57.65177,-3.31814 57.65146,-3.31965`
on OpenStreetMap data fetched 22 December 2026. No map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
