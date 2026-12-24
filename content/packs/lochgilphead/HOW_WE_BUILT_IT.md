# How the Lochgilphead route was built

Route 1 (23 December 2026, the build-all order, row 235 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre (23 December 2026) gives this address and car tests; the position is DVSA's (content/centres/test-centres.json). routepov.com's 4 recorded traces name Highbank Park 4, Lochnell Street 4, Manse Brae 4, Poltalloch Street 4, Argyll Street 2, Bishopton Road 2, Cairnbaan Bridge 2, Cairnbaan Lea 2. An older published route list (intensivelessons.co.uk, undated) names 13 roads, used for their names only. `content/sources/pass2/lochgilphead-evidence.json`.

## 2. Choose

Lochnell Street, Manse Brae and Poltalloch Street are on all 4 traces and Bishopton Road on 2; with Oban Road, on the older list, and 600 m of the A816 they make one loop round the town. Highbank Park, on all 4, is a dead end off it. Cairnbaan is 4 km away. 3.0 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py lochgilphead.osm 56.03624 -5.42767 1700 2 --patches content/packs/lochgilphead/osm-patches.json`, then
`node tools/scenes/build_scene.mjs lochgilphead-route-1 "Lochgilphead" 56.0392 -5.43378 850 lochgilphead.osm`, on OpenStreetMap data
fetched 23 December 2026. Map fixes: A short unnamed link of the A83 at the A816 mini-roundabout: the route planner will not route through an unnamed way under 40 m, so it takes its road number. The A83's end brought on to the mini-roundabout, in place of the few metres taken out. The A83's last few metres to the middle of the mini-roundabout: they lie wholly inside the junction, and the planner drove them out and back. Without them the road beyond meets the junction itself.

The route files were generated from a short spec (`tools/centres/draft/specs/lochgilphead.spec.json`) with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
