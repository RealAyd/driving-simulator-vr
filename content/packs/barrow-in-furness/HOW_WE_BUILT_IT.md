# How the Barrow In Furness route was built

Route 1 (23 December 2026, the build-all order, row 186 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md` and
`tools/centres/README.md`, with the tools in `tools/centres/draft/`.

1. **Evidence.** gov.uk gives Trinity Enterprise Centre, Unit 11 Ironworks Road, Barrow-In-Furness, LA14 2PN. The 10 recorded traces name eight roads, with how many traces use each.
2. **Choose.** `findloop.py` searched the map for loops from the centre with most length on those roads and the widest mix of junctions.
   The one built is 5.0 km with 72% on them.
3. **Build.** `build_scene.mjs barrow-in-furness-route-1 "Barrow In Furness" 54.119149 -3.231413 1000` on OpenStreetMap data fetched 23 December 2026. No map fixes.
4. **Check and drive.** See `ROUTES.md`. Found on the way:

| Found | Fix |
|---|---|
| The car touched a bollard where Abbey Road meets John Whinnerah Roundabout | The line moved 1 m left there |
| At the turn into Wilkie Road the two halves of Walney Road join, and the oncoming car passed too close | The stop moved past the join, the line kept to the left, and the oncoming car sent down its own half |
| The start was on the kerb, by a lamp post | The start moved into the lane |
