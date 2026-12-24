# How the Crewe route was built

Route 1 (22 December 2026, the build-all order, row 132 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives 6 Nile Street, CW2 7LL; DVSA's position (4,725 tests) is at the corner of Nile Street and
Nelson Street, where OpenStreetMap has the centre's building. routepov.com has 45 traces and lists the eight roads
used most. One source, so every road is likely. `content/sources/pass2/crewe-evidence.json`.

## 2. Choose

Near the centre the traced roads are Nile Street, Nelson Street, Brooklyn Street, Edleston Road and Nantwich Road;
West Street, Middlewich Road and Crewe Road are 1 km or more out. A loop on those alone (Nile Street, Brooklyn Street,
Nantwich Road, Edleston Road, back by Stalbridge Road and Nelson Street) is about 2.2 km, too short for eight
challenges 300 m apart. Walthall Street (not among the eight) lengthens it west of the centre: 2.8 km, 50.3% on traced
roads, started a little further east on Nile Street to reach the bar.

## 3. Build

`node tools/scenes/build_scene.mjs crewe-route-1 "Crewe test centre" 53.0912 -2.4437 800 <osm> 53.08977,-2.4434 53.08977,-2.4425`
on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles round 53.0912, -2.4437, half 800 m). No
map fixes. Each challenge is the finished form of one already in use (the route file names them), placed on the
planned way.

## 4. Check and drive

See `ROUTES.md`.
