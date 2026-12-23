# How the Hinckley route was built

Route 1 (23 December 2026, the build-all order, row 154 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives 33 Brookside, Hinckley, LE10 2TG. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.1 km with 73% on them.
3. **Build.** `build_scene.mjs hinckley-route-1 "Hinckley" 52.529529 -1.370617 950` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| Nothing | |
