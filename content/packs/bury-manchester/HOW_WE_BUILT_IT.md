# How the Bury (Manchester) route was built

Route 1 (22 December 2026, the build-all order, row 59 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Wednesbury route. Not Bury St Edmunds
(`../bury-st-edmunds/`).

## 1. The site, and the evidence (pass 2)

DVSA's position (8,136 tests, BL9 6HH) is between Brook Street and Bridge Street; routepov.com gives the address as
Smith Street and all 15 of its traces use Brook Street, and the route lists start "DTC left Smith St, right Brook St"
and finish "Brook St, right Smith St, right DTC". The centre has not moved. Two separate sources name roads
(routepov.com's traces and one turn-by-turn route list; intensivelessons.co.uk copies the list and counts with it).
`content/sources/pass2/bury-manchester-evidence.json`.

Smith Street is not named on the map. The short service way east off Brook Street to a gate (way 868926316), with
private parking aisles behind it, is the only way that fits the route lists' turns (right on to Brook Street, then
Geoffrey Street on the left; back from Kenyon Street, left up Brook Street, Smith Street on the right). The map does
not have the name, so by the owner's rule (`../BATCH_BUILD_BRIEF.md`, Names) it is named "Driving Test Centre" in
`osm-patches.json`: the street plate reads Driving Test Centre, and the app's text says "the test centre's road". The
drive starts and finishes on it, outside the gate. *To confirm on site.*

## 2. Choose

The route lists' two ways out joined into one loop east of the A56: Geoffrey Street and Taylor Street down to the Bell
Lane lights (routes 3 and 4), Bell Lane past the Parsonage Street mini-roundabout (routes 2, 3, 4), and back by Wash
Lane, Brook Street, Taylor Street and Kenyon Street (routes 2, 7, 8). The loop by Parsonage Street alone is 2.0 km, too
short for eight challenges 300 m apart, so it goes on along Bell Lane to Willow Street (not named by the sources, 556 m)
and back along the whole of Wash Lane. Walmersley Road, Peel Way and the A58 are left for a second route: their
junction with Bell Lane is a set of signalled one-way links.

## 3. Build

```
python3 -I tools/centres/fetch_osm.py bury.osm 53.59931 -2.2855 1200 3 --patches content/packs/bury-manchester/osm-patches.json
node tools/scenes/build_scene.mjs bury-manchester-route-1 "Bury (Manchester)" 53.5967 -2.2818 640 bury.osm 53.599612,-2.28670 53.599584,-2.286919 868926316
```

OpenStreetMap data fetched 22 December 2026. One map fix (`osm-patches.json`): the unnamed way to the centre's gate (Smith Street) named "Driving Test Centre". Route map:
`content/sources/pass2/bury-manchester/bury-manchester-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 3.2 m out round it at the kerb; the pedestrian: straight across the signal
crossing). A road user's points end on another road after a real turn: the planner only keeps to the turns up to there.
Every road user turns off the car's way within 80 m of its challenge (the blue car at the mini-roundabout into Chesham
Place; in the scene Pine Street North does not reach Bell Lane), so Skip ahead never puts the car down on one. Background
traffic is kept off the two stretches where parked cars leave no room to meet it (Brook Street north of the centre's road,
Willow Street past Hazel Avenue). The lights
challenge's stop is 6 m before the stop line and the crossing's 8.8 m before its centre, where the car stops by itself
at red. See `ROUTES.md` for the checks.
