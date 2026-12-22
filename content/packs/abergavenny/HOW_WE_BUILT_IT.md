# How the Abergavenny route was built

Route 1 (22 December 2026, the build-all order, row 134 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Station Road, NP7 5HT; DVSA's position (4,650 tests) is on Station Road, where
OpenStreetMap has the centre's building. routepov.com has 5 traces (very few) and lists eight roads. One source, so
every road is likely. `content/sources/pass2/abergavenny-evidence.json`.

## 2. Choose

Station Road meets Monmouth Road, which runs north into the town as Cross Street, Monk Street and Hereford Road (all
traced); Merthyr Road, Chapel Road, Avenue Road and Old Hereford Road are on the far side of the town. The way back
without a U-turn is Lower Monk Street and Holywell Road. That loop is 2.1 km: too short for eight challenges with a gap
for Skip ahead, so it is lengthened by Hereford Road, Park Road, King Street and Lion Street: 2.8 km, 54% on traced
roads.

## 3. Build

`node tools/scenes/build_scene.mjs abergavenny-route-1 "Abergavenny test centre" 51.8200 -3.0142 800 <osm> 51.81605,-3.0111 51.8159,-3.0122`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 51.8200, -3.0142, half 800 m). No
map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the
planned way.

## 4. Check and drive

See `ROUTES.md`.
