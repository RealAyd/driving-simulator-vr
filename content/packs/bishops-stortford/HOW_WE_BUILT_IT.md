# How the Bishops Stortford route was built

Route 1 (22 December 2026, the build-all order, row 86 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

South Road, Bishops Stortford, CM23 3JQ, the site not moved. One source names roads: routepov.com's 15 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/bishops-stortford-evidence.json`.

## 2. Choose

London Road and South Road carry every trace. The loop keeps to London Road as far as Crescent Road and comes back to it at the mini-roundabout, by Avenue Road, Pine Grove, Thorn Grove and Hallingbury Road, so that 61% is on the two traced roads.

## 3. Build

`node tools/scenes/build_scene.mjs bishops-stortford-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 51.86, 0.165, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
