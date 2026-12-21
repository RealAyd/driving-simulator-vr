# How the Mitcham (London) route was built

Route 1 (21 December 2026, the build-all order, row 15 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`.

## 1. The site, and the evidence (pass 2)

DVSA's entry is by Mitcham Common (CR0 3AQ); routepov.com's page for Mitcham (London) gives 101 Waddon Way, Croydon,
and all 19 traces start there, 4 km south. The traces were followed: the scene and the route start on the access road
off Purley Way by 101 Waddon Way. The doubt is recorded in the evidence file and `ROUTES.md`.

## 2. Choose

A loop on the two roads every trace uses (Purley Way, Waddon Way) closed by Edgehill Road and Pampisford Road: the
centre's lights on to Purley Way, the Edgehill Road mini-roundabout, Pampisford Road for the pull-up and a pedestrian,
the Haling Park Road roundabout on to Waddon Way, and the Purley Way lights back. Brighton Road, Foxley Lane and the
Purley Road roads are 1 to 2 km south and east.

## 3. Build

`node tools/scenes/build_scene.mjs mitcham-london-route-1 ...` on OpenStreetMap data fetched 21 December 2026. The
lights challenges stop where the car stops (5 m short of the OpenStreetMap stop line): a pause at the line itself was
never reached and the drive stood at red.

## 4. Check and drive

The checker meets every rule. The right-answers drive hits the Haling Park Road roundabout's splitter bollards
(roundabout lane path), crosses a red light at Edgehill Road and touches the pavement turning on to Purley Way.
Unlisted; see `ROUTES.md`.
