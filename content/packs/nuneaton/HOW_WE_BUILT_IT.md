# How the Nuneaton route was built

Route 1 (22 December 2026, the build-all order, row 89 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

54 Vernons Lane, Stockingford, Nuneaton, CV10 8AA, the site not moved. One source names roads: routepov.com's 38 recorded traces, so every road is likely, none
confirmed. `content/sources/pass2/nuneaton-evidence.json`.

## 2. Choose

Vernons Lane, Beaumont Road, Tomkinson Road and Manor Court Road are four of the most used roads and all within 700 m. No single loop the planner can drive reaches eight challenges 300 m apart (the east loop alone is 2.1 km and fits seven), so the route is a figure of eight through the centre: a west loop by The Circle, Tomkinson Road and Barpool Road, then an east loop by Beaumont Road, Manor Court Road and Earls Road.

## 3. Build

`node tools/scenes/build_scene.mjs nuneaton-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 52.5245, -1.486, half 1000 m). One map fix, on two ways: the 58 m of unnamed road between the two named parts of Vernons Lane, by the Beaumont Road junction, named "Vernons Lane" (`osm-patches.json`); the planner does not drive an unnamed road.

## 4. Check and drive

See `ROUTES.md`.
