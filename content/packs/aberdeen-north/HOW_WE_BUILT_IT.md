# How the Aberdeen North route was built

As `tools/centres/README.md`, 20 December 2026.

## Site and evidence

The map names the building on Cloverhill Road "Aberdeen North Driving Test Centre" (AB23 8FE), at the position we were
given; DVSA's postcode in our list (AB22 8GT) is the older Balgownie Road site. Pass 2 read the route list pass 1 found
and its copy; the evidence file lists what was read and why the rest was not used.

## Map data and scene

```sh
python3 -I tools/centres/fetch_osm.py n.osm 57.18553 -2.09622 1400 4
node tools/scenes/build_scene.mjs aberdeen-north-route-1 "Aberdeen North" 57.18553 -2.09622 620 n.osm 57.18490,-2.09531 57.18513,-2.09514
```

No map fixes: the roads turned on to are named, and the centre's road (Cloverhill Road) is on the map.

## Route 1

Chosen from the map round the roads the evidence names (The Parkway, Scotstown Road, Ellon Road, North Donside Road).
The loop is set by Ellon Road's dual carriageway and Scotstown Road's one-way stretch from the roundabout: anticlockwise,
left turns throughout; the signal crossings on Ellon Road and Scotstown Road give the crossings. Each road user's path is
planned on the scene's roads as the car's own is; the cyclist's is the car's lane eased out round it at the kerb.

Checks: the checker (ROUTES.md), `npx vitest run tests/unit/decision.test.ts`, and
`CENTRE=aberdeen-north ROUTES=aberdeen-north-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`.
