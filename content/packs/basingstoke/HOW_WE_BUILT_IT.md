# How the Basingstoke route was built

Route 1 (22 December 2026, the build-all order, row 125 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Brighton Hill Centre, Basingstoke RG22 4LR (read 22 December 2026); DVSA's
position (4,940 tests) is on the building OpenStreetMap names Basingstoke Driving Test Centre, and routepov.com gives
the same address. One source, so every road is likely. `content/sources/pass2/basingstoke-evidence.json`.

## 2. Choose

Sullivan Road, Hatch Warren Way and Brighton Way make a ring that starts and ends at the test centre, almost all of it
on traced roads. 3.8 km. Driven clockwise, which puts the right turns out of Brighton Hill and on to Hatch Warren Way,
the third exit at the Woods Lane Roundabout and the right turn back on it. The signalled Brighton Hill Roundabout, just
north, was left out.

## 3. Build

`python3 -I tools/centres/fetch_osm.py bas.osm 51.24526 -1.11246 1100 3`, then
`node tools/scenes/build_scene.mjs basingstoke-route-1 "Basingstoke" 51.24526 -1.11246 1100 bas.osm` on OpenStreetMap
data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
