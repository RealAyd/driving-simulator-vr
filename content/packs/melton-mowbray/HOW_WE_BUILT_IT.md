# How the Melton Mowbray route was built

Route 1 (22 December 2026, the build-all order, row 171 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Phoenix House, Nottingham Road, Melton Mowbray LE13 0UL; DVSA's position agrees. routepov.com has 7 traces and lists the eight roads used most. One source, so every road is likely. `content/sources/pass2/melton-mowbray-evidence.json`.

## 2. Choose

Scalford Road and Nottingham Road are both traced and run north side by side from Norman Way; Tennyson Way and Kipling Drive join them at the top. That makes a loop of 3.1 km from the door to the door, 71% of it traced. The other traced roads (Pork Pie Way, Saxby Road, Burton Road, Burton Street) are on the far side of the town centre.

## 3. Build

`node tools/scenes/build_scene.mjs melton-mowbray-route-1 "Melton Mowbray test centre" 52.7721 -0.8912 800 <osm> 52.76904,-0.89224 52.76846,-0.89135 1107339627,426564621`
on OpenStreetMap data fetched 22 December 2026. The way in to the centre (OSM ways 1107339627 and 426564621) named "Driving Test Centre" (`osm-patches.json`). Each challenge is the finished form of one already in use (the route file names them), placed on the planned way.

## 4. Check and drive

Looking at every pause in the app for a hidden road user: not finished. The way's gap to every splitter bollard was measured
before driving. Results: `ROUTES.md`.
