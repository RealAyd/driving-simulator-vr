# How the Erith (London) route was built

Route 1 (22 December 2026, the build-all order, row 126 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre lists Erith (London) at Crabtree, Manor Way North, Erith (read 22 December 2026);
DVSA's position (4,921 tests, DA17 6LJ) is at the north end of Crabtree Manorway North, and routepov.com gives the same
address, with that road on all 37 traces. One source, so every road is likely.
`content/sources/pass2/erith-london-evidence.json`.

## 2. Choose

Crabtree Manorway North, Anderson Way and Picardy Manorway are on every trace, and Lower Road on 29. Church Manorway and
Mulberry Way close the loop on the east. 4.3 km. The shorter loop by Bronze Age Way would be nearly all on traced roads,
but the planner cannot turn on to it from Anderson Way (the slip leaves a few metres from where the road splits).

## 3. Build

`python3 -I tools/centres/fetch_osm.py erith2.osm 51.4985 0.1615 1150 3`, then
`node tools/scenes/build_scene.mjs erith-london-route-1 "Erith (London)" 51.4985 0.1615 1150 erith2.osm 51.502175,0.163549 51.5010,0.1632`
on OpenStreetMap data fetched 22 December 2026. The scene is centred south of the test centre, to take in Lower Road.
No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
