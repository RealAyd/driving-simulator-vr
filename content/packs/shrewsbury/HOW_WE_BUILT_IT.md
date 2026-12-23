# How the Shrewsbury route was built

Route 1 (22 December 2026, the build-all order, row 113 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

Settled on Stafford Drive. DVSA's position (content/centres/test-centres.json, SY1 3BF, 5,712 tests) is on the north side of Stafford Drive; routepov.com gives Stafford Drive, Battlefield Enterprise Park, SY1 3BF, and all 30 of its recorded traces use Stafford Drive and Knights Way. gov.uk's centre finder could not be read from this machine (to recheck there). One source, so every road is likely. `content/sources/pass2/shrewsbury-evidence.json`.

## 2. Choose

Stafford Drive and Knights Way are on every trace, Battlefield Way on 29 of 30 and Ellesmere Road on 26. The loop on them without the 60 mph Battlefield Link Road goes down Battlefield Way, west along Harlescott Lane (not on the list) and back up Ellesmere Road to its roundabout and Knights Way: 2.4 km, so the challenges sit at the 300 m spacing.

## 3. Build

`node tools/scenes/build_scene.mjs shrewsbury-route-1 "Shrewsbury" 52.7440 -2.7400 1000 s.osm 52.74598,-2.73646` on OpenStreetMap data fetched 22 December 2026.
Start {'x': 240.67, 'z': -252.89, 'headingDeg': 93.72}; through points [[375, -104], [368, 143], [40, 121], [-376, -11], [-196, -103], [98, -193], [310, -240], [250, -250]].

## 4. Check and drive

See `ROUTES.md`.
