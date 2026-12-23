# How the Edinburgh (Musselburgh) route was built

Route 1 (22 December 2026, the build-all order, row 64 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Crawley and Worthing routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is in Newhailes Industrial Estate, off Newhailes Road (7,800 tests, EH21 6SJ); routepov.com gives the
same address, and all 15 of its traces (updated 26 June 2026) use Newhailes Road. No sign of a move. One source, so
every road is likely. `content/sources/pass2/edinburgh-musselburgh-evidence.json`.

## 2. Choose

The traced roads run out from the centre like spokes: Newhailes Road (the A6095) west through its roundabout with
Newcraighall Road and on as Whitehill Street through Newcraighall; Edinburgh Road north-west; Bridge Street east. No
two are joined within reach except by roads that are not traced: the loops by Clayknowes Crescent and Eskview Terrace,
or by North High Street and Olive Bank Road, are 20 to 27% on traced roads. So the route goes out and back along the
A6095, turning round in Newcraighall by a small loop (right into Bauld Drive, right into Benhar Road, left back on to
Whitehill Street): no U-turn, 3.6 km, and all but the loop and the estate road on traced roads.

The roundabout where Newhailes Road meets Newcraighall Road has only its two Newhailes Road arms and three service
roads the scene does not build, so nobody crosses the car's way there: it is driven through, not a challenge.

## 3. Build

`node tools/scenes/build_scene.mjs edinburgh-musselburgh-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 4 x 4 tiles round 55.939207, -3.078418, half 1500; the scene is half 1100 round that point, 800 m
south-west of the centre, so it reaches Newcraighall), with `osm-patches.json` and the estate's road (way 168875599)
included. One map fix: that road has no name on the map and is named Driving Test Centre in our copy, so the planner can
leave by it and turn back into it. The car's line is moved 0.5 m right as it leaves the Olive Bank Road roundabout
northbound: the planned lane ran its centre over the kerb line for a moment there.

## 4. Check and drive

See `ROUTES.md`.
