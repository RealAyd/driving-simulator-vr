# How the Halifax route was built

Route 1 (22 December 2026, the build-all order, row 124 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

gov.uk's Find a driving test centre gives 11 Cross Street West, Pellon, Halifax HX2 0HA (read 22 December 2026);
DVSA's position (4,959 tests) is on the building OpenStreetMap names Driving Test Centre, and routepov.com gives the
same address, with Cross Street West, Pellon Lane and Pellon New Road on all 5 traces. One source, so every road is
likely. `content/sources/pass2/halifax-evidence.json`.

## 2. Choose

Moor End Road, Pellon New Road and Pellon Lane are one line through the junction at the top of Cross Street West;
Stretchgate Lane leaves Pellon New Road and ends at a mini-roundabout to the west. The loop goes east along Pellon New
Road and back by Mount Pellon, west along Moor End Road, and back by Ryecroft Lane, Rye Lane, Highroad Well Lane and
Stretchgate Lane. 2.4 km. Pellon Lane east to the Queen's Road lights, with a way back by Hanson Lane, came to under
half on traced roads; Aachen Way, Broad Street and Burnley Road are in the town centre, outside the scene.

## 3. Build

`python3 -I tools/centres/fetch_osm.py hfx.osm 53.72989 -1.89145 1000 3`, then
`node tools/scenes/build_scene.mjs halifax-route-1 "Halifax" 53.72989 -1.89145 1000 hfx.osm` on OpenStreetMap data
fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
