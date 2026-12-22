# How the Gloucester route was built

Route 1 (22 December 2026, the build-all order, row 91 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the draft tools in `tools/centres/draft/`.

## 1. The site, and the evidence

Falcon Close, Green Farm Business Park, Quedgeley GL2 4LY, as gov.uk gives it. One source, so every road is likely: `content/sources/pass2/gloucester-evidence.json`.

## 2. Choose

South of the Cole Avenue junction, Bristol Road down and Olympus Park back is the one loop. **Eight, not seven.** The earlier scouting found room for seven. Starting on the centre's own road off Falcon Close, the lights on to Bristol Road are far enough on for eight to fit 300 m apart, so this route does not use the seven-challenge allowance.

## 3. Build

`node tools/scenes/build_scene.mjs gloucester-route-1 "Gloucester" 51.8290 -2.2790 1100 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). Map fixes, each with its reason, in `osm-patches.json`: the centre's unnamed road named "Driving Test Centre", Falcon Close's loop made a circular junction, and Falcon Close given our own tag `driving_practice:splitter=no`, so the engine adds no island the map does not have; it keeps its full width. Scene built with no service ways named. **To check on the ground:** that Falcon Close's loop is driven clockwise round an island. The route was generated from `tools/centres/draft/specs/gloucester.spec.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The planner could not drive round Falcon Close's loop, and the car hit bollards the engine had invented on Falcon Close | The map fixes above |
| A wheel left the road coming off Falcon Close's loop | The car's way eased 0.5 m to the right there (`shifts`) |
| At the mini-roundabout the car stopped on it, not at its edge, and met the grey car | The give way stop set 12 m from the middle, and the car waits until the grey car is round |
| With traffic (patterns 4 and 14), cars coming out of Falcon Close, a dead end, met the car head-on on its way back and neither could pass | Falcon Close is in the quiet circles of the last four challenges, and the last one ends just before it |
| With traffic, on the rebuilt lanes, background cars came up to the car on Olympus Park between challenges | The mini-roundabout and pedestrian challenges keep the next stretch of Olympus Park quiet until the car is past it |
