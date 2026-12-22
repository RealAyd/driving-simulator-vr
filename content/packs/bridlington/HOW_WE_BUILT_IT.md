# How the Bridlington route was built

Route 1 (22 December 2026, the build-all order, row 167 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives Units 23 and 24 Enterprise Way, Bessingby Industrial Estate, Bridlington
YO16 4SF (read 22 December 2026). DVSA's position (2,766 tests) is there. Seven traces is a thin base: the roads are
likely, but the counts could move with more traces. One source, so every road is likely.
`content/sources/pass2/bridlington-evidence.json`.

## 2. Choose

Six of the eight published roads close into one loop: Enterprise Way, Bessingby Way, Bessingby Road, Saint John's
Avenue, Quay Road and Station Avenue. Station Road and Hilderthorpe Road join its two ends at the lights. Bessingby
Hill and Bempton Lane are outside the loop.

## 3. Build

`python3 -I tools/centres/fetch_osm.py bridlington.osm 54.08113 -0.21141 1100 4`, then `tools/scenes/build_scene.mjs bridlington-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
