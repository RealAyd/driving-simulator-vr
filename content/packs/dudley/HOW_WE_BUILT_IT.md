# How the Dudley route was built

Route 1 (21 December 2026, the build-all order, row 4 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Atherton (Manchester) routes. Judgement first
(`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads; the route was chosen for what it teaches and for what
the engine can drive as depicted.

## 1. The site, and the evidence (pass 2)

DVSA's postcode is DY6 7YE; OpenStreetMap has the building, "Newton House", on the Pensnett Trading Estate at the
position we were given. Its car park is reached by Second Avenue's western arm, which meets Second Avenue 85 m north of
Dudley Road. 25 of routepov.com's 39 recorded test traces start and end in that car park. The route starts and finishes
there.

`content/sources/pass2/dudley-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. One source names roads:
routepov.com's 39 recorded traces (Dudley Road 39, High Street 36, Second Avenue 27, Himley Road 21, Pensnett Road 17,
Stourbridge Road 17, Stallings Lane 16, Cinder Road 14). YouTube titles name only Pensnett and Kingswinford; the watch
pages could not be read. So every road is likely, none confirmed.

## 2. Choose

One loop round the estate on the roads the traces use most near it: down Second Avenue, east on Dudley Road, north on
First Avenue, west on Stallings Lane and back south down Second Avenue. Himley Road, Pensnett Road, Stourbridge Road and
Cinder Road are about 2 km out, past a loop of the usual length.

The OpenStreetMap junctions near the estate have no traffic lights (the one signal crossing on Dudley Road is 30 m
from Second Avenue's end), no mini-roundabouts, and the nearest roundabouts (Brick Island, Tansey Green) are within
130 m of each other and of First Avenue's end on Stallings Lane, so none can be a challenge 300 m from the next. Stallings
Lane is a dual carriageway: the route joins it by a left turn and leaves it by a left turn.

## 3. Map, scene

```sh
python3 -I tools/centres/fetch_osm.py dud.osm 52.5018 -2.1542 1700 4
node tools/scenes/build_scene.mjs dudley-route-1 "Dudley" 52.504944 -2.149773 580 dud.osm 52.5018,-2.153905 52.501575,-2.153905 669103678
```

No map fixes: the arm to the car park is named (Second Avenue) on the map.

## 4. Route, checks

`src/decision/routes/dudleyRoute1.ts` and `dudleyRoute1Paths.ts` (road users' paths planned on the scene's roads, the
pedestrians' straight across the side roads' mouths, the cyclist's eased out round the car at the kerb), and a van parked
on Second Avenue for the meeting. Checker and drive results: `ROUTES.md`.
