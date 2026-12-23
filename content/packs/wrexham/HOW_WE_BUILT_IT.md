# How the Wrexham route was built

Route 1 (22 December 2026, the build-all order, row 143 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22; lorry and motorcycle tests are at a separate
site in Llay); DVSA's position (3,942 tests) is on Birchall House, off Croesnewydd Road, where routepov.com's 24
traces start and finish. The Rhosnesni Lane address seen on one page in pass 1 is not the listed one.
`content/sources/pass2/wrexham-evidence.json`.

## 2. Choose

Croesnewydd Road (21 of 24 traces), Ruthin Road (20), Bradley Road (18) and Watery Road (18). The loops through the
Watery Road and Bradley Road roundabout hit a splitter bollard there (the known lane-path limit), so this one goes
round it by Llys David Lord and Villiers Street.

## 3. Build

`node tools/scenes/build_scene.mjs wrexham-route-1 "Wrexham" 53.04897 -3.01615 1150 <scratch>/wrexham.osm - - 218427637` on OpenStreetMap data fetched 22 December 2026, with the fixes in `osm-patches.json`. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
