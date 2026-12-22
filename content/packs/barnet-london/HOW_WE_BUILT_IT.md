# How the Barnet (London) route was built

Route 1 (21 December 2026, the build-all order, row 38 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chingford (London) and Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Western Parade by Raydean Road, off the Great North Road (EN5 1AD); routepov.com gives Raydean
House, 15-17 Western Parade, and drivingtesttips.biz's route lists start every route out of Raydean Road, left on to the
Great North Road, and end right off it into Raydean Road. Two sources: routepov.com's 24 recorded traces (road counts)
and drivingtesttips.biz's turn-by-turn lists for routes 4 to 9. `content/sources/pass2/barnet-london-evidence.json`.

## 2. Choose

The north-east loop of route lists 4 and 7 (Station Road, Warwick Road, Potters Lane, Meadway, Barnet Hill), all on
named roads, with the junctions the lists name: the Station Road lights, the end of Warwick Road, the Meadway lights and
Raydean Road. The west loop (Mays Lane, Barnet Road, Wood Street) is left for route 2.

## 3. Build

`python3 -I tools/centres/fetch_osm.py <scratch>/barnet.osm 51.6490 -0.1910 1000 3`, then
`node tools/scenes/build_scene.mjs barnet-london-route-1 "Barnet (London)" 51.6490 -0.1910 1000 <scratch>/barnet.osm
51.644724,-0.186367 51.645101,-0.185643` (the start on Raydean Road, facing the Great North Road), on OpenStreetMap data
fetched 21 December 2026. No map fixes. The pull-up is on Meadway, which has no cars parked at the kerb in the scene
(Warwick Road has them in three stretches); the pedestrian steps out on Station Road, clear of the zebra and of
Gloucester Road.

## 4. Check and drive

See `ROUTES.md`.
