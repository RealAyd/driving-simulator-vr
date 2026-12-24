# How the Rhyl route was built

Route 1 (23 December 2026, the build-all order, row 160 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Victoria Road, Rhyl, LL18 2EL. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.6 km with 74% on them.
3. **Build.** `build_scene.mjs rhyl-route-1 "Rhyl" 53.315397 -3.477806 900` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The Marsh Road lights end in short roads with no name | Named Marsh Road in osm-patches.json |
| The road user for emerging left out of Foel View Road had only 43 m to come from | Emerging right on to Rhuddlan Road instead |
| "Next road on the right" for Victoria Road was said before another road | "Take the second road on the right" |
