# How the Newtown route was built

Route 1 (23 December 2026, the build-all order, row 185 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Ladywell House, Newtown, SY16 1JB. The 17 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.4 km with 78% on them.
3. **Build.** `build_scene.mjs newtown-route-1 "Newtown" 52.516471 -3.310262 650` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The New Road lights stayed red: the challenge named the stop line of the next lane | It names the car's own stop line; the drafting tool now picks the nearest lane |
| A wheel on the kerb at Ladywell Lane | The line moved 0.6 m right there |
| With traffic, cars jammed or came too close at five places | Quiet circles there |
