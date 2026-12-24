# How the Ayr route was built

Route 1 (23 December 2026, the build-all order, row 180 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives 40 Boundary Road, Heathfield Industrial Estate, Ayr, KA8 9DJ. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.0 km with 81% on them.
3. **Build.** `build_scene.mjs ayr-route-1 "Ayr" 55.480823 -4.610028 950` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| Our layout rule put an island on Heathfield Road at the roundabout where the map has none, and the car could not pass it without a wheel on the kerb | Taken out of the scene after building: tools/centres/finish/split.py public/scenes/ayr-route-1.json.gz 30152018 none |
| With traffic (pattern 4), a car waiting to join the roundabout stood inside the quiet circle | The circle made smaller |
| With traffic (pattern 4), the car stood for 53 s on Marchfield Road | A quiet circle there |
