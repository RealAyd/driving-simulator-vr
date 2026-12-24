# How the Stoke-on-Trent (Newcastle-Under-Lyme) route was built

Route 1 (22 December 2026, the build-all order, row 80 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bradford (Thornbury) and York routes.

## 1. The site, and the evidence (pass 2)

DVSA's position (ST4 6PQ, 7,098 tests) is beside Lyme Drive, the loop road between Clayton Lane and the A34 Newcastle
Road; routepov.com gives Parklands, Clayton Lane, Trent Vale ST4 6PQ, and the trace read there starts and ends on Lyme
Drive. One source (15 recorded traces), so every road is likely.
`content/sources/pass2/stoke-on-trent-newcastle-under-lyme-evidence.json`.

## 2. Choose

Lyme Drive has two ways out: left only on to the A34's northbound carriageway, and the give way junction on Clayton
Lane. The A34 is a dual carriageway with signalled junctions and no way back west for a kilometre and a half (the next
is the Grosvenor roundabout in Newcastle, with its underpass): the kinds of place earlier builds could not drive. So
the route goes the other way, west, on the two traced roads that are neither: Clayton Lane (14 of 15) and Clayton Road
(15 of 15).

Clayton Lane's name follows a side road south-west through Clayton to a give way junction on Clayton Road; the main
line carries on west as Stafford Avenue to the roundabout on Clayton Road. The loop uses both: out by Stafford Avenue,
Lilleshall Road and Buckmaster Avenue (not on the list, 1.0 km, taken to reach Clayton Road further north so that the
roundabout and the lights are both passed going south, with a right turn off the main road and a left turn on to the A
road on the way), then south down Clayton Road and back along Clayton Lane. This way round, the turn on to the A road
and the turn off it are both left turns, the roundabout is taken ahead, and the lights are passed ahead; the other way
round would turn right on to Clayton Road out of Clayton Lane and right off it into Buckmaster Avenue, both across a
40 mph road.

The order of the eight follows the roads. The pull-up is on Clayton Lane's last straight, past the parked cars and
26 m short of Stafford Crescent, on clear kerb. The last two junctions (right at the end of Clayton Lane, left into
Lyme Drive) are driven but not assessed: both are within 300 m of the pull-up or of each other.

## 3. Build

`python3 -I tools/centres/fetch_osm.py stoke.osm 52.9975 -2.2150 1300 3` (OpenStreetMap data fetched 22 December 2026),
then
`node tools/scenes/build_scene.mjs stoke-on-trent-newcastle-under-lyme-route-1 "Stoke-on-Trent (Newcastle-Under-Lyme)" 52.99545 -2.21836 800 stoke.osm 52.99670,-2.21290 52.99620,-2.21269`.
No map fixes were needed.

The road users' paths: the cars' on Clayton Lane, Stafford Avenue and Clayton Road are the roads' own centrelines
offset into the left lane; the roundabout car's is planned on the scene's lanes as the learner's car's way is (in from
Clayton Road's southern arm, round past the northern entry, off into Stafford Avenue); the pedestrian's goes straight
across the zebra; the cyclist's is the car's own lane eased out round the car at the kerb.

## 4. Check and drive

See `ROUTES.md`.

## 5. List

The button, the centre's name and the route's evidence entry (the checker's numbers for this route, added to
`src/decision/routeEvidence.json` by hand in the tool's shape). The route list in `public/integrations` is left for the
main session to regenerate.
