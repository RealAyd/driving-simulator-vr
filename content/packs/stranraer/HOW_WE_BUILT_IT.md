# How the Stranraer route was built

Route 1 (23 December 2026, the build-all order, row 228 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Harbour Street 10, North Strand Street 10, Cairnryan Road 9, London Road 9, Port Rodie 9, Market Street 8, Stoneykirk Road 7, Agnew Crescent 6. An older published route list (intensivelessons.co.uk, undated) names 32 roads, used for their names only. `content/sources/pass2/stranraer-evidence.json`.

## 2. Choose

Port Rodie, Cairnryan Road, London Road, Market Street and Harbour Street are five of the eight roads used most. Ladies Walk joins Cairnryan Road to London Road; Stair Drive, on the older list, would do it 500 m sooner with less of both. Dalrymple Street, Lewis Street, Church Street, George Street and Queen Street, all on the older list, bring the loop back to the harbour. 4.2 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py stranraer.osm 54.90501 -5.02137 1700 2`, then
`node tools/scenes/build_scene.mjs stranraer-route-1 "Stranraer" 54.90232 -5.01825 900 stranraer.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: None.

The route files were generated from a short spec (`tools/centres/draft/specs/stranraer.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
