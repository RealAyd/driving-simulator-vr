# How the Inveraray route was built

Route 1 (23 December 2026, the build-all order, row 245 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). An older published route list (intensivelessons.co.uk, undated) names 4 roads, used for their names only. `content/sources/pass2/inveraray-evidence.json`.

## 2. Choose

The older list's one route goes down Main Street South, right to Barn Park, right into Upper Riochan and right on to Barn Park again, as this one does. The road from Barn Park to the A819 and the A83 through the town close the loop. 3.6 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py inveraray.osm 56.23133 -5.07272 1700 2 --patches content/packs/inveraray/osm-patches.json`, then
`node tools/scenes/build_scene.mjs inveraray-route-1 "Inveraray" 56.22756 -5.07757 620 inveraray.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Church Square).

The route files were generated from a short spec (`tools/centres/draft/specs/inveraray.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
