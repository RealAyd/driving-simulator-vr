# How the Macclesfield route was built

Route 1 (22 December 2026, the build-all order, row 128 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled at Bailey Court. gov.uk's Find a driving test centre (22 December 2026) gives Unit 4 Bailey Court, Green Street, Macclesfield, SK10 1JQ; DVSA's position (content/centres/test-centres.json, 4,910 tests) is beside Green Street; routepov.com gives the same address, with Green Street on 24 of 30 traces. One source, so every road is likely. `content/sources/pass2/macclesfield-evidence.json`.

## 2. Choose

The Silk Road, Hibel Road, Buxton Road and Green Street join up round the centre; the gap is between the west end of Hibel Road and Park Street. Churchill Way fills it in 820 m. Going on by Cumberland Street, Chester Road and Park Lane keeps more on traced roads but makes 5.5 km. 3.6 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py macclesfield.osm 53.25795 -2.12012 1500 3 --patches content/packs/macclesfield/osm-patches.json`, then
`node tools/scenes/build_scene.mjs macclesfield-route-1 "Macclesfield" 53.25795 -2.12012 1000 macclesfield.osm - - 30155312` on OpenStreetMap data
fetched 22 December 2026. Map fixes (`osm-patches.json`): short unnamed links of Buxton Road (at The Silk Road lights) and Park Green (at the Mill Lane lights) take their roads' names, because the route planner will not go through an unnamed way under 40 m; and the test centre's way in is named "Driving Test Centre" (the owner's decision, 21 November 2026).

The route files were generated from a short spec with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
