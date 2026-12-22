# How the Inverness (Longman Drive) route was built

Route 1 (22 December 2026, the build-all order, row 164 of `content/centres/BUILD_ALL.md`), by
`../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 4 Longman Drive, Inverness IV1 1SU (read 22 December 2026). DVSA's position
(2,933 tests) is there. routepov.com's page still prints an address on Seafield Road (IV1 1SG). Longman Drive is on
all 15 traces and Seafield Road is not among the eight roads used most, so the traces are read as starting from the
current site on Longman Drive. One source, so every road is likely.
`content/sources/pass2/inverness-longman-drive-evidence.json`.

## 2. Choose

Longman Drive, Henderson Drive, Henderson Road and Lotland Street, four of the five roads used most, close into one
loop round the test centre, so the whole route is on traced roads. It is driven clockwise: that gives a right turn
across oncoming traffic and three right turns out of give-way ends, where the other way round has only lefts. Shore
Street, Chapel Street and the Shore Street Roundabout are towards the town and the Raigmore Interchange is outside the
scene; reaching them leaves the traced roads.

## 3. Build

`python3 -I tools/centres/fetch_osm.py inverness-longman-drive.osm 57.49256 -4.22904 1100 4`, then `tools/scenes/build_scene.mjs inverness-longman-drive-route-1` round the same point, on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
