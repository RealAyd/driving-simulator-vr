# How the Tolworth routes were built

By `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of Sidcup and Worksop
(`../sidcup-london/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to
roads and junctions; the routes were chosen for what they teach and for what the engine can drive as depicted.

## 1. Find the centre as it is now

gov.uk's Find a driving test centre (postcode KT6 7RZ, read 10 December 2026) gives Tolworth (London), Douglas House,
1B Douglas Road, Tolworth KT6 7RZ; its map point is within 10 m of the postcode's and 125 m from the position we were
given. Pass 1's conflict (one lessons page sending Tolworth learners to Chessington; a note that Tolworth took the
closed Carshalton centre's tests) does not change the address. On OpenStreetMap the centre is the building named
Tolworth Driving Test Centre (way 1077715615) on Douglas Road beside Sage Yard (way 185571561), which is named on the
map, so no map fix was needed; the scene adds it by its id.

## 2. Read the evidence, then choose

`content/sources/pass2/tolworth-london-evidence.json`: 145 likely roads and 22 likely junctions from one publisher's
car, ADI and motorcycle lists, all from the current centre. Every car list leaves by Douglas Road and Ewell Road, left
(Surbiton, Kingsdowne Road, Ditton Road) or right (Tolworth Broadway, King Charles' Road, Red Lion Road), or right down
Douglas Road (Dennan Road, Tolworth Park Road). The two routes split that way: route 1 east and north, route 2 west and
south.

What the map changed (both routes):

- **King Charles' Road is filtered** (a short cycleway, way 840551174, "experimental modal filter") south of Alexandra
  Drive: cars cannot drive it through, though the lists do.
- **The A3 junctions are trunk road.** The Tolworth Junction is a signal-controlled ring under the A3, the Hook
  Junction another; both left out, as other centres leave trunk roads out.
- **No right turn from Elgar Avenue on to Ewell Road**: the planner goes round the Tolworth Junction instead.
- **Dennan Road from Ellerton Road** is a turn too sharp for the planner (126 degrees), so routes reach Douglas Road
  from Ewell Road only.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2000 m, 5 x 5 tiles), then a scene per route,
starting on Sage Yard facing Douglas Road:

```
python3 -I tools/centres/fetch_osm.py wide.osm 51.38297 -0.29357 2000 5
node tools/scenes/build_scene.mjs tolworth-route-1 "Tolworth (London)" 51.386294 -0.289254 640 wide.osm 51.384118,-0.293360 51.383964,-0.2928535 185571561
```

Route 1: 266 roads, 4 zebras, 12 signal crossings, 6 sets of traffic lights; the small roundabout at the end of Ewell
Road (ring ways 556560470, 556560471, 589964605, 5.8 m reach) is read as a mini-roundabout.

## 4. Plan the line, probe it, script the road users

As Sidcup: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and side roads by metres along it, and each road user's path planned on the scene's roads by the same
planner (a lane path). The cyclist is the car's lane path eased 1.8 m out round the car at the kerb (pulled in 0.5 m),
so it passes 2.3 m from the car's middle. Pedestrians walk straight lines across the crossings and the side road's end.

## 5. Drive it headless

`CENTRE=tolworth-london ROUTES=tolworth-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in
`ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Turning left at the mini-roundabout into Raeburn Avenue, the car's left side ran over the pavement at the corner; moving the whole turn out put it into the splitter islands' bollards at the entry and the exit | The line kept 0.4 m left on the way in to the give way line and 0.6 m right through the exit (`shifts`) |
| With traffic (pattern 14), on Ewell Road past the Ditton Road lights, a car queued the other way stood 0.24 m from the car going by | Ewell Road from Hollyfield Road through the lights to Douglas Road kept quiet until the car is at Douglas Road (`quietUntil` on the Hollyfield Road challenge), with Hollyfield Road behind the line |

## Route 2

The same download, the scene 1.2 km square centred 225 m west and 60 m south of the postcode's point:

```
node tools/scenes/build_scene.mjs tolworth-route-2 "Tolworth (London)" 51.382431 -0.296807 600 wide.osm 51.384118,-0.293360 51.383964,-0.2928535 185571561
```

188 roads, 5 zebras, 10 signal crossings, 7 sets of traffic lights, the Red Lion Road mini-roundabout; the Upper
Brighton Road roundabout (ring ways 691092058, 691092059, 8 m reach). Road users as route 1: the orange car west along
Ewell Road, the black car down Upper Brighton Road round the roundabout, the green car up Red Lion Road over the
mini-roundabout, the cyclist on Thornhill Road, and pedestrians on the signal crossing and the two zebras.

`CENTRE=tolworth-london ROUTES=tolworth-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`:

| Found | Fix |
|---|---|
| The pedestrian on the Upper Brighton Road crossing, set going with the instruction 50 m before the approach, was already halfway over when the car got there | Set going 5 m before the approach |
| Leaving the Upper Brighton Road roundabout at the first exit, the car ran over the splitter island's bollard | The line kept 1.3 m left through the exit |
| Turning left out of Red Lion Road (three lanes wide at its end) on to Ewell Road, the car cut the corner over the pavement | The line kept 4.2 m right through the turn, out of the left lane's corner |
| With traffic (pattern 4), a car already on the Red Lion Road mini-roundabout when its challenge began was still there as the scene stopped; at the end of Red Lion Road the car met cars turning in (0.23 m) and stood 42 s behind a bus | The mini-roundabout kept quiet from the move-off (`quietUntil`), and the end of Red Lion Road from the zebra until the car is on Ewell Road |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Three directions are new and need voice clips (`node tools/voice/make_voice.mjs`): route 1's leaving and
test-centre instructions and route 2's leaving instruction (listed in the build report); the rest already have clips.

## Route 3

Built 20 December 2026 by `../ROUTE34_BUILD_BRIEF.md`. A fresh download and a scene round the centre:

```
python3 -I tools/centres/fetch_osm.py tw.osm 51.3841 -0.2934 1600 4
node tools/scenes/build_scene.mjs tolworth-route-3 "Tolworth (London)" 51.3841 -0.2934 1200 tw.osm 51.384118,-0.293360 51.383964,-0.2928535 185571561
```

Each car's way is planned on the scene's roads by the route planner, in its left lane; the car on Ewell Road at the way
out is route 2's, moved to the new scene's origin. Red-light pauses are 5.4 m short of each stop line's lane point. In
traffic a car waiting at the mouth of Hollyfield Road was squeezed past; the turn is kept quiet from the way out until the
car is in Hollyfield Road.

## Route 4

Built 20 December 2026: the same download and a scene of the same square (`tolworth-route-4`). The cars on Thornhill
Road and Princes Avenue follow those roads' centrelines offset into their left lanes (the planner looped them); the
others are planned. The pull-up on Ravenswood Avenue is in the longest gap between the cars parked at its kerb.
