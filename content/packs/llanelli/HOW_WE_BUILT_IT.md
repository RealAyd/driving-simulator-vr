# How the Llanelli route was built

Route 1 (23 December 2026, the build-all order, row 156 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Toft Place, Llanerch, Llanelli, SA15 3SB. The 30 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.1 km with 54% on them.
3. **Build.** `build_scene.mjs llanelli-route-1 "Llanelli" 51.687894 -4.161485 1050` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The planner could not see the right turn from Corporation Avenue into Toft Place: the road is cut in two 3 m past the junction on the map | The cut moved 7 m along the road in osm-patches.json; the road does not move |
| A wheel on the kerb at Maestir and at Gilbert Road | The line moved 0.5 to 0.7 m right there |
| With traffic (pattern 14), a car came too close at Maestir | A quiet circle there |
