# How the Ashford (Kent) route was built

Route 1 (23 December 2026, the build-all order, row 153 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives International House, Dover Place, Ashford, TN23 1HU. The 10 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.2 km with 73% on them.
3. **Build.** `build_scene.mjs ashford-kent-route-1 "Ashford (Kent)" 51.149464 0.868295 800` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The planner would not turn on to two short unnamed roads (the A2042 at Canterbury Road, the A292 at Chart Road) | Named by their road numbers in osm-patches.json |
| The left turn into Station Approach at the end went over the pavement: the map has that way in as one 3 m lane | Two lanes in osm-patches.json |
| "Next road on the right" for Albert Road was said before Blue Line Lane | "Take the second road on the right" |
