# How the Dumbarton route was built

Route 1 (23 December 2026, the build-all order, row 184 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Strathleven House Suite A4, Vale of Leven Industrial Estate, Dumbarton, G82 3PD. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.4 km with 59% on them.
3. **Build.** `build_scene.mjs dumbarton-route-1 "Dumbarton" 55.97646 -4.570433 900` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| Our layout rule put islands on Stirling Road and Strathleven Park where the map has none | Taken out of the scene after building: tools/centres/finish/split.py public/scenes/dumbarton-route-1.json.gz 1089710123 none, then the same with 50493188 none |
| A wheel on the kerb at George Street | The line moved 0.4 m to the right |
| With traffic, the car stood for four minutes at Croft Street | Quiet circles there |
| The Croft Street instruction was given on a stretch of Main Street that is driven twice | Given earlier, before that stretch |
