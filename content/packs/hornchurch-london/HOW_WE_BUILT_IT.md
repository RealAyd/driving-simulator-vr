# How the Hornchurch (London) route was built

Route 1 (22 December 2026, the build-all order, row 100 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Station Lane (RM12 6JX, 6,310 tests); routepov.com gives 75 Station Lane and 16 traces that all
start and finish there. One source, so every road is likely. `content/sources/pass2/hornchurch-london-evidence.json`.

## 2. Choose

Station Lane (every trace) and High Street (15 of 16) carry the route: up Station Lane, west along High Street to the
lights where it becomes Hornchurch Road, and back along High Street by the shortest loop that needs no U-turn (Abbs
Cross Lane and Abbs Cross Gardens, neither traced). Upper Rainham Road, Roneo Corner, Elm Park Avenue and The Broadway
are 1 to 2 km out. Tried on the map and left: back by The Avenue or Appleton Way (under half on traced roads), and a
north loop by North Street and Westland Avenue (about half, with no lights on the way back).

## 3. Build

`fetch_osm.py` on OpenStreetMap data fetched 22 December 2026, then
`node tools/scenes/build_scene.mjs hornchurch-london-route-1 "Hornchurch (London)" 51.561057 0.217153 540 ...`, started
on Station Lane at the centre, facing north. The scene is built round a point north-west of the centre so that the
High Street loop fits in 540 m. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
