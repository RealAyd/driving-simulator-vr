# How the Bradford (Thornbury) route was built

Route 1 (22 December 2026, the build-all order, row 77 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth and Chingford (London) routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives The Courtyard, Midpoint, Thornbury, Bradford BD3 7AY (read 22 December 2026). DVSA's
position (7,107 tests) is beside The Courtyard, a service road off the Mid Point roundabout; routepov.com gives the same
address and all 13 of its traces use Mid Point. One source names roads, so every road is likely.
`content/sources/pass2/bradford-thornbury-evidence.json`.

## 2. Choose

Mid Point has one way out: the lights on Dick Lane. North of them is the Thornbury junction, a signalled one-way system
where Leeds Road, Bradford Road, Gipsy Street and Dick Lane meet (the kind of place earlier builds could not drive as
depicted); the traces' other roads (Bradford Road, Gain Lane, Carr Road, Harrogate Road) all lie beyond it. So the route
goes south: left at the lights down Dick Lane (every trace's road; Gipsy Street, the only way north, is on 7 of 13, so
about half the traces leave this way), across to Leeds Road (12 of 13) by Nottingham Street, Derby Road and Thornbury
Street, north-east along Leeds Road, and back to Dick Lane by Lower Rushton Road. A simple loop, 2.5 km, with no
roundabout, dual carriageway or grade-separated junction on it.

The order of the eight follows from the 300 m spacing: the lights at the way out, then the zebra, then the first right
turn (said just past Lower Rushton Road, so that "the next road on the right" is Nottingham Street); the pull-up comes
last, on Dick Lane past Rowan Avenue, because Lower Rushton Road is too short to hold it between two junction
challenges. The lights back into Mid Point are driven but not assessed (they are within 300 m of the pull-up).

## 3. Build

`python3 -I tools/centres/fetch_osm.py bt.osm 53.79869 -1.70489 1100 3` (OpenStreetMap data fetched 22 December 2026),
then `node tools/scenes/build_scene.mjs bradford-thornbury-route-1 "Bradford (Thornbury)" 53.79635 -1.70869 600 bt.osm 53.798280,-1.704282 53.798591,-1.705590`.
No map fixes were needed. The scene's lights at Mid Point stop Mid Point's way out and Gipsy Street; Dick Lane
southbound has no stop line there on the map, so the first challenge keeps background traffic off that approach.

The road users' paths are the roads' own centrelines offset into the left lane (a planned path turns off at the first
junction it meets), the pedestrian's straight across the zebra, and the cyclist's the car's own lane eased out round
the car at the kerb.

## 4. Check and drive

See `ROUTES.md`.

## 5. List

The button, the centre's name, the route's evidence entry (the checker's `--json` output for this route, added to
`src/decision/routeEvidence.json`), this centre's entry in `public/integrations/centre-routes.json` (added by hand in
the tool's shape: a full `node tools/centres/centre_routes.mjs` run takes longer than this build had, *to regenerate
after merging*) and `python3 -I tools/centres/centre_roads.py bradford-thornbury`.
