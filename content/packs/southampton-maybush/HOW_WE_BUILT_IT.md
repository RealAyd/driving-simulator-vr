# How the Southampton (Maybush) route was built

Route 1 (21 December 2026, the build-all order, row 46 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Green Lane, Maybush (8,954 tests); routepov.com gives Green Lane and all 15 traces use Green Lane
and Romsey Road; drivingtesttips.biz's Maybush routes all leave and return by them. `content/sources/pass2/southampton-maybush-evidence.json`.

## 2. Choose

The planner cannot turn between Romsey Road and Rownhams Road at their lights (the angle is too sharp), so the
written routes' Rownhams Road loop could not be driven. The loop chosen: Green Lane to Romsey Road, north-west to Upper
Brownhill Road (the written routes' way by Jupiter Road), east to the Lord's Hill Centre, back by Lord's Hill Way (traced)
and the Lord's Hill Roundabout, and down Romsey Road to Green Lane. Romsey Road is driven both ways between Green Lane
and Upper Brownhill Road.

## 3. Build

`node tools/scenes/build_scene.mjs southampton-maybush-route-1 "Southampton (Maybush)" 50.93369 -1.45286 1100 so.osm 50.93369,-1.45286`
on OpenStreetMap data fetched 21 December 2026 (`fetch_osm.py`, 3 x 3 tiles, half 1100 m). No map fixes. The white
car at the Lord's Hill Centre roundabout is given the ring's own line past the entry: the planner will not use the
ring's short unnamed east side, and its planned way cut back through the car's entry.

## 4. Check and drive

See `ROUTES.md`.
