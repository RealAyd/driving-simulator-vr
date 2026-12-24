# How the Newton Stewart route was built

Route 1 (23 December 2026, the build-all order, row 229 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 15 recorded traces name Wigtown Road 15, Newton Stewart Bypass 14, St Couan's Road 11, Edgedale Drive 10, Station Road 10, Douglas Terrace 8, King Street 8, New Galloway Road 8. An older published route list (intensivelessons.co.uk, undated) names 15 roads, used for their names only. `content/sources/pass2/newton-stewart-evidence.json`.

## 2. Choose

Wigtown Road is on all 15 traces, the bypass on 14, St Couan's Road on 11 and Station Road on 10: they join as one loop round the south of the town. It has room for six challenges, so it goes on up Queen Street to Victoria Street, on the older list, and back by the river. Edgedale Drive, Douglas Terrace, King Street and New Galloway Road are to the north. 3.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py newton-stewart.osm 54.95329 -4.48174 1700 2`, then
`node tools/scenes/build_scene.mjs newton-stewart-route-1 "Newton Stewart" 54.95239 -4.48174 1000 newton-stewart.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/newton-stewart.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
