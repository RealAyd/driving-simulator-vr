# How the Atherton (Manchester) routes were built

Routes 1 and 2 (20 December 2026, a Premium request for "Wigan"; Wigan has no test centre, so the owner chose Atherton,
the nearest), by `../BATCH_BUILD_BRIEF.md`, `../ROUTE2_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on
the model of the Uxbridge routes. Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads; the
routes were chosen for what they teach and for what the engine can drive as depicted.

## 1. The site, and the evidence (pass 2)

DVSA's postcode is M46 0SU; OpenStreetMap has the building, "Practical Driving Test Centre", 5 Gibfield Park Avenue,
next to the position we were given. Its way in leaves the south side of Gibfield Park Avenue. Both routes start and
finish on it.

`content/sources/pass2/atherton-manchester-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Pass 1 found only
template pages and two paid route lists (not used). Three usable sources: two centre pages giving the address, one also
naming the A58 and the A577, and a driving school's page naming the A58 and the A577 for the Atherton test area. Names
were matched on the OpenStreetMap download of the area. Confirmed: Gibfield Park Avenue, the A577, the A58 (out of
reach). Likely: the test centre's way out and the Talbot Roundabout.

## 2. Choose

Route 1 loops east and back west on the A577: Gibfield Park Avenue east, Bag Lane (the Nelson Street mini-roundabout),
the Gloucester Street lights, the small Wigan Road roundabout, Wigan Road west to the Talbot Roundabout, and Gibfield
Park Way (a straight for the pull-up) back to the avenue. The avenue's two roundabouts are each within 300 m of the
test centre's way out, so neither is a challenge (the spacing rule). Into the town centre the A577 is a one-way system
(Mealhouse Lane, Market Street); the route stays off it.

Route 2 leaves the other way and loops anticlockwise: Gibfield Park Way south (the pull-up on its other side), the Talbot
Roundabout from Gibfield Park Way, Wigan Road east into Atherton, and the A577's one-way Mealhouse Lane eastbound for its
signal crossings, then north by Flapper Fold Lane to Gloucester Street and back by Bag Lane. The Bag Lane lights come
within 300 m of the Gloucester Street mini-roundabout, so they are driven, not a challenge.

## 3. Map, scenes

```sh
python3 -I tools/centres/fetch_osm.py ath.osm 53.5295 -2.5073 1700 4 --patches content/packs/atherton-manchester/osm-patches.json
node tools/scenes/build_scene.mjs atherton-manchester-route-1 "Atherton (Manchester)" 53.526852 -2.504137 600 ath.osm 53.5292388,-2.507761 53.5296805,-2.5080145 178862808
node tools/scenes/build_scene.mjs atherton-manchester-route-2 "Atherton (Manchester)" 53.526852 -2.501751 660 ath.osm 53.5292388,-2.507761 53.5296805,-2.5080145 178862808
```

Map fix (`osm-patches.json`): the test centre's way in has no name on the map; named "Driving Test Centre" (the owner's
decision, 21 November 2026), so the planner can turn into it.

## 4. Routes, checks

`src/decision/routes/athertonRoute1.ts`, `athertonRoute2.ts` and their `…Paths.ts` (road users' paths planned on the scene's roads,
the cyclist's eased out round the car at the kerb). Checker and drive results: `ROUTES.md`.
