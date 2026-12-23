# How the Erith (London) route was built

Route 1 (22 December 2026, the build-all order, row 126 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Crabtree Manorway North. gov.uk's Find a driving test centre (22 December 2026) gives Crabtree, Manor Way North, Erith, DA17 6LJ (car, motorcycle and ADI part 3 tests); routepov.com gives the same address, with Crabtree Manorway North, Anderson Way and Picardy Manorway on all 37 traces. DVSA's position (content/centres/test-centres.json, 4,921 tests) is a postcode point 200 m north of the road's end, inside a warehouse on the map, so the drive starts at the north end of the road itself. One source, so every road is likely. `content/sources/pass2/erith-london-evidence.json`.

## 2. Choose

Every trace starts Crabtree Manorway North, Anderson Way, Picardy Manorway. Beyond it Lower Road, Bronze Age Way and Eastern Way lead 2 km and more away. The loop turns back at the Eastern Way roundabout and comes home the way it went. Mulberry Way and Fisher's Way make a round trip of the estate, but their hairpin is too tight for the car and background traffic to pass. 2.7 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py erith-london.osm 51.50372 0.1629 1500 3 --patches content/packs/erith-london/osm-patches.json`, then
`node tools/scenes/build_scene.mjs erith-london-route-1 "Erith (London)" 51.50372 0.1629 950 erith-london.osm` on OpenStreetMap data
fetched 22 December 2026. One map fix (`osm-patches.json`): a 9 m unnamed link at the end of Anderson Way takes its road's name, because the route planner will not go through an unnamed way under 40 m.

The route files were generated from a short spec with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
