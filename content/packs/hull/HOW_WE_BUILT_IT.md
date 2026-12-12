# How the Hull routes were built

A requested centre (11 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to the
two ways out every test uses, east over Ferry Lane and west by Bank Side; each route was chosen for what it teaches and
for what the engine can drive as depicted.

## 1. Find the centre as it is now: Reservoir Road

- **Hull**: Reservoir Road, Off Clough Rd, Kingston upon Hull HU6 7PY, for car, motorcycle and ADI tests: gov.uk's Find
  a driving test centre (searched for HU6 7PY, 11 December 2026), matched by routepov.com and every route list. Not moved.
- **Which building**: gov.uk's pin is the postcode point, on the Starbucks and Greggs plot on Clough Road. OpenStreetMap
  does not tag the centre. Satellite imagery (Esri World Imagery, viewed, not kept) shows a small solar-roofed building
  with a marked car park on the west side of Reservoir Road at its bend, the motorcycle manoeuvring area beside it, and
  its access road (way 750468933) meeting Reservoir Road at the bend. `osm-patches.json` names that road and the car
  park's aisle (way 750468934) "Driving Test Centre". To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/hull-evidence.json`: routepov.com's twenty recorded tests (Clough Road and Reservoir Road 20 of 20,
Ferry Lane 17, Stoneferry Road 16, Beverley Road 13), drivingtesttips.biz's ten route lists, and about twenty YouTube
titles from six channels (How2Drive, AllDrivingUK, U2pass, Testroute, steerclear, Phil Harrison, Wright Drive). The watch
pages answer with YouTube's bot check: titles, listing lines and Testroute's chapter lines only.

- **Route 1** goes east and north over the roads the recorded tests use most: Ferry Lane, the Ferry Lane roundabout,
  Stoneferry Road, Leads Road, Sutton Road and its roundabout (two instructors' videos), Holwell Road and back by Ferry
  Lane and the right turn into Reservoir Road (4.6 km, 87% on the evidence's roads).
- **Route 2** goes west by the route lists' other way: Bank Side, the Air Street mini-roundabout, Sculcoates Lane,
  Beverley Road and back along Clough Road from the Cottingham Road lights (4.5 km, 95%).

What the map changed:

- **Only one way in and out**: both routes leave by the access road and Reservoir Road. Route 1's first challenge is on
  Reservoir Road (right out), route 2's at its end (left on to Clough Road), so no challenge repeats.
- **The car park aisle cannot be planned into from the access road**: the routes start on the aisle and finish at the
  west end of the access road, by the car park, so no point of the drive's start is passed again at its end.
- **The Clough Road roundabout** comes 140 m after the end of Reservoir Road: too close for a challenge on either route.

## 3. Build the scenes

```
python3 -I tools/centres/fetch_osm.py r1.osm 53.772641 -0.325733 720 4 --patches content/packs/hull/osm-patches.json
node tools/scenes/build_scene.mjs hull-route-1 "Hull" 53.772641 -0.325733 720 r1.osm 53.768667,-0.334229 53.768484,-0.333681 750468933,750468934
python3 -I tools/centres/fetch_osm.py r2.osm 53.764781 -0.342811 800 4 --patches content/packs/hull/osm-patches.json
node tools/scenes/build_scene.mjs hull-route-2 "Hull" 53.764781 -0.342811 800 r2.osm 53.768667,-0.334229 53.768484,-0.333681 750468933,750468934
```

Route 1's scene is 1.44 km square, centred north-east of the centre (Ferry Lane to Sutton Road); route 2's 1.6 km square,
centred south-west (Bank Side to Beverley Road). Route maps: `content/sources/pass2/hull/hull-route-1.png` and
`hull-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, mini-roundabouts and parked cars by metres along it, and each road user's path planned on the scene's roads
and cut to length. The cyclists are the car's own line eased 3.2 m out round the car at the kerb. The pedestrians walk
straight lines across the crossing (or the end of Reservoir Road).

- **Pull-ups** where nothing is parked on either side: route 2's is on Sculcoates Lane, because the cars mapped along
  Bank Side, on both sides, left the cyclist no room.

## 5. Drive it headless

`CENTRE=hull ROUTES=hull-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (results in
`ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1, with traffic (pattern 14): a car turning out of Sutton Road was in the Sutton Road junction as the scene stopped for the approach to the lights | The approach decision taken 35 m further back, and the set held green once the car is at the line (`lightsAll`) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the building and the way out
confirmed on site, then staging and the owner's drive.
