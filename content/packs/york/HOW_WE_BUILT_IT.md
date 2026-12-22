# How the York route was built

Route 1 (22 December 2026, the build-all order, row 76 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

DVSA's position is by Monks Cross Drive, Huntington (YO32 9GW, 7,121 tests); routepov.com gives Arabesque House
(Unit 2), Monks Cross Drive, and its traces start and end there. One source (27 recorded traces), so every road is
likely. `content/sources/pass2/york-evidence.json`.

## 2. Choose

Monks Cross Drive and Jockey Lane are on every trace, Malton Road on 23 and New Lane on 20. The loop takes them in
turn: down Monks Cross Drive, west along Jockey Lane, south down New Lane, north-east along Malton Road and back up
Jockey Lane's dual carriageway. Every junction on it is a roundabout, a mini-roundabout or lights: the retail park has
no give way junction on the traced roads, so there is no emerging and no right turn across traffic. The loop goes
round this way so that both left turns (the mini-roundabout, the lights) and the Malton Road roundabout's first exit
are plain; the one right turn is the Jockey Lane roundabout's third exit. The other way round would turn right at the
lights off Malton Road and right at the Malton Road roundabout.

The drive starts on Monks Cross Drive beside the test centre, south of the small roundabout the centre's car park
opens on to (the car park's way out is an unnamed service road), and ends there.

## 3. Build

`python3 -I tools/centres/fetch_osm.py york.osm 53.9870 -1.0480 1300 3`, then
`node tools/scenes/build_scene.mjs york-route-1 "York" 53.9833 -1.0510 800 york.osm 53.98800,-1.04830 53.98700,-1.04760`
on OpenStreetMap data fetched 22 December 2026. No map fixes.

The road users' paths: the cars' are planned on the scene's lanes as the learner's car's way is (round the
roundabouts and over the mini-roundabout); the pedestrians' go straight across; the cyclist's is the car's own lane
eased out round it at the kerb.

## 4. Check and drive

See `ROUTES.md`.
