# How the Macclesfield route was built

Route 1 (22 December 2026, the build-all order, row 128 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Unit 4 Bailey Court, Green Street, Macclesfield SK10 1JQ (read 22 December
2026); DVSA's position (4,910 tests) is there, and routepov.com gives the same address, with Green Street on 24 of 30
traces. One source, so every road is likely. `content/sources/pass2/macclesfield-evidence.json`.

## 2. Choose

The Silk Road (every trace) and Hibel Road north of the centre, Park Street to the south-west and Buxton Road and Green
Street by the centre, joined by Churchill Way through the town. Driven anticlockwise. 3.8 km. From Green Street the
planner reaches The Silk Road by Fountain Street and Brook Street, not by Buxton Road, so The Silk Road's middle stretch
is driven on the way out and again on the way back.

## 3. Build

`python3 -I tools/centres/fetch_osm.py mac.osm 53.25795 -2.12012 1000 3`, then
`node tools/scenes/build_scene.mjs macclesfield-route-1 "Macclesfield" 53.25795 -2.12012 1000 mac.osm 53.25795,-2.12012`
on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
