# How the Gosforth route was built

Route 1 (21 December 2026, the build-all order, row 35 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Cheetham Hill (Manchester) route.

## 1. The site, and the evidence (pass 2)

Settled on Sandy Lane. DVSA's position (content/centres/test-centres.json, 10,234 tests, NE3 5HB) is the car park off the south side of Sandy Lane; routepov.com gives Sandy Lane, Gosforth, NE3 5HB. gov.uk's centre finder could not be read from this machine (to recheck there). One source (6 recorded traces), so every road is likely. `content/sources/pass2/gosforth-evidence.json`.

## 2. Choose

Sandy Lane and Great North Road, both on every trace. Havannah Drive (not traced) is the nearest side road off Great North Road with a loop to turn in, so the route goes in and comes back out. Killingworth Way and Great Lime Road meet Sandy Lane at a signalled roundabout to the east (left out: roundabout lane paths are a known engine limit); Station Road, Church Avenue, Church Road and Front Street are further off.

## 3. Build

`node tools/scenes/build_scene.mjs gosforth-route-1 "Gosforth" 55.04157 -1.60909 1100 gosforth.osm 55.040887,-1.608839 55.040771,-1.609090 451586939`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes. The road users' paths
are planned on the scene's lanes (as the car's).

## 4. Check and drive

See `ROUTES.md`.
