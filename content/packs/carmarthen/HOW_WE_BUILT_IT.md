# How the Carmarthen route was built

Route 1 (23 December 2026, the build-all order, row 179 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Ty Myrddin, Crown Building, Old Station Road, Carmarthen, SA31 1LP. The 16 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.4 km with 58% on them.
3. **Build.** `build_scene.mjs carmarthen-route-1 "Carmarthen" 51.860644 -4.295793 1050` on OpenStreetMap data fetched 23 December 2026. Map fixes, each with its reason: `osm-patches.json`.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The turn right out of Old Station Road crosses ground the map does not show as road | The route leaves to the left |
| A loop by Old Priory Road cannot be planned | Not used |
| Wheels on the islands at the Tanerdy and Bronwydd Road roundabouts | The line moved to the left |
| With traffic, cars waiting to join the roundabouts stood inside the quiet circles | The circles made smaller, and one added off Bronwydd Road |
