# How the Barry route was built

Route 1 (23 December 2026, the build-all order, row 188 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Unit 16, Business Support Centre, Hood Road, Innovation Quarter, The Waterfront, Barry, CF62 5QN. The 3 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.5 km with 77% on them.
3. **Build.** `build_scene.mjs barry-route-1 "Barry" 51.398614 -3.275368 700` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The road of the test centre lets cars out one way only, and every other loop found is under 60% on traced roads | The route turns back through the gap in the central reservation on Ffordd y Mileniwm |
| The car goes over the kerb turning back through that gap | Not fixed: three lanes there instead of one (osm-patches.json) was not enough |
