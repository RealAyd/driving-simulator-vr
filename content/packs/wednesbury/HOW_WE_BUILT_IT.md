# How the Wednesbury route was built

Route 1 (22 December 2026, the build-all order, row 56 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bury St Edmunds route.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Knowles Street (8,335 tests, WS10 9HN); routepov.com gives the same street and all 20 of its
traces use it, and the route lists start and finish there. The centre has not moved. Two separate sources name roads
(routepov.com's traces and one turn-by-turn route list). `content/sources/pass2/wednesbury-evidence.json`.

The centre has no car park of its own on the map: the drive starts and finishes on Knowles Street. *To confirm on site.*

## 2. Choose

Knowles Street to the end and left on to Brunswick Park Road, right into Crankhall Lane, Woden Road East up to the Wood
Green Road lights, and back down Wood Green Road and Walsall Street: the two ways back the route lists give (Crankhall
Lane and Brunswick Park Road; Wood Green Road, "4th left Knowles St") joined by Woden Road East. Hydes Road, High
Bullen, Hill Top and the Black Country New Road are further out; a loop by High Bullen's roundabout runs over 4 km.

## 3. Build

```
python3 -I tools/centres/fetch_osm.py wed.osm 52.5549 -2.0124 1200 3
node tools/scenes/build_scene.mjs wednesbury-route-1 "Wednesbury" 52.5583 -2.0082 650 wed.osm 52.55490,-2.01268 52.553956,-2.012122
```

OpenStreetMap data fetched 22 December 2026. No map fixes were needed (no `osm-patches.json`). Route map:
`content/sources/pass2/wednesbury/wednesbury-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 3.2 m out round it at the kerb; the pedestrians: straight across). A road user's
points end on another road after a real turn: the planner only keeps to the turns up to there. The car and a road user
are not made to pass alongside each other on Brunswick Park Road, where parked cars squeeze the two lanes together (see
`ROUTES.md`, the right turn). See `ROUTES.md` for the checks.
