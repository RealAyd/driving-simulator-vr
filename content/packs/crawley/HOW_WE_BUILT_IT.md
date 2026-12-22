# How the Crawley route was built

Route 1 (22 December 2026, the build-all order, row 62 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chester and Worthing routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is at The Pavillions on Brighton Road, Pease Pottage (7,869 tests, RH11 9BJ); routepov.com gives Unit
2, The Pavillions, Brighton Road, Pease Pottage, and all 28 of its traces (updated 3 August 2026) use Brighton Road and
the Pease Pottage Interchange. No sign of a move. One source, so every road is likely.
`content/sources/pass2/crawley-evidence.json`.

## 2. Choose

Pease Pottage is south of the M23's junction 11, and every traced road in Crawley itself (Crawley Avenue, Southgate
Avenue, Gatwick Road, Haslett Avenue East) is beyond the Pease Pottage Interchange, a signalled gyratory the planner
would have to circle. South of it the traced roads are Brighton Road, Horsham Road and Bellevue Farm Road. Old Brighton
Road (South) is a dead end, so Horsham Road makes no loop. Bellevue Farm Road does, with Grace Holland Avenue, round
the Woodgate estate: the route goes out along Brighton Road through the Horsham Road roundabout, right at the Bellevue
Farm Road roundabout, round that loop, and back the same way, turning right into The Pavillions. No U-turn, nothing
through the Interchange, 77% on traced roads. Each Brighton Road roundabout is met from both sides.

The signal crossing on Brighton Road between the two roundabouts is 90 m from each, too close to either to be a
challenge of its own on a route this short; the car stops at it when it is red.

## 3. Build

`node tools/scenes/build_scene.mjs crawley-route-1 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`,
4 x 4 tiles round 51.08094, -0.20175, half 1400), with The Pavillions' service ways (146352425, 146352424) included so
the route can end in the test centre. No map fixes, and the car's line is as planned. The drive starts on Brighton Road
35 m south of The Pavillions, facing north.

What the traffic drives needed: background traffic kept back from both roundabouts along the scripted cars' ways in
(a stream of it held the learner's car 49 seconds at the Bellevue Farm Road roundabout on the way back, and one car
came round into the picture); the second pedestrian on Grace Holland Avenue, not on Bellevue Farm Road by the
roundabout (a queue there slowed the car and the pedestrian was past their mark); and the cyclist at the pull-up made
to hold back behind the learner's car (yields), because in one traffic pattern a car ahead stands at the Grace Holland
Avenue junction and the cyclist rode into the back of the learner's car.

## 4. Check and drive

See `ROUTES.md`.
