# How the Barnsley route was built

Route 1 (22 December 2026, the build-all order, row 67 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Chester and Worthing routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on West Road, Pogmoor (7,765 tests, S75 2DH); routepov.com gives West Road, Barnsley, S75 2DH, and
all 35 of its traces (updated 19 September 2026) use West Road and Pogmoor Road. No sign of a move. One source, so
every road is likely. `content/sources/pass2/barnsley-evidence.json`.

## 2. Choose

West Road ends on Pogmoor Road. Pogmoor Road north-east to the Gawber Road lights, Gawber Road west, and back by
Redbrook Road and Intake Lane (not traced) to Pogmoor Road make a 2.6 km loop, 54% on traced roads. Dodworth Road and
Broadway (the A628, with the motorway junction) are for a second route; Huddersfield Road, Keresforth Hill Road and Old
Mill Lane are 1 km and more out.

The left turn out of Intake Lane on to Pogmoor Road is 140 m before West Road, so only one of the two can be a
challenge: the left turn is, and the car makes the right turn into West Road unasked.

## 3. Build

`node tools/scenes/build_scene.mjs barnsley-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 4 x 4 tiles round 53.55471, -1.5033, half 1300). No map fixes. One instruction names the road, because
"the next road on the left" would be wrong there: Limes Avenue is 27 m before Intake Lane on the left. The cyclist at
the pull-up is started 6 seconds late: in traffic a car ahead held the learner's car up for 8 seconds on the way in, and
the cyclist had gone by before the question came. The right turn into West Road was built as the last challenge first:
with traffic a car from Warner Road, 27 m beyond West Road, came into the picture after the scripted car had gone by, so
the left turn out of Intake Lane took its place.

## 4. Check and drive

See `ROUTES.md`.
