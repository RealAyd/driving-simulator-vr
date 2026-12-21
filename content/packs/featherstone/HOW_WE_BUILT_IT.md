# How the Featherstone route was built

Route 1 (21 December 2026, the build-all order, row 14 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's postcode is WV10 7JD (14,070 tests). routepov.com gives Cat and Kittens Lane; 12 of its 19 recorded traces start
there. OpenStreetMap does not join the site's service roads to Cat and Kittens Lane, so the drive starts on the lane.
`content/sources/pass2/featherstone-evidence.json`: one source, routepov.com's traces, so every road is likely. Cat and
Kittens Lane is entered by its OpenStreetMap ways: the checker splits names on " and ", so the name alone does not match.

## 2. Choose

The scene (900 m round a point 775 m south of the centre) holds three of the eight traced roads: Cat and Kittens Lane,
Northycote Lane and Legs Lane. The loop runs down the first two, west along Legs Lane, round the estate west of it and
back along Greenfield Lane, so that eight challenges fit 300 m apart. Cannock Road (1.4 km east) and the roads north of
the centre (Paradise Lane, Dark Lane, New Road) are outside the scene; a route 2 on a scene north and east of the centre
would reach them.

## 3. Build

`node tools/scenes/build_scene.mjs featherstone-route-1 ...` on OpenStreetMap data fetched 21 December 2026. The loop
was planned on the scene's roads with the route's through points; the other road users' paths are planned the same way
(or laid along the named roads' lanes). No U-turn.

## 4. Check and drive

The checker meets every rule (52% on likely roads, 2 known junctions). The drive fails 5 of 6, mostly at the unnamed
roundabout on Legs Lane where Cromwell Road crosses: the planned lane cuts outside the ring and over its splitter
island (roundabout lane path). Unlisted until the planner's lane through small roundabouts is fixed; see `ROUTES.md`.
