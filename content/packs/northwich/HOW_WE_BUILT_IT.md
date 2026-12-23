# How the Northwich route was built

Route 1 (22 December 2026, the build-all order, row 161 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 4 Felix Road, Winnington, Northwich CW8 4BU (read 22 December 2026). DVSA's
position (3,226 tests) is on the building OpenStreetMap names Driving Test Centre, and routepov.com gives the same
address, with Moss Road on all 26 of its traces. One source, so every road is likely.
`content/sources/pass2/northwich-evidence.json`.

## 2. Choose

Moss Road, Penrhyn Road, Winnington Lane and Chester Road, the four roads used most, close into one loop round the
test centre by way of Castle Street. Castle Street is one way (north-east), so the loop runs anticlockwise. Chester
Way is met at the Castle Street lights and not driven; the Davenham Roundabout, Beach Road and School Lane are outside
the scene.

## 3. Build

`python3 -I tools/centres/fetch_osm.py northwich.osm 53.25953 -2.52575 1100 4`, then `tools/scenes/build_scene.mjs
northwich-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
