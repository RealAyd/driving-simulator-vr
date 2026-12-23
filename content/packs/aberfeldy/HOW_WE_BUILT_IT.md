# How the Aberfeldy route was built

Route 1 (23 December 2026, the build-all order, row 255 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). An older published route list (intensivelessons.co.uk, undated) names 14 roads, used for their names only. `content/sources/pass2/aberfeldy-evidence.json`.

## 2. Choose

Both routes on the older list begin on Crieff Road, use Kenmore Street, Taybridge Drive, Taybridge Road, Bank Street, The Square, Dunkeld Street and Chapel Street, and come back to Crieff Road: this loop takes them in the order of its second route. Home Street and Market Street, also on the list, join Dunkeld Street to Chapel Street. 2.8 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py aberfeldy.osm 56.61804 -3.86826 1700 2`, then
`node tools/scenes/build_scene.mjs aberfeldy-route-1 "Aberfeldy" 56.61903 -3.86826 640 aberfeldy.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/aberfeldy.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
