# How the Kingussie route was built

Route 1 (23 December 2026, the build-all order, row 240 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 3 recorded traces name High Street 3, Kingussie Road 3, Main Street 3, Newtonmore Road 3, Perth Road 3, Ruthven Road 3, Market Lane 2, Raliabeag Road 2. An older published route list (intensivelessons.co.uk, undated) names 12 roads, used for their names only. `content/sources/pass2/kingussie-evidence.json`.

## 2. Choose

High Street, Ruthven Road and Newtonmore Road are on all 3 traces and Market Lane on 2. The older list adds Middle Terrace, East Terrace, Garraline Terrace, Duke Street and Spey Street, which make a loop inside the town. The other traced roads are the A86 to Newtonmore and Perth Road, 5 km away. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py kingussie.osm 57.0786 -4.05379 1700 2`, then
`node tools/scenes/build_scene.mjs kingussie-route-1 "Kingussie" 57.0795 -4.05131 620 kingussie.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/kingussie.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
