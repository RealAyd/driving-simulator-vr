# How the Bury St Edmunds route was built

Route 1 (21 December 2026, the build-all order, row 54 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth, Aylesbury and Bolton (Manchester) routes.

## 1. The site, and the evidence (pass 2)

DVSA's position is on Triton House, St Andrews Street North (8,452 tests); routepov.com gives the same building and its
20 traces start beside it, on Bishops Road. Three separate sources name roads (routepov.com's traces and two
turn-by-turn route lists), so most roads are confirmed. `content/sources/pass2/bury-st-edmunds-evidence.json`.

The building has no car park of its own on the map. The route lists leave on to St Andrews Street North or Parkway North
and come back up Parkway North, which fits St Andrews Long Stay car park, beside Triton House: its way out is on to St
Andrews Street North, its way in from Parkway North. The bus station's ways next to it (`access=no`, buses only) are not
used. *To confirm on site.*

## 2. Choose

St Andrews Street North and the Tayfen Road mini-roundabout, Station Hill and Out Northgate, Tayfen Road back west,
Parkway North and Parkway South to the Kings Road roundabout and back, the Risbygate roundabout and Risbygate Street,
and in again by St Andrews Street North, Tayfen Road and Parkway North. Compiegne Way, Orttewell Road, Westgate and the
Moreton Hall roads are further out. The leg back by Risbygate Street and St Andrews Street North is there to keep the
eight challenges 300 m apart: without it the Risbygate roundabout and the turn into the car park come within 160 m.

## 3. Build

```
python3 -I tools/centres/fetch_osm.py bse.osm 52.2470 0.7120 1300 3
python3 -I tools/centres/patch_osm.py bse.osm content/packs/bury-st-edmunds/osm-patches.json bsep.osm
node tools/scenes/build_scene.mjs bury-st-edmunds-route-1 "Bury St Edmunds" 52.249039 0.710913 620 bsep.osm 52.248747,0.709373 52.248734,0.709886 189079152,26367326,628209007,26367338
```

OpenStreetMap data fetched 21 December 2026. `osm-patches.json` names the car park's aisle, way out and way in "Driving
Test Centre" (unnamed on the map, too short for the planner otherwise). Route map:
`content/sources/pass2/bury-st-edmunds/bury-st-edmunds-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 3.2 m out round it at the kerb; the pedestrian: straight across). The car's line
is moved 1.3 m left where it enters the Station Hill roundabout from Tayfen Road: the planned lane otherwise runs over
the entry island's nose bollard (a roundabout lane path, as at other centres). See `ROUTES.md` for the checks.
