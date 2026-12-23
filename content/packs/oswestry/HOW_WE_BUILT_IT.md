# How the Oswestry route was built

Route 1 (23 December 2026, the build-all order, row 187 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Mile Oak Industrial Estate, Maesbury Road, Oswestry, SY10 8GA. The 26 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 3.9 km with 86% on them.
3. **Build.** `build_scene.mjs oswestry-route-1 "Oswestry" 52.851195 -3.047404 1050` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The planner would not make the left turn from Smithfield Road into Roft Street and back to Salop Road | The way takes Roft Street, Smithfield Road, English Walls and Leg Street instead |
