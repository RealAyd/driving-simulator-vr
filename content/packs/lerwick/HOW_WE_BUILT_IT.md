# How the Lerwick route was built

Route 1 (23 December 2026, the build-all order, row 213 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 8 recorded traces name North Road 8, Scalloway Road 8, South Road 8, Gremista Road 7, Holmsgarth Road 7, King Harald Street 7, Blackhill Industrial Estate 6, Church Road 5. `content/sources/pass2/lerwick-evidence.json`.

## 2. Choose

King Harald Street, Scalloway Road, South Road and North Road are four of the eight roads used most, and join up round the Clickimin Loch with South and North Lochside, which are not among the published eight. Going north by Holmsgarth Road and Gremista Road, also traced, makes 7 km with few junctions. The car cannot turn at the King Harald Street and Union Street crossroads (two through roads on the map), so the loop comes back down King Harald Street from North Road. 2.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py lerwick.osm 60.15117 -1.14735 1700 3 --patches content/packs/lerwick/osm-patches.json`, then
`node tools/scenes/build_scene.mjs lerwick-route-1 "Lerwick" 60.15117 -1.14735 1000 lerwick.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (North Road). The map has no island here; the one the engine makes up by rule stood where the car's way off the roundabout goes. The map has no island here; the one the engine makes up by rule stood where the car's way on to the roundabout goes.

The route files were generated from a short spec (`tools/centres/draft/specs/lerwick.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
