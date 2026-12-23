# How the Isles of Scilly route was built

Route 1 (23 December 2026, the build-all order, row 254 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). An older published route list (intensivelessons.co.uk, undated) names 12 roads, used for their names only. `content/sources/pass2/isles-of-scilly-evidence.json`.

## 2. Choose

The older list's routes go out of Hugh Town by Church Street and Telegraph Road, on to Old Town Lane, and back by Church Road. This loop keeps to those roads, joined by Pump Road and Parting Carn Lane. 3.2 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py isles-of-scilly.osm 49.91437 -6.31537 1700 2`, then
`node tools/scenes/build_scene.mjs isles-of-scilly-route-1 "Isles of Scilly" 49.91518 -6.30574 770 isles-of-scilly.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/isles-of-scilly.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
