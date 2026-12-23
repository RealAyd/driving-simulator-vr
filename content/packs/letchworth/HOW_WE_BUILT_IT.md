# How the Letchworth route was built

Route 1 (22 December 2026, the build-all order, row 123 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Jackmans Place, Letchworth Garden City, Letchworth SG6 1RF (read 22 December
2026); DVSA's position (5,032 tests) is on the building OpenStreetMap names Letchworth Driving Test Centre, and
routepov.com gives the same address. One source, so every road is likely.
`content/sources/pass2/letchworth-evidence.json`.

## 2. Choose

Pixmore Avenue (every trace), Baldock Road (23), Birds Hill and Jackmans Place (16) make three sides of a loop round the
centre; Norton Way South closes it on the west. Driven clockwise, so that the turns off Baldock Road and Birds Hill are
right turns across traffic and the loop has the lights at Norton Way South, the Pixmore Way roundabout and the
Hillshott mini-roundabout on it. 3.4 km. Letchworth Gate is at the scene's southern edge; Baldock Lane, Bridge Road and
Norton Road are outside it.

## 3. Build

`python3 -I tools/centres/fetch_osm.py letch.osm 51.97871 -0.21523 1000 3 --patches content/packs/letchworth/osm-patches.json`,
then `node tools/scenes/build_scene.mjs letchworth-route-1 "Letchworth" 51.97871 -0.21523 1000 letch.osm 51.978602,-0.215186 51.978467,-0.215113 390623055`
on OpenStreetMap data fetched 22 December 2026. One map fix: the test centre's way in is named "Driving Test Centre".

## 4. Check and drive

See `ROUTES.md`.
