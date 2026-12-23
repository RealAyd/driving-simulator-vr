# How the Darlington route was built

Route 1 (22 December 2026, the build-all order, row 85 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

DVSA, High Point Business Park, Yarm Road, Darlington, DL1 4PW, the site not moved. One source names roads: routepov.com's 16 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/darlington-evidence.json`.

## 2. Choose

Yarm Road is the one traced road within reach: the centre is at the east end of town, and the other seven are 2 to 4 km west, beyond a loop of this length. The loop keeps to Yarm Road as far as the Geneva Road lights (the first signalled junction west of the centre) and comes back by Geneva Road, Harris Street and Estoril Road, so that 61% is on Yarm Road.

## 3. Build

`node tools/scenes/build_scene.mjs darlington-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 54.5185, -1.515, half 1200 m). One map fix: the service road from the centre's car park to Yarm Road named "Driving Test Centre" (`osm-patches.json`), and built into the scene as a road.

## 4. Check and drive

See `ROUTES.md`.
