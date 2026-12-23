# How the Grangemouth route was built

Route 1 (22 December 2026, the build-all order, row 136 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Roseland Hall. gov.uk's Find a driving test centre (22 December 2026) gives Unit 7, Grangemouth Business Centre, 3 Roseland Hall, FK3 8WJ; DVSA's position (content/centres/test-centres.json, 4,615 tests) is beside Roseland Hall; routepov.com gives the same address, with Roseland Hall on 22 of 25 traces. One source, so every road is likely. `content/sources/pass2/grangemouth-evidence.json`.

## 2. Choose

Earl's Road and Beancross Road, the two longest traced roads, meet only at the Earl's Gate Roundabout; the way between their far ends is through the town by Newlands Road, Newhouse Road, Dundas Street and Union Road. That makes 5.4 km, the shortest loop that has both.

## 3. Build

`python3 -I tools/centres/fetch_osm.py grangemouth.osm 56.01125 -3.74123 1500 3`, then
`node tools/scenes/build_scene.mjs grangemouth-route-1 "Grangemouth" 56.01125 -3.74123 1300 grangemouth.osm` on OpenStreetMap data
fetched 22 December 2026. No map fixes were needed.

The route files were generated from a short spec with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
