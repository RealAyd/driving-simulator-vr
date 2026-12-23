# How the Campbeltown route was built

Route 1 (23 December 2026, the build-all order, row 242 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Witchburn Road 9, Kinloch Road 8, Dalaruan Street 7, Esplanade 7, High Street 7, Kilkerran Road 7, Millknowe Road 7, Hall Street 6. An older published route list (intensivelessons.co.uk, undated) names 29 roads, used for their names only. `content/sources/pass2/campbeltown-evidence.json`.

## 2. Choose

Kinloch Road is on 8 of the 10 traces, and Dalaruan Street, the Esplanade, High Street, Kilkerran Road and Millknowe Road on 7: they make one loop round the north of the town. Witchburn Road, on 9, belongs to a loop round the south that would take the drive over 6 km. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py campbeltown.osm 55.42417 -5.6035 1700 2 --patches content/packs/campbeltown/osm-patches.json`, then
`node tools/scenes/build_scene.mjs campbeltown-route-1 "Campbeltown" 55.42588 -5.60492 730 campbeltown.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Kilkerran Road).

The route files were generated from a short spec (`tools/centres/draft/specs/campbeltown.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
