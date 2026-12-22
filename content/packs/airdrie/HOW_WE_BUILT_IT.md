# How the Airdrie route was built

Route 1 (22 December 2026, the build-all order, row 88 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

7 Aitchison Street, Sword Street, Airdrie, ML6 0DA, the site not moved. One source names roads: routepov.com's 20 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/airdrie-evidence.json`.

## 2. Choose

Aitchison Street, Alexander Street, Deedes Street and High Street are the four most used roads in the traces and make a loop round the town centre with the one-way streets (Bank Street, South Bridge Street) closing it. The west end is turned by Kippen Street and Kennedy Drive.

## 3. Build

`node tools/scenes/build_scene.mjs airdrie-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 55.867, -3.988, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
