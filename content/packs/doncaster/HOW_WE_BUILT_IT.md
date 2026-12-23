# How the Doncaster route was built

Route 1 (22 December 2026, the build-all order, row 63 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chester and Worthing routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is in Shaw Wood Business Park (7,865 tests, DN2 5YL); routepov.com gives Units 10 and 11, Heather
Court, Shaw Wood Business Park, Shaw Wood Way, and all 5 of its traces (updated 3 November 2026) use Shaw Wood Way and
Leger Way. No sign of a move. One source and only 5 traces, so every road is likely and the evidence is thin.
`content/sources/pass2/doncaster-evidence.json`.

## 2. Choose

Shaw Wood Way opens on to Leger Way 110 m south of the Thorne Road roundabout. The traced roads north of it make one
loop: Thorne Road north-east to the Wheatley Hall Road roundabout, Wheatley Hall Road north-west to the Clay Lane
Roundabout, Barnby Dun Road south-west to its mini-roundabout on Thorne Road, and Thorne Road east back to Leger Way.
Every metre of it is on a traced road. The Armthorpe Road Roundabout and Armthorpe Road are 900 m south down Leger Way
(for a second route); Bawtry Road is 2 km out.

## 3. Build

`node tools/scenes/build_scene.mjs doncaster-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 4 x 4 tiles round 53.54303, -1.08653, half 1400). No map fixes, and the car's line is as planned.
At the Leger Way roundabout on the way back the examiner says "turn right" with no exit number: the map has two service
roads off the roundabout that the scene does not build, so a count from the scene would be wrong on the ground.
The route ends 80 m into Shaw Wood Way.

## 4. Check and drive

See `ROUTES.md`.
