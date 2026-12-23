# How the Bangor route was built

Route 1 (23 December 2026, the build-all order, row 157 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Llandegai Industrial Estate, Llandygai, Bangor, LL57 4YH. The 19 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.1 km with 64% on them.
3. **Build.** `build_scene.mjs bangor-route-1 "Bangor" 53.224561 -4.112665 1100` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The estate roundabout is three short pieces with no name, which the planner will not turn on to | Named Ffordd Llandegai in osm-patches.json |
| Our layout rule put an island on the estate road where the map has none, and the car had no room past it | Taken out of the scene after building: tools/centres/finish/split.py public/scenes/bangor-route-1.json.gz 152789418 none |
| With traffic (pattern 4), a car came too close at Stryd Ambrose | A quiet circle there |
