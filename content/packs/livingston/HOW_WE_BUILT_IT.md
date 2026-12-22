# How the Livingston route was built

Route 1 (22 December 2026, the build-all order, row 139 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives this address (read 2026-12-22); DVSA's position (4,486 tests) is off Grange
Road, and all 14 of routepov.com's traces start and finish there. `content/sources/pass2/livingston-evidence.json`.

## 2. Choose

The only loop the planner finds on the traced roads without a turn back, and all but the slip roads of it is on them:
Grange Road and Cousland Road (all 14 traces), Livingston Road and Houstoun Road (8 each). Alderstone Road and the
Almond Interchange are further out. The gap of 1.5 km between challenges 3 and 4 is the 50 mph road, where Skip ahead
is offered.

## 3. Build

`node tools/scenes/build_scene.mjs livingston-route-1 "Livingston" 55.90618 -3.50143 1300 <scratch>/livingston.osm - - 71506709` on OpenStreetMap data fetched 22 December 2026, with the fixes in `osm-patches.json`. The scripted road users' ways are lane paths planned on the scene's roads.

## 4. Check and drive

See `ROUTES.md`.
