# How the Mallaig route was built

Route 1 (23 December 2026, the build-all order, row 250 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). An older published route list (intensivelessons.co.uk, undated) names 5 roads, used for their names only. `content/sources/pass2/mallaig-evidence.json`.

## 2. Choose

Both routes on the older list use East Bay, Loch Nevis Terrace, Loch Nevis Crescent and Coteachan Hill. They then follow the A830 to Morar, 5 km away. The town has no loop of roads, so this one turns round by the harbour block and comes back along East Bay. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py mallaig.osm 57.00609 -5.83019 1700 2 --patches content/packs/mallaig/osm-patches.json`, then
`node tools/scenes/build_scene.mjs mallaig-route-1 "Mallaig" 57.00717 -5.82491 620 mallaig.osm`, on OpenStreetMap data
fetched 23 December 2026. Then `tools/centres/finish/split.py` for each `driving_practice:splitter` fix (the scene builder does not read that tag yet). Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Harbour Road). The map has no island here; the one the engine makes up by rule stood where the car's way goes.

The route files were generated from a short spec (`tools/centres/draft/specs/mallaig.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
