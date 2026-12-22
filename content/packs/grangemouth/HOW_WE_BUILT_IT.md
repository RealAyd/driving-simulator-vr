# How the Grangemouth route was built

Route 1 (22 December 2026, the build-all order, row 136 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Unit 7, Grangemouth Business Centre, 3 Roseland Hall, FK3 8WJ; DVSA's position (4,615
tests) is beside Roseland Hall. routepov.com has 25 traces and lists the eight roads used most. One source, so every
road is likely. `content/sources/pass2/grangemouth-evidence.json`.

## 2. Choose

Roseland Hall and Caledon Green lead only to the roundabout on Beancross Road. North of it is Earl's Gate Roundabout
(large, signalled, over the M9) and Earl's Road; Station Road, Bo'ness Road and Inchyra Road are 1 km or more east. The
loop goes south instead: Beancross Road, Newlands Road and back round Chisholm Place, 2.6 km, 68% on traced roads.

## 3. Build

`node tools/scenes/build_scene.mjs grangemouth-route-1 "Grangemouth test centre" 56.0090 -3.7364 850 <osm> 56.01120,-3.74050 56.01082,-3.73977`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 56.0090, -3.7364, half 850 m). No
map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the
planned way.

## 4. Check and drive

See `ROUTES.md`.
