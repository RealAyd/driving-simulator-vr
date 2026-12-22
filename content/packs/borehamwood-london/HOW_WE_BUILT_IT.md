# How the Borehamwood (London) route was built

Route 1 (22 December 2026, the build-all order, row 65 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, with the draft tools in `tools/centres/draft/`.

## 1. The site, and the evidence

Unit 1 Stirling Court, Stirling Way, Borehamwood WD6 2BT, as gov.uk gives it. One source, so every road is likely: `content/sources/pass2/borehamwood-london-evidence.json`.

## 2. Choose

Going round Stirling Corner to Barnet Lane instead sends the planner down the A1 and back, so the loop is driven the way that takes its first exit. **Seven challenges, by the owner's decision of 22 December 2026** (`tools/centres/challengeCount.mjs`). Eight were tried: the longer way by Farriers Way holds eight 300 m apart but is 46% on traced roads, under the 50% bar. By Ashley Drive the loop meets the bar and is 2.0 km, which holds seven.

## 3. Build

`node tools/scenes/build_scene.mjs borehamwood-london-route-1 "Borehamwood (London)" 51.6470 -0.2560 1000 ...` on OpenStreetMap data fetched 22 December 2026 (`fetch_osm.py`, 3 x 3 tiles). Map fixes, each with its reason, in `osm-patches.json`: Stirling Court let in (mapped private), and Ripon Way and one block of Ashley Drive given our own tag `driving_practice:splitter=no`, so the engine adds no island where the map records none (`crossing:island=no`); both keep their full width. Scene built with the service ways 671428669 and 671428670. The route was generated from `tools/centres/draft/specs/borehamwood-london.spec.json`.

## 4. Check and drive

See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The car hit two splitter bollards at the Balmoral Drive roundabout, islands the engine had invented | The two map fixes for the lanes there |
| With traffic (pattern 4), a car turning into Ashley Drive passed 0.16 m from the car at its end | The move-off keeps that corner clear until the car is past it |
| In the app, the corner building hid the person crossing Stirling Court from the usual camera | The camera turned 35 degrees at that challenge; checked by eye |
