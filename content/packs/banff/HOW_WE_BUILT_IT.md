# How the Banff route was built

Route 1 (23 December 2026, the build-all order, row 223 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 18 recorded traces name Seafield Street 17, Castle Street 16, High Street 14, Boyndie Street West 11, Sandyhill Road 11, Boyndie Road 9, Victoria Place 9, Whinhill Road 8. An older published route list (intensivelessons.co.uk, undated) names 24 roads, used for their names only. `content/sources/pass2/banff-evidence.json`.

## 2. Choose

Seven of the eight roads used most are on this loop or meet it: Castle Street, High Street, Sandyhill Road, Whinhill Road, Boyndie Street West and Seafield Street join up round the town, with Bellevue Road from the older list. Only Duncan Street is on neither. 2.4 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py banff.osm 57.66581 -2.52315 1700 2`, then
`node tools/scenes/build_scene.mjs banff-route-1 "Banff" 57.66581 -2.52315 900 banff.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/banff.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
