# How the Haddington route was built

Route 1 (23 December 2026, the build-all order, row 182 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Herdmanflatt, Haddington, EH41 3NG. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.9 km with 61% on them.
3. **Build.** `build_scene.mjs haddington-route-1 "Haddington" 55.95862 -2.78547 900` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The roundabout on Aberlady Road is made of short pieces with no name, which the planner will not turn on to | Named by road number in osm-patches.json |
| The way first went up Herdmanflat and back, where cars jammed | It starts at the centre's end of Herdmanflat instead |
| The pull-up on Aberlady Road was 1 m from the kerb | The line moved in; it stops 0.3 m from it |
| With traffic (pattern 14), a car waiting at the A199 junction was 10 cm from the learner's | The line moved 0.5 m left there |
