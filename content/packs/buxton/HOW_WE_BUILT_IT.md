# How the Buxton route was built

Route 1 (23 December 2026, the build-all order, row 155 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives The Dairy, 7 Green Lane, Buxton, SK17 9DS. The 16 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.9 km with 66% on them.
3. **Build.** `build_scene.mjs buxton-route-1 "Buxton" 53.250991 -1.907332 950` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The start was outside the lane, and the car went on to the pavement | The start moved into the lane on Green Lane |
| With traffic (pattern 4), cars jammed where London Road becomes Ashbourne Road and the car never got through | A quiet circle there, kept on to the turn into Duke's Drive |
| With traffic (pattern 14), cars jammed on Bath Road | A quiet circle there, kept on past the lights before it |
