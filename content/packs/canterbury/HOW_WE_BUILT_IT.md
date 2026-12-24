# How the Canterbury route was built

Route 1 (23 December 2026, the build-all order, row 159 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives 25 New Dover Road, Canterbury, CT1 3AS. The 30 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.0 km with 78% on them.
3. **Build.** `build_scene.mjs canterbury-route-1 "Canterbury" 51.272833 1.085794 900` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The first loop, by Military Road, had bends that read as turns: the oncoming car took the same road as the learner | A loop by Watling Street, Castle Street and New Dover Road instead |
| With traffic, cars jammed in the narrow streets by Castle Street, and one came too close where the way turns back on New Dover Road | Quiet circles there, kept on past the challenges before them |
