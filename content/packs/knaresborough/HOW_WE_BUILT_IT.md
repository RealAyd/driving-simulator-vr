# How the Knaresborough routes were built

A requested centre (not Premium), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, to the owner's
review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of St Helens (Liverpool) (`../st-helens-liverpool/HOW_WE_BUILT_IT.md`).

## 1. Find the centre as it is now: Grimbald Crag Court

- **Knaresborough**: Ground Floor Unit 9, Grimbald Crag Court, St James Business Park, HG5 8QB: gov.uk's Find a driving test
  centre (11 December 2026), matched by routepov.com and OpenStreetMap (node 5398733799). Not moved.
- **Which way out**: the yard of Grimbald Crag Court has one way in and out (way 620665306), on to Grimbald Crag Close. The
  yard's road is a loop whose end touches its own middle, which the planner reads as a dead end: both routes start on its
  stub, facing the Close, and end on the loop past it. To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/knaresborough-evidence.json`: routepov.com's eleven recorded tests, an instructor's clips of the
test area, the car park video, and two weaker pages. Every test uses Grimbald Crag Way and Wetherby Road; most take York
Road into the town. The bar (50% and 2 of 8) was met by both routes on the first plan that kept to the tests' roads.

- **Route 1** goes east by the A658 and A59 roundabouts and Arnold Kellett Way and back by York Road and Wetherby Road
  (4.5 km, 96%, 4 of 8).
- **Route 2** goes into the town by Wetherby Road, York Road, York Place and High Street to Bond End, and back by
  Stockwell Lane and Chain Lane (5.9 km, 62%, 3 of 8).

What the map changed:

- **Grimbald Crag Link does not reach Grimbald Crag Road**: the business park is not a loop, so both routes leave left down
  Grimbald Crag Close.
- **The York Road lights are a staggered crossroads** with the signal mapped on Chain Lane's end only: three map fixes give
  Wetherby Road a stop line, take York Road's east-going one out of the middle of the junction, and leave York Road's
  east-going traffic without one (no node to carry it); no route drives that way through.
- **Grimbald Bridge's shuttle signal** is mapped mid-bridge: moved to the bridge's north end, south-going only.
- **Cars parked along Grimbald Crag Close** push a car coming down it into the middle: route 1's turn back in has a
  pedestrian crossing the way in, not an oncoming car.
- **The Chain Lane mini-roundabouts are 17 m apart**: one decision, at the first.

## 3. Build the scenes

```
python3 -I tools/centres/fetch_osm.py r1.osm 54.0028 -1.4430 880 4 --patches content/packs/knaresborough/osm-patches.json
node tools/scenes/build_scene.mjs knaresborough-route-1 "Knaresborough" 54.0028 -1.4430 880 r1.osm 54.00098,-1.44361 54.0011,-1.443921 620665306
python3 -I tools/centres/fetch_osm.py r2.osm 54.0065 -1.4565 1060 5 --patches content/packs/knaresborough/osm-patches.json
node tools/scenes/build_scene.mjs knaresborough-route-2 "Knaresborough" 54.0065 -1.4565 1060 r2.osm 54.00098,-1.44361 54.0011,-1.443921 620665306
```

(A rerun of `fetch_osm.py` reuses the tiles it finds next to the output: change the output name when the area changes.)

## 4. Plan the line, probe it, script the road users

As St Helens: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, mini-roundabouts and parked cars by metres along it, each road user's path planned on the scene's roads and
cut to length (the oncoming cars eased round the parked cars as the planner does), cyclists on the car's own line eased out
round it at the kerb, pedestrians on straight lines across the crossings.

## 5. Drive it headless

`CENTRE=knaresborough ROUTES=knaresborough-N npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in
`ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: held at the York Road lights for good | The challenge's lights point is the stop line itself, not the signal group's middle |
| Route 1: the car stopped short of the stop moments at both sets of lights | The stop moments moved back to where the car stops, 5 m before the line |
| Route 1: the oncoming car passed 0.9 m from the car waiting to turn into the yard | Parked cars push it into the middle there: a pedestrian crossing the way in instead |
| Route 1, the car coming over Grimbald Bridge came late | Its path cut to start 45 m before the bridge |
| Route 1, traffic pattern 4: a car turning into Grimbald Crag Close met the car turning out face to face | The first challenge keeps the end of the Close clear until the car is on Grimbald Crag Way (`quietUntil`) |
| Both routes, traffic: cars queued at York Road's east-going stop line, in the middle of the junction, stood where the pedestrians cross | That stop line taken out (map fix); the pedestrians cross the mouth of Wetherby Road short of its stop line |
| Route 2: the car touched the pavement turning out of the yard, and a street name sign between the Chain Lane mini-roundabouts | The line moved 1.2 m away at each (`shifts`) |
| Route 2, traffic: cars waiting at the Bond End mini-roundabout's give way and at the end of King James Road were inside the challenges' clear areas | The areas at the junctions themselves made smaller |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the centre's yard confirmed on site,
then staging and the owner's drive.

## Routes 3 and 4 (22 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`: two more routes, each different from every route at the centre.

