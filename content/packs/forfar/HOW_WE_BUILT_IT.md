# How the Forfar route was built

Route 1 (23 December 2026, the build-all order, row 217 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 26 recorded traces name Brechin Road 19, Castle Street 17, Glamis Road 16, East High Street 15, Forfar Bypass 15, St. James Road 15, Dundee Road 14, Kirriemuir Road 13. An older published route list (intensivelessons.co.uk, undated) names 40 roads, used for their names only. `content/sources/pass2/forfar-evidence.json`.

## 2. Choose

St. James Road, Dundee Road, Glamis Road, Castle Street and East High Street are five of the eight roads used most. The car cannot turn right from St. James Road into Dundee Loan (the angle is too sharp), and Castle Street is one way southbound, so the loop goes out by Dundee Road and Lentlands Road to Glamis Road and round by Craig O'Loch Road and Queenswell Road, both on the older list. 4.2 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py forfar.osm 56.64274 -2.88952 1700 2 --patches content/packs/forfar/osm-patches.json`, then
`node tools/scenes/build_scene.mjs forfar-route-1 "Forfar" 56.64364 -2.89442 1100 forfar.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: The map has no island here; the one the engine makes up by rule stood where the car's way at the roundabout goes.

The route files were generated from a short spec (`tools/centres/draft/specs/forfar.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
