# How the Gateshead route was built

Route 1 (22 December 2026, the build-all order, row 60 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bolton (Manchester) and Burgess Hill routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Waterside Drive, Dunston (8,109 tests, NE11 9HU); routepov.com names the centre Gateshead
(Elswick) at the same address, and its 18 traces (updated 19 October 2026) all use Waterside Drive and Wellington Road.
No sign of a move. One source, so every road is likely. `content/sources/pass2/gateshead-evidence.json`.

## 2. Choose

Wellington Road, Dunston Road, Dunston Bank and Whickham Highway make a loop south of the centre, closed by Knightside
Gardens, Maple Avenue, Cypress Crescent, Wilson Street and Ellison Road. Lobley Hill Road, the Lobley Hill Interchange
and Bensham Road are 2 to 3 km out. The loop has the lights at the foot of Dunston Bank, the Knightside Gardens
mini-roundabouts and the Ellison Road zebra.

## 3. Build

`node tools/scenes/build_scene.mjs gateshead-route-1 ...` on OpenStreetMap data fetched 21 December 2026
(`fetch_osm.py`, 4 x 4 tiles round 54.94992, -1.64814, half 1300, with `osm-patches.json`), with Waterside Drive's
service ways (233513369, 233513370) and Wellington Road's driveway (74327338, 334258524) included. One map fix: the
road past Waterside Drive is unnamed on the map (its businesses give Wellington Road as their address); unnamed, its
13 m piece under the railway bridge was taken for a link the planner will not drive, so nothing could leave the
centre. Named Wellington Road in our copy. The lights challenge stops where the car stops at the line.

## 4. Check and drive

See `ROUTES.md`.