- **Evidence first.** routepov.com's page is unchanged (eleven tests, the same eight roads); fskdriving.co.uk has no page
  (404); the instructor's clips are still titles only. One new source: an instructor's guide (Fantoni Driving School, June
  2025) names the roundabouts round St James's Retail Park, the town centre and High Street, and Waterside. A page that
  lists most of the town's roads is a preview of paid routes: not used. So no source we may use names the roads across
  between the tests' main roads, and both routes keep more than half their length on the named ones.
- **Where they go.** Route 1 takes the bypass north and York Road west; route 2 the town centre. Route 3 takes Manse
  Lane, York Road west, King James Road and the Aspin estate back to Wetherby Road (4.4 km, 55%, 2 of 8). Route 4 turns
  right at the York Road lights, goes east to the Swallowtail Way estate and back by the A59 roundabout, Arnold Kellett
  Way south and Grimbald Crag Way (5.7 km, 72%, 4 of 8 by the checker). Ruled out: a loop by Chain Lane to the north-east
  (the estates do not join on the map), anything coming back east along York Road through the Wetherby Road lights (no
  stop line there in the scene) and a southern loop by Calcutt and Thistle Hill (8 km, under half on named roads).
- **Scenes.** One download, 4 km square (6 x 6 tiles, the centre's fixes applied), no new map fixes:

  ```
  python3 -I tools/centres/fetch_osm.py wide.osm 54.004 -1.452 2000 6 --patches content/packs/knaresborough/osm-patches.json
  node tools/scenes/build_scene.mjs knaresborough-route-3 "Knaresborough" 54.0025 -1.4540 820 wide.osm 54.00098,-1.44361 54.0011,-1.443921 620665306
  node tools/scenes/build_scene.mjs knaresborough-route-4 "Knaresborough" 54.0038 -1.4432 900 wide.osm 54.00098,-1.44361 54.0011,-1.443921 620665306
  ```

- **Line and road users** as routes 1 and 2: the way planned through points and probed (stop lines, crossings,
  roundabouts, side roads on each side, parked cars, and the car's corners against the carriageway); each car on a lane
  path planned on the scene's roads and cut to length; the car and the cyclist passing the pull-ups on the car's own line
  eased 2.4 m and 2 m out; the pedestrian on a straight line over the zebra. Two challenges have no road user: the right
  answer is to go.
- **Tuning.**

| Found | Fix |
|---|---|
| Route 3, the first drive: the van out of Chain Lane stood at its own stop line for good while the lights were held for the car, and the drive never went on | A road user crossing at held lights comes by a way with no stop line: a van turning right off York Road's east-going side (route 3), a car along it (route 4) |
| Route 4: the planner would not plan a way west along Grayling Grove to the mini-roundabout | The blue car's path made by hand: the road's middle, 1.6 m to its own side |
| Route 4: "then take the next road on the left" in the mini-roundabout's direction failed the checker (it counts the roads before the mini-roundabout) | "the first road on the left": Goldfinch Street is the only one after the mini-roundabout |
| Route 4: the car's corner over the kerb on the bend of Brimstone Drive at Copper Close (the probe) | The way moved 0.8 m off the kerb there |
| Route 3, traffic pattern 4: a bus waiting at the mouth of Aspin Park Drive stood where the car swings round the sharp left turn into it, touching distance away | The mouth kept clear from the move-off until the car is on Aspin Park Drive (`quietUntil`) |
| Route 4, the parked-cars check: the blue car's path into Cardinal Way ran past a car parked along it | The path ends short of that car |
| Route 4, traffic pattern 14: where Brimstone Drive splits before its roundabout both ways' lines meet at one point, and a car coming off the roundabout passed the car waiting to join it 0.17 m away | The car's way moved 0.8 m to its own side there |
| Route 4, traffic pattern 14: past the A59 roundabout the red car's line ran into a bus queuing where York Road's two carriageways join again | The red car's path ends short of that point |

- **Voice.** Three directions have no recorded clip yet (spoken by the device until recorded): "At the traffic lights, go
  straight ahead, please." and "At the traffic lights, turn left, then at the mini-roundabout, take the first exit,
  please." (route 3), and "At the mini-roundabout, turn right, then take the first road on the left, please." (route 4).
