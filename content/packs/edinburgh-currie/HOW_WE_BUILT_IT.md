# How the Edinburgh (Currie) route was built

Route 1 (22 December 2026, the build-all order, row 72 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give 13-15 Bryce Road, Currie, EH14 5LT; OpenStreetMap has the test
centre at that address (7,475 tests). routepov.com's 37 traces are the one source, so every road is likely.
`content/sources/pass2/edinburgh-currie-evidence.json`.

## 2. Choose

Currie's traced roads within reach are Bryce Road, Lanark Road West, Curriehill Road and Riccarton Mains Road (the
others are towards the city, outside the scene). They make two small loops either side of Riccarton Mains Road, joined
at its roundabout by Riccarton Avenue. The route is the outer circuit of both: clockwise out by Bryce Road and back by
Riccarton Mains Road, each road driven once.

## 3. Build

`node tools/scenes/build_scene.mjs edinburgh-currie-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 55.8999, -3.30781, half 1300 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
