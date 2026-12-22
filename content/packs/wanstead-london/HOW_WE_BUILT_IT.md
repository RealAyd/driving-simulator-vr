# How the Wanstead (London) route was built

Route 1 (22 December 2026, the build-all order, row 55 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Wednesbury route.

## 1. The site, and the evidence (pass 2)

DVSA's position (8,370 tests, E11 2AW) is at Devon House on Hermon Hill, by the High Street lights; OpenStreetMap has
"DVSA Wanstead" at 2 Devon House there, and routepov.com gives the same address with 10 traces that start and finish at
it (routes last updated 3 November 2026). The free route list (drivingtesttips.biz, routes 1 to 9) starts "DTC, EOR left
Nelson Rd" and ends "3rd left Nelson Rd, right DTC" or "Wellesley Rd 2nd right DTC": an older site, off Nelson Road (330 m to the
north). So: routepov.com is the evidence for the current site; the route list counts for roads and junctions further
out only (ROUTE_TEMPLATE_RULES section 2), and Nelson Road and Wellesley Road are not counted at all.
`content/sources/pass2/wanstead-london-evidence.json`.

The centre's yard is the only way in on the map (way 851780125, gated, access=private), on to Hermon Hill 35 m from the
lights. *To confirm on site.*

## 2. Choose

Tried, with the planner on the built scene:

- Hollybush Hill and New Wanstead as a plain loop (about 1.9 km): not legal either way round. New Wanstead joins
  Hollybush Hill southbound only, and Hollybush Hill southbound has no left turn back into New Wanstead; the planner
  takes the Green Man Roundabout both times (about 850 m more).
- The loop the other way round (Hollybush Hill first, back by Spratt Hall Road and High Street): Spratt Hall Road is
  one-way westbound at its New Wanstead end, so it cannot be entered from New Wanstead (the planner went round by
  nearly 1 km).
- Chosen: High Street south to The Green, Cambridge Park, Spratt Hall Road westbound, New Wanstead, the Green Man
  Roundabout all the way round, Hollybush Hill north and High Street back: 3.8 km, the roads routepov.com's traces use
  most (High Street, Hollybush Hill, the Green Man Roundabout) with two the route list names (Cambridge Park, New
  Wanstead).

Not tried further: the streets east of Hermon Hill (Nelson Road, Wellington Road, Grosvenor Road), which only the old
site's lists name; Snaresbrook Road (no way back to Hermon Hill inside the scene but Eagle Lane, which an earlier
session could not plan).

## 3. Build

```
python3 -I tools/centres/fetch_osm.py wanstead.osm 51.58046 0.02384 1300 3
python3 -I tools/centres/patch_osm.py wanstead.osm content/packs/wanstead-london/osm-patches.json wanstead-p.osm
node tools/scenes/build_scene.mjs wanstead-london-route-1 "Wanstead (London)" 51.58046 0.02384 1300 wanstead-p.osm 51.580300,0.023800 51.580472,0.023518 851780125
```

OpenStreetMap data fetched 22 December 2026. Map fixes (`osm-patches.json`): the yard's `access=private` tag dropped and
the way named "Driving Test Centre", so the scene builds it and the planner can take it; its id is passed to the scene
builder as a service way. The gate on it needs no fix (the builder does not read gates). Route map:
`content/sources/pass2/wanstead-london/wanstead-london-route-1.png`.

## 4. Plan, script, drive

The car's way planned through points on the scene's roads; each road user's way planned the same way from a start pose
(the cyclist: the car's own lane eased 2.4 m out round it at the kerb, inside the centre line; the pedestrians: straight
across). One shift of the car's line, 1.3 m to the left where New Wanstead joins Hollybush Hill: the planned line
clipped the corner of the island between the two (the first drive counted the car on the pavement there). The first
challenge ends 14 m past the yard's way out, before the place the car stops by itself for the lights; the last ends
before the second stop line inside the High Street junction. See `ROUTES.md` for the checks.
