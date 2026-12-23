# How the Thurso route was built

Route 1 (23 December 2026, the build-all order, row 232 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 7 recorded traces name Castlegreen Road 7, Dale Road 7, Pennyland Drive 7, Smith Terrace 7, Olrig Street 6, Ormlie Road 6, Naver Road 5, Sir George's Street 5. An older published route list (intensivelessons.co.uk, undated) names 31 roads, used for their names only. `content/sources/pass2/thurso-evidence.json`.

## 2. Choose

Castlegreen Road, Dale Road, Pennyland Drive and Smith Terrace are on all 7 traces, Olrig Street on 6, Naver Road and Sir George's Street on 5: they join as one loop round the town. Princes Street, on the older list, closes it. 3.2 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py thurso.osm 58.59228 -3.53656 1700 2`, then
`node tools/scenes/build_scene.mjs thurso-route-1 "Thurso" 58.59228 -3.53656 1050 thurso.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/thurso.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
