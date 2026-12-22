# How the Chippenham route was built

Route 1 (22 December 2026, the build-all order, row 69 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give Unit 11, Cavalier Court, Bumpers Farm, SN14 6LH; DVSA's position is
beside Bumpers Way (7,641 tests). routepov.com's 41 traces are the one source, so every road is likely.
`content/sources/pass2/chippenham-evidence.json`.

## 2. Choose

Bumpers Way reaches the rest of the town only by the Bumpers Farm roundabout (the A350 West Cepen Way and the A420
Bristol Road). West Cepen Way is a dual carriageway bypass with nothing on it to turn at inside the scene, so the route
takes Bristol Road towards the town and makes its loop on the streets south of it (Hungerdown Lane, Redland, Brook
Street, Woodlands Road), coming back along Bristol Road.

## 3. Build

`node tools/scenes/build_scene.mjs chippenham-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 51.46482, -2.14275, half 1200 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
