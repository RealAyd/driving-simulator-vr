# How the Irvine route was built

Route 1 (22 December 2026, the build-all order, row 119 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the draft tools in `tools/centres/draft/`.

## 1. The site, and the evidence

Century Court, 11 Riverside Way, Riverside Business Park, Irvine KA11 5DJ, as gov.uk gives it. One source, so every road is likely: `content/sources/pass2/irvine-evidence.json`.

## 2. Choose

Every traced road near the centre makes one loop; the planned way is clear of every island on it. **Eight, not seven.** The earlier scouting found room for seven, starting 17 m from Riverside Way. Starting where the centre's car park is, on the west arm of Century Court, the way out is itself a challenge and eight fit 300 m apart, so this route does not use the seven-challenge allowance.

## 3. Build

`node tools/scenes/build_scene.mjs irvine-route-1 "Irvine" 55.6060 -4.6400 1100 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). No map fixes. The route was generated from `tools/centres/draft/specs/irvine.spec.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The car ran past the end of the route on Century Court's short northern leg | The route starts and finishes on its west arm, by the car park |
| The northern Greenwood roundabout has no traffic to give way to | The Newmoor Interchange is the challenge instead |
