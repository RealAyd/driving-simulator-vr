# How the St Albans route was built

Route 1 (22 December 2026, the build-all order, row 84 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Beauver House, 6 Bricket Road, St Albans, AL1 3JX, the site not moved. One source names roads: routepov.com's 15 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/st-albans-evidence.json`.

## 2. Choose

All eight traced roads are within 900 m of the centre. A loop north to Hatfield Road, down St Peter's Street, along London Road and back by Victoria Street uses five of them and is 2.5 km. Holywell Hill and St Stephen's Hill lead south out of the loop, and Marlborough Road is one way southbound; they are left for a second route.

## 3. Build

`node tools/scenes/build_scene.mjs st-albans-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 51.7525, -0.333, half 900 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
