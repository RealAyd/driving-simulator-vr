# How the Taunton route was built

Route 1 (22 December 2026, the build-all order, row 82 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Newport (Gwent), York and Stoke-on-Trent routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Unit L2, Acres Hill Business Park, off Venture Way, TA2 8RX, and DVSA's position
(6,957 tests) is between Crown Close and Sovereign Way; routepov.com gives the same address, and the trace read there
starts and ends beside Sovereign Way and leaves north up Crown Close. One source (9 recorded traces), so every road is
likely. `content/sources/pass2/taunton-evidence.json`.

## 2. Choose

Crown Close, Venture Way and Priorswood Road are on every trace, and they make a loop: Venture Way runs from the
Nerrols Farm Roundabout on Priorswood Road round the trading estate to Priorswood Road again by the old road at its
west end. The longer roads on the list (Yallands Hill, the Western Relief Road, Obridge Viaduct with its signalled
junctions) lead away with no short way back; they are left for a second route.

The loop goes anticlockwise: left out of Crown Close, round by the west end, and back by the roundabout. This way
round, every junction is one where the car gives way (three give way lines and the roundabout), then a right turn off
the road from the roundabout. Clockwise, the same roads give one emerging turn, the roundabout's first exit and two
turns off main roads: a thinner mix, with three of the eight left to something stepping out.

The price is the roundabout's fourth exit, the kind of place earlier builds failed on; the planned line was drawn and
checked before anything else was built on it (round on the right-hand lane, off into Venture Way's single lane).

Eight directions 300 m apart leave no slack in 2.3 km. The third is given 48 m before Venture Way's last give way
line, so the turn on to the main road straight after it is driven, not assessed; the pull-up's direction comes 60 m
into Crown Close.

The drive starts on Sovereign Way, the centre's way out, so that it can end there too: the plan runs on only as far
as the last junction taken allows, and ending on Crown Close left no room for the pull-up.

## 3. Build

`python3 -I tools/centres/fetch_osm.py taunton.osm 51.0260 -3.0830 1400 3` (OpenStreetMap data fetched 22 December
2026), then
`node tools/scenes/build_scene.mjs taunton-route-1 "Taunton" 51.028572 -3.083784 520 taunton.osm 51.026641,-3.081228 51.027216,-3.081356`.
No map fixes were needed. (The scene's own start point is on Crown Close; the route sets its start on Sovereign Way.)

The road users' paths: the cars' on Venture Way and Priorswood Road are the roads' own centrelines offset into the left
lane; the roundabout car's is planned on the scene's lanes as the learner's car's way is (in from Venture Way, round
past the Priorswood Road entry, off up Priorswood Road); the pedestrian's goes straight across; the cyclist's is the
car's own lane eased out round the car at the kerb.

## 4. Check and drive

See `ROUTES.md`.

## 5. List

The button, the centre's name and the route's evidence entry (the checker's numbers for this route, added to
`src/decision/routeEvidence.json` by hand in the tool's shape). The route list in `public/integrations` is left for the
main session to regenerate.
