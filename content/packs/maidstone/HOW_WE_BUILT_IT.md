# How the Maidstone route was built

Route 1 (22 December 2026, the build-all order, row 99 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the draft tools in `tools/centres/draft/`.

## 1. The site, and the evidence

Unit 1 North Court, South Park Business Village, Armstrong Road, Maidstone ME15 6JZ, as gov.uk gives it. One source, so every road is likely: `content/sources/pass2/maidstone-evidence.json`.

## 2. Choose

Armstrong Road and Loose Road are the only traced roads by the centre; the one-way system is the shortest way to turn round. **Eight, not seven.** The earlier scouting found room for seven, starting on Enterprise Road level with the centre. Starting 55 m further back, at the business park's entrance on Enterprise Road, the lights on to Loose Road are far enough on to be a challenge of their own and eight fit 300 m apart, so this route does not use the seven-challenge allowance.

## 3. Build

`node tools/scenes/build_scene.mjs maidstone-route-1 "Maidstone" 51.2640 0.5250 1100 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes. The route was generated from `tools/centres/draft/specs/maidstone.spec.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The first challenge's white car passed too close to cars parked on Armstrong Road | Its path is planned round them, as the car's own is |
| Old Tovil Road on to Loose Road may be under lights that the map lacks | No challenge there; someone steps out on Old Tovil Road instead |
