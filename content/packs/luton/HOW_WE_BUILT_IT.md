# How the Luton route was built

Route 1 (22 December 2026, the build-all order, row 57 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Wednesbury route.

## 1. The site, and the evidence (pass 2)

DVSA's position is at the top of Stuart Place, off Adelaide Street (8,304 tests, LU1 5BT); routepov.com gives
"6 - 10 Adelaide Street" and all 15 of its traces use Stuart Place, and the route lists start and finish there. One
generated page gives a Dunstable Road address with figures that match no other source: not taken as a move. Two
separate sources name roads (routepov.com's traces and one turn-by-turn route list; intensivelessons.co.uk copies the
list and is not counted again). `content/sources/pass2/luton-evidence.json`.

The centre's car park is behind a gate on the map: the drive starts and finishes on Stuart Place. *To confirm on site.*

## 2. Choose

The centre sits in a small grid of 20 mph streets inside the A505 ring road. The route lists' ways out and back are
joined into one loop: out by Adelaide Street, Wellington Street and Dumfries Street to Chapel Street (route 8), back to
the ring road by Castle Street and its roundabout (route 1), along Stuart Street to Dunstable Road, and home by Dallow
Road, Ashburnham Road and Adelaide Street (routes 4 and 9). Stockwood Crescent joins Farley Hill to Castle Street, and
Brantwood Road joins Dallow Road to Ashburnham Road.

Tried and left: a loop by the Windsor Street mini-roundabout and the Castle Street roundabout (no turn on the map
between Windsor Street and Castle Street northbound); Hastings Street from Dumfries Street (the two cross with neither
way ending there, and the planner turns only where a way ends); loops inside the grid alone (1.5 to 2.3 km).

## 3. Build

```
python3 -I tools/centres/fetch_osm.py luton.osm 51.87773 -0.42013 1200 3
node tools/scenes/build_scene.mjs luton-route-1 "Luton" 51.8772 -0.4206 600 luton.osm 51.87786,-0.42016 51.877615,-0.420452
```

OpenStreetMap data fetched 22 December 2026. No map fixes were needed (no `osm-patches.json`). The scene's own start
falls on Adelaide Street; the route gives its start on Stuart Place itself. Route map:
`content/sources/pass2/luton/luton-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 2.7 m out round it at the kerb; the pedestrian: straight across the crossing). A
road user's points end on another road after a real turn, or on the next stretch of its own road: the planner only
keeps to the way up to there (the silver car turned into Dumfries Street until its points ran on past the top of
Chapel Street). The first challenge's place is given on the car's own lane in Stuart Place, because the way back passes
the same junction. The car and the black car are not made to pass alongside each other on Cardiff Road (see
`ROUTES.md`, the right turn); the black car's turn into Rothesay Road is at a crossing of two ways the planner cannot
turn at, so its way is two planned ways joined by a rounded corner. The roundabout's quiet circles are set by hand: the
ring by the Castle Street entry, and Park Viaduct before its entry line.

The first drives found, and the route was changed for: the car's middle on the pavement for two steps at each of two
tight left turns, and a bollard on the roundabout's splitter island touched (three small moves of the car's line); the
pull-in starting beside the last parked car (pulled in over a shorter length, a little further on); road users leading
the car along its own way (the blue car leaves by another exit, the black car turns off); a jam with background
traffic where Stockwood Crescent meets Castle Street (kept quiet from the challenge before it). See `ROUTES.md` for the
checks.
