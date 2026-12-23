# How the Oban route was built

Route 1 (23 December 2026, the build-all order, row 221 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 10 recorded traces name Albany Street 10, Glenshellach Road 9, Shore Street 9, Lochavullin Road 8, Soroba Road 8, Combie Street 7, Glenshellach Terrace 7, Glencruitten Road 6. An older published route list (intensivelessons.co.uk, undated) names 28 roads, used for their names only. `content/sources/pass2/oban-evidence.json`.

## 2. Choose

Seven of the eight roads used most join up as one loop: Albany Street, Shore Street, Combie Street, Soroba Road, Lochavullin Road, Glenshellach Road and Glenshellach Terrace. Only Lynn Road, High Street and Argyll Square link them, two of them on the older list. 2.9 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py oban.osm 56.41101 -5.47486 1700 2 --patches content/packs/oban/osm-patches.json`, then
`node tools/scenes/build_scene.mjs oban-route-1 "Oban" 56.41191 -5.47486 1000 oban.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Albany Street). A short unnamed link of this road: the route planner will not route through an unnamed way under 40 m, so it takes its road's name (Combie Street).

The route files were generated from a short spec (`tools/centres/draft/specs/oban.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
