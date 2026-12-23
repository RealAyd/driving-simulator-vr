# How the Lichfield route was built

Route 1 (21 December 2026, the build-all order, row 52 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth and Bolton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Lower Sandford Street (8,490 tests); OpenStreetMap maps the DVSA building there, and all 14 of
routepov.com's traces use the street. One source, so every road is likely. `content/sources/pass2/lichfield-evidence.json`.

## 2. Choose

The most traced roads (Lower Sandford Street, Swan Road, The Friary, St John Street, the Western By-Pass, Friary Road)
make Lichfield's inner ring, so the loop goes round it. Birmingham Road (not in the traced list) joins The Friary's
south end to St John Street. Two shorter loops were tried and dropped: the ring alone through Swan Road is 2.1 km, too
short for eight challenges 300 m apart; Station Road (traced) only reaches a mini-roundabout the planner cannot go
round, and Walsall Road cannot be driven straight across the by-pass. Falkland Road (traced) is 1 km south and leads
away west.

## 3. Build

`node tools/scenes/build_scene.mjs lichfield-route-1 "Lichfield test centre" 52.6765 -1.8320 900 <osm> 52.68185,-1.8338 52.6810,-1.8350`
on OpenStreetMap data fetched 21 December 2026 (`tools/centres/fetch_osm.py`, 3 by 3 tiles).

## 4. Check and drive

See `ROUTES.md`.
