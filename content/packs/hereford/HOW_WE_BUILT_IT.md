# How the Hereford route was built

Route 1 (23 December 2026, the build-all order, row 158 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Driving Test Centre Hereford, 1, Faraday Rd Westfield Trading Estate, Hereford, HR4 9NS. The 25 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.6 km with 68% on them.
3. **Build.** `build_scene.mjs hereford-route-1 "Hereford" 52.070602 -2.731889 1100` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The first loop came back by the Holmer Road mini-roundabout, where the planned line went round it and into a wall | A loop by Roman Road and Three Elms Road instead, with more of it on traced roads |
| A wheel on the kerb at that mini-roundabout going out | The line moved 0.75 m right there |
| With traffic, the car stood for 48 s moving off | Wider quiet circles on Grandstand Road |
