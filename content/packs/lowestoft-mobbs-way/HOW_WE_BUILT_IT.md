# How the Lowestoft (Mobbs Way) route was built

Route 1 (22 December 2026, the build-all order, row 127 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Mobbs Way. gov.uk's Find a driving test centre (22 December 2026) gives Unit 3 Oakland House Business Centre, Mobbs Way, Oulton Broad, NR32 3AL; DVSA's position (content/centres/test-centres.json, 4,921 tests) is by Mobbs Way; routepov.com gives the same address, with Mobbs Way on all 9 traces. One source, so every road is likely. `content/sources/pass2/lowestoft-mobbs-way-evidence.json`.

## 2. Choose

Gorleston Road and Millennium Way are 600 m apart, joined at the top by Somerleyton Road. Coming back by Oulton Road, Snape Drive and Gloucester Avenue keeps the loop to 3.5 km; going on by Peto Way and Normanston Drive would make it well over 4 km, much of it off traced roads.

## 3. Build

`python3 -I tools/centres/fetch_osm.py lowestoft-mobbs-way.osm 52.48694 1.71489 1500 3 --patches content/packs/lowestoft-mobbs-way/osm-patches.json`, then
`node tools/scenes/build_scene.mjs lowestoft-mobbs-way-route-1 "Lowestoft (Mobbs Way)" 52.48694 1.71489 1050 lowestoft-mobbs-way.osm - - 688365167` on OpenStreetMap data
fetched 22 December 2026. Map fixes (`osm-patches.json`): four short unnamed arms of the Hall Lane roundabout take their roads' names, because the route planner will not go through an unnamed way under 40 m; and the test centre's way in is named "Driving Test Centre" (the owner's decision, 21 November 2026).

The route files were generated from a short spec with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
