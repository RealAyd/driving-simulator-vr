# How the Glasgow (Shieldhall) route was built

Route 1 (22 December 2026, the build-all order, row 87 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Bogmoor Road, Shieldhall West, Glasgow, G51 4TH, the site not moved. One source names roads: routepov.com's 15 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/glasgow-shieldhall-evidence.json`.

## 2. Choose

Bogmoor Road has one way out, on to Renfrew Road, so every route starts there. A loop east along Renfrew Road, back by Langlands Drive and Hardgate Road to Shieldhall Road, and round the King's Inch Drive roundabout keeps 60% on the traced roads and brings in two signalled right turns, a zebra, the roundabout and the right turn into Bogmoor Road. Govan Road and Berryknowes Road are further east and south; they are left for a second route.

## 3. Build

`node tools/scenes/build_scene.mjs glasgow-shieldhall-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 55.861, -4.344, half 1200 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
