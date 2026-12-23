# How the Kirkcaldy route was built

Route 1 (22 December 2026, the build-all order, row 122 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 10 Randolph Place, Kirkcaldy, Fife KY1 2YX (read 22 December 2026); DVSA's
position (5,209 tests) is on the building OpenStreetMap names Kirkcaldy Driving Test Centre, and routepov.com gives the
same address, with Randolph Place and Randolph Road on all 25 traces. One source, so every road is likely.
`content/sources/pass2/kirkcaldy-evidence.json`.

## 2. Choose

Randolph Place, Randolph Road and the Gallatown Roundabout are the traced roads in reach; Dysart Road, Townhead, Wester
Bogie Road, Abbotshall Road and Chapel Level are outside the scene. The loop goes out by Randolph Road and the
Gallatown Roundabout and comes back up the length of Randolph Place. Rosslyn Street joins the two; the block of Oswald
Road, Miller Street and Pottery Street is added to make room for eight challenges (see ROUTES.md, "Why this loop").
2.7 km.

## 3. Build

`python3 -I tools/centres/fetch_osm.py kirk.osm 56.13836 -3.12527 1000 3 --patches content/packs/kirkcaldy/osm-patches.json`,
then `node tools/scenes/build_scene.mjs kirkcaldy-route-1 "Kirkcaldy" 56.13836 -3.12527 1000 kirk.osm 56.13841,-3.12543 56.13819,-3.12582 42473270`
on OpenStreetMap data fetched 22 December 2026. One map fix: the test centre's way in is named "Driving Test Centre".

## 4. Check and drive

See `ROUTES.md`.
