# How the Bradford (Heaton) route was built

Route 1 (22 December 2026, the build-all order, row 70 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Burgess Hill route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder and routepov.com both give 15 Farfield Street, Heaton, BD9 5AS; DVSA's position is on Farfield
Street (7,594 tests). routepov.com's 15 traces are the one source, so every road is likely.
`content/sources/pass2/bradford-heaton-evidence.json`.

## 2. Choose

Farfield Street ends on Scotchman Road, which runs between Toller Lane and Heaton Road: the three make a triangle with
Lilycroft Road across its foot. Driven anticlockwise every turn is a left, and the route meets Toller Lane where
Scotchman Road ends on it. The longer way round by Toller Lane's dual carriageway to Whetley Hill has four more sets
of lights and was left for a second route.

## 3. Build

`node tools/scenes/build_scene.mjs bradford-heaton-route-1 ...` on OpenStreetMap data fetched 22 December 2026
(`fetch_osm.py`, 3 x 3 tiles round 53.80889, -1.78401, half 1000 m). No map fixes.

## 4. Check and drive

See `ROUTES.md`.
