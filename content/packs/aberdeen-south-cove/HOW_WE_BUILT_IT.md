# How the Aberdeen South (Cove) routes were built

As `tools/centres/README.md`, 19 December 2026.

## Site and evidence

DVSA's postcode is AB12 3GQ; every current listing read puts the centre on Moss Road, Gateway Business Park, Nigg. A
Wellington Road address (AB12 3JG) on one aggregator is older and not used. Pass 2 found one usable source, a template
centre page; the evidence file lists what was read and why the rest was not used.

## Map data and scene

```sh
python3 -I tools/centres/fetch_osm.py abs.osm 57.0880 -2.1000 1800 4 --patches content/packs/aberdeen-south-cove/osm-patches.json
python3 -I tools/centres/fetch_osm.py ab2.osm 57.09705 -2.10076 1100 4 --patches content/packs/aberdeen-south-cove/osm-patches.json
node tools/scenes/build_scene.mjs aberdeen-south-cove-route-1 "Aberdeen South (Cove)" 57.09270 -2.10051 580 abs.osm 57.09080,-2.10467 57.09084,-2.10478
node tools/scenes/build_scene.mjs aberdeen-south-cove-route-2 "Aberdeen South (Cove)" 57.09705 -2.10076 990 ab2.osm 57.09080,-2.10467 57.09084,-2.10478
```

Map fix (`osm-patches.json`, with its reason): Gateway Drive built as a tertiary link (as mapped, unclassified, the
engine parked a car at the Wellington Road roundabout's give way line; as a tertiary road, its wider lanes widened the
roundabout's splitter island until the car could not pass it). Both routes start and finish on Gateway Drive:
driven, the little Moss Road and Gateway Drive roundabouts put the car on their kerb corners or splitter islands'
bollards whatever the path (tried: shifts, the ring read wider, Moss Road built as tertiary).

## Route 1

Chosen from the map round the roads the evidence names: the way in from Wellington Road (the roundabout at Gateway
Drive), Wellington Road north and Cove Road, the way to Cove Bay. Charleston's streets give the junctions to emerge from
and the right turns. Each road user's path is planned on the scene's roads as the car's own is; the cyclist's is the
car's lane eased out round it at the kerb. Spacing set by where each instruction is given (the roundabout's on Gateway
Drive's start, the pull-up's past Charleston Drive).

Checks: the checker (ROUTES.md), `npx vitest run tests/unit/decision.test.ts`, and the drive test,
`CENTRE=aberdeen-south-cove ROUTES=aberdeen-south-cove-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`.

Kept clear by shifts in the route file: the splitter island's bollard going on to the Wellington Road
roundabout, the tight corner of Charlestown Circle and the turn into Lochinch Avenue.

## Route 2

A genuinely different drive where the area allows: out to the A956 by the lights on s1's way in, the A956 north-east to
the Charleston Road North lights, and back south down Charleston Road over its zebra. The two lights and the zebra are
the area's only ones near the centre; the A956's other turnings (the Redmoss loop, the Charleston flyover) do not lead
back. The old A92 south of Cove Road is cut off at the A956 (a cycleway), so there is no shorter loop. The scene is
larger (990 m half-width) to reach Charleston Road North.

Checks: the checker (ROUTES.md), the decision tests, and
`CENTRE=aberdeen-south-cove ROUTES=aberdeen-south-cove-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`.
