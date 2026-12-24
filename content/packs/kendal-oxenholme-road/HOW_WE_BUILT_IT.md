# How the Kendal (Oxenholme Road) route was built

Route 1 (23 December 2026, the build-all order, row 178 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Lake District National Park Authority, Murley Moss, Oxenholme Road, Kendal, LA9 7RL. The 15 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 4.2 km with 74% on them.
3. **Build.** `build_scene.mjs kendal-oxenholme-road-route-1 "Kendal (Oxenholme Road)" 54.311446 -2.732378 750` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| With Skip ahead, a car stood in the way coming off the Burton Road roundabout | A quiet circle there |
| With traffic (pattern 4), a cyclist held the car for 76 s at Hayclose Crescent | A quiet circle over the turn, kept on past the challenge |
