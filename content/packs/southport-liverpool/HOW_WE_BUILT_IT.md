# How the Southport (Liverpool) route was built

Route 1 (22 December 2026, the build-all order, row 74 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill and Horsforth routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give Eastbank House, Eastbank Street, PR8 1HE; OpenStreetMap has the
candidates' car park beside it (7,231 tests). routepov.com's 25 traces are the one source, so every road is likely.
`content/sources/pass2/southport-liverpool-evidence.json`.

## 2. Choose

The town is a grid. Lord Street and the seafront (22 sets of lights in the scene, most of them there) were left for a
second route; this one takes the traced roads south-east of the centre, where Scarisbrick New Road, Cemetery Road and
Portland Street make three sides of a loop and Part Street closes it at Eastbank Street beside the centre.

## 3. Build

`node tools/scenes/build_scene.mjs southport-liverpool-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 53.64405, -3.00378, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
