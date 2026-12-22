# How the Basildon route was built

Route 1 (22 December 2026, the build-all order, row 130 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Paycocke Road, SS14 3JS; DVSA's position (4,862 tests) is on the north side of Paycocke
Road, by a way in with a car park. routepov.com has 19 traces and lists the eight roads used most. One source, so
every road is likely. `content/sources/pass2/basildon-evidence.json`.

## 2. Choose

Paycocke Road, Gardiners Lane South, Honywood Road and Cranes Farm Road make a grid round the centre; East Mayne
closes it to the east through two large roundabouts. Broadmayne, Upper Mayne and Clay Hill Road are further south. The
loop keeps to the grid's west side and uses Christopher Martin Road (not among the eight) to reach Honywood Road
without a large roundabout: 3.2 km, 79% on traced roads, two mini-roundabouts, two sets of lights and a zebra.

## 3. Build

`node tools/scenes/build_scene.mjs basildon-route-1 "Basildon test centre" 51.5885 0.4873 750 <osm> 51.58935,0.48748 51.5889,0.48746 673316705`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py ... --patches content/packs/basildon/osm-patches.json`,
3 x 3 tiles round 51.5885, 0.4873, half 750 m). One map fix: the centre's way in (way 673316705) named "Driving Test
Centre" and kept in the scene, so the route leaves by it and ends in it. Each challenge is the finished form of one
already in use (the route file names them), placed on the planned way.

## 4. Check and drive

See `ROUTES.md`.
