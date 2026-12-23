# How the Berwick-On-Tweed route was built

Route 1 (23 December 2026, the build-all order, row 204 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Moved. gov.uk's Find a driving test centre (23 December 2026) still heads the entry with Tweedmouth Industrial Estate, Northumberland Street, TD15 2UY, but says tests are at Berwick Sports and Leisure Centre, Northumberland Road, TD15 2AS, from 24 September 2025. Built for the leisure centre. 15 traces. `content/sources/pass2/berwick-on-tweed-evidence.json`.

## 2. Choose

`tools/centres/draft/loops.mjs` searched the scene's roads for loops from the test centre and back, weighing the share on traced roads, the places a test meets and how little road is driven twice. `auto.mjs` then tried every place on the best loops as a challenge. Down Northumberland Road and through Tweedmouth by Main Street and Union Brae, round Ord Drive to the A698 roundabout, along Cornhill Road and Etal Road and back by Cemetery Lane. It takes the retail park roundabout southbound: northbound the car cannot clear the island there.

## 3. Build

`python3 -I tools/centres/fetch_osm.py berwick-on-tweed.osm 55.75652 -2.00907 1500 3 --patches content/packs/berwick-on-tweed/osm-patches.json`, then
`node tools/scenes/build_scene.mjs berwick-on-tweed-route-1 "Berwick-On-Tweed" 55.75652 -2.00907 1300 berwick-on-tweed.osm - - 909271920` on OpenStreetMap data fetched 23 December 2026.
Map fixes: 14 in `osm-patches.json`, each with its reason (short unnamed links named, so the planner will drive them, and the test centre’s way in named "Driving Test Centre").

The route files were generated from `tools/centres/draft/specs/berwick-on-tweed.spec.json` with `tools/centres/draft/gen.mjs`.

## 4. Check and drive

See `ROUTES.md`.
