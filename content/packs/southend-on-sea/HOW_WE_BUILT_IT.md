# How the Southend-on-Sea route was built

Route 1 (22 December 2026, the build-all order, row 131 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives The Tickfield Centre, Tickfield Industrial Estate, Tickfield Avenue, SS2 6LL; DVSA's
position (4,797 tests) is on Tickfield Avenue by Penhurst Avenue. routepov.com has 10 traces (few) and lists the eight
roads used most. One source, so every road is likely. `content/sources/pass2/southend-on-sea-evidence.json`.

## 2. Choose

The traced roads make a ring round the centre: East Street, Sutton Road, Eastern Avenue, Priory Crescent and Victoria
Avenue, with London Road and Queensway 1 km south. The ring is driven anticlockwise, 2.9 km and 96% on traced roads:
clockwise, the planner cannot turn right from Victoria Avenue into Priory Crescent. It has two roundabouts (East Street
and Sutton Road, small; Sutton Road and Eastern Avenue, larger, taken by its first exit).

## 3. Build

`node tools/scenes/build_scene.mjs southend-on-sea-route-1 "Southend-on-Sea test centre" 51.5501 0.7104 800 <osm> 51.5485,0.7090 51.5490,0.7100`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 51.5501, 0.7104, half 800 m). No
map fixes. The start is put exactly on the lane the way begins in: Tickfield Avenue is driven out and back, and a
start between the two lanes was taken for a car on the way back. Each challenge is the finished form of one already
in use (the route file names them), placed on the planned way.

## 4. Check and drive

See `ROUTES.md`.
