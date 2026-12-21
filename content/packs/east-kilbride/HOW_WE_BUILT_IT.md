# How the East Kilbride route was built

Route 1 (21 December 2026, a Premium request), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`,
on the model of the Atherton (Manchester) routes. Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed
to roads; the route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. The site, and the evidence (pass 2)

Both listings read give Legion Scotland, 7 Bosfield Place, East Mains, G74 4DY; OpenStreetMap has the building as "East
Kilbride British Legion" at that address. DVSA's postcode in our centre list (G74 3EU) and the position given with it
lie about 1 km south-east: the route is built from the building. The car park round it leaves on to Bosfield Place, a
short cul-de-sac off Old Coach Road.

`content/sources/pass2/east-kilbride-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Pass 1 found template
pages and one paid route list (not used). Two usable sources, both centre pages: both give the address, and one names the
A725 dual carriageway and its large multi-lane roundabouts. Confirmed: Bosfield Place. Likely: the A725 (750 m east,
outside the scene) and Bosfield Place at Old Coach Road.

## 2. Choose

A clockwise loop on the town's main roads, East Kilbride's roundabouts in it: left out of Bosfield Place, the Mavor
Roundabout, East Mains Road (the B783) west, the Markethill Roundabout, the long straight of East Mains Road south for
the pull-up, its roundabout with West Mains Road, West Mains Road and Kittoch Street, left on to Main Street, Old Coach
Road back, and left into Bosfield Place.

Tried and dropped: the Whirlies Roundabout on the A725 (signal-controlled, two lanes round, the junction the evidence
points to, east of the centre) was left for a second route; a loop north by Mavor Avenue and Law Place needs a very small
roundabout at Mavor Avenue's north end. The roundabout of East Mains Road and West Mains Road is small too: its entry
splitter island and the signs at the kerb leave the car little room, so the car's way is kept to the left of the island
there (a `shifts` entry), as a driver would.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py ek.osm 55.7719 -4.1741 1700 4 --patches content/packs/east-kilbride/osm-patches.json
node tools/scenes/build_scene.mjs east-kilbride-route-1 "East Kilbride" 55.769659 -4.176923 500 ek.osm 55.771590,-4.174322 55.771824,-4.173731 946170303
```

Map fix (`osm-patches.json`): the car park round the test centre has no name on the map; named "Driving Test Centre"
(the owner's decision, 21 November 2026), so the planner can start and finish in it.

## 4. Route, checks

`src/decision/routes/eastKilbrideRoute1.ts` and `eastKilbrideRoute1Paths.ts` (road users' paths planned on the scene's
roads, the cyclist's eased out round the car at the kerb). Checker and drive results: `ROUTES.md`.
