# How the Grimsby Coldwater route was built

Route 1 (22 December 2026, the build-all order, row 110 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Estate Road No 1. DVSA's position (content/centres/test-centres.json, DN31 2TB, 5,754 tests) is in the yard on the north side of Estate Road No 1; routepov.com gives Estate Road 1, South Humberside Trading Estate, Pyewipe, DN31 2TB, and all 39 of its recorded traces use Estate Road No 1. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/grimsby-coldwater-evidence.json`.

## 2. Choose

Estate Road No 1 is on every trace, Moody Lane on 29 of 39 and Woad Lane on 23. The loop goes west along Estate Road No 1, up Woad Lane, east along Moody Lane and back by Gilbey Road (not on the list) and the Pyewipe roundabout: 3.4 km, the only loop on those roads without a U-turn. Driven this way round every turn is a right turn, and the route comes back to the test centre's way in from the east.

## 3. Build

`node tools/scenes/build_scene.mjs grimsby-coldwater-route-1 "Grimsby Coldwater" 53.5760 -0.1100 950 g.osm 53.580339,-0.112708 53.580015,-0.112814 1212145411` on OpenStreetMap data fetched 22 December 2026, with `osm-patches.json` applied (the test centre's way in named).
Start {'x': -177.13, 'z': -482.59, 'headingDeg': 192.95}; through points [[-577, -549], [-608, -727], [-129, -752], [381, -625], [524, -398], [227, -259], [-95, -424], [-180, -475]].

## 4. Check and drive

See `ROUTES.md`.
