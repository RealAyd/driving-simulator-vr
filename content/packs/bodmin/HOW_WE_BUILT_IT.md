# How the Bodmin routes were built

Batch 7, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the batch 6 routes
(`../durham/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and
junctions; the route was chosen for what it teaches and for what the engine can drive as depicted. One route per
centre, carrying the whole mix.

## 1. Find the centre as it is now

gov.uk's find-driving-test-centre service, searched on 5 December 2026 for PL31 1RD, gives "Driving Test Centre Bodmin
Beatrice Road" at Units 32 - 36, Walker Lines Offices, Beatrice Road, Bodmin, PL31 1RD (car and motorcycle module 2).
postcodes.io puts the postcode at the position we were given. OpenStreetMap has Beatrice Road (way 165937644) 78 m
away and a service road off it beside the units (way 791283981), taken as the centre's way out; the building is not
named on the map. The centre moved here from Dennison Road, in the town centre, after DVSA closed Dennison Road for
roadworks in August 2016 (its bulletin, s5), which matters for the evidence (section 2).

## 2. Read the evidence, then choose

`content/sources/pass2/bodmin-evidence.json`: 0 confirmed and 48 likely roads plus 10 likely junctions. The route lists
(intensivelessons.co.uk, 12 routes; drivingtesttips.biz has the same lists, counted once) all start and end at Dennison
Road, so by the rules they count for roads further out only, never for how a route leaves and returns. One first-hand,
post-move account (a parent's question on drivingtesttips.biz, 2023) has tests turning right out of the centre, down
the hill and right again. The route copies no list: it takes their roads in a loop of our own from the current site.

The choice: right out on to Beatrice Road, right into Normandy Way (the first-hand account, by the map), right into
Omaha Road, left at its end on to Castle Canyke Road, right at its end on to St Nicholas Street (pulling up and moving
off on it), right at the Turf Street mini-roundabout on to Priory Road, over the signal crossing, through the
Launceston Road and Gilbert Road roundabouts, the A38 south to Carminow Cross, the second exit on to Carminow Road,
and right into Normandy Way (5.2 km, 96% on the evidence's roads).

What the map changed:

- **The first plan left the centre left**, up Beatrice Road to Castle Canyke Road, with an emerging right turn from
  Priory Road on to the A38 and a challenge at the Launceston Road roundabout. On the map Priory Road meets the A38 at a
  shallow fork (Tollgate House), nearly straight on, so that "turn" was dropped; then the first-hand account's "right
  out, down the hill, right again" was taken for the way out, which also gave the left emerge from Omaha Road the mix
  needed. The Launceston Road roundabout challenge went to keep eight.
- **No mini-roundabout challenge**: the Turf Street mini is driven 105 m before the signal crossing, too close for two
  challenges; the other minis in the scene are off any loop of this length (`ROUTES.md`).
- **No junction traffic lights**: the only signals mapped in the scene are the Priory Road crossing's.
- **The way back ends on Normandy Way**, 125 m short of Beatrice Road: the route planner runs a route on past its
  last junction, and a turn back into the centre would pass the start point again.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2200 m, 6 x 6 tiles), then the scene from it, 1.8 km
square centred 465 m north of the centre (no map fixes were needed):

```
python3 -I tools/centres/fetch_osm.py bodmin.osm 50.4655 -4.712 2200 6
node tools/scenes/build_scene.mjs bodmin-route-1 "Bodmin" 50.463917 -4.70616 900 bodmin.osm 50.459893,-4.706019 50.45974,-4.705807 791283981
```

329 roads, 1 signal crossing with its set of signals, 5 mini-roundabouts, no zebra crossings. A first build (half 760
m) did not reach Carminow Cross.

## 4. Plan the line, probe it, script the road users

As Durham: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings, give way
ends and parked cars by metres along it. Each scripted car's way was planned on the scene's roads by the same planner,
in its left lane: the orange car down Beatrice Road past the centre's way out and on south along Normandy Way; the red
car north-west along Castle Canyke Road past Omaha Road; the black car south down St Nicholas Street past Castle Canyke
Road into Lostwithiel Road; the blue car from Carminow Road round the north side of Carminow Cross (planned to the
ring, then out along the A38 east by hand: the planner would not take that exit) and the white car east along Carminow Road
from just past the end of Respryn Road, past Normandy Way, eased 0.7 m nearer its kerb past the car waiting to turn. The cyclist
on St Nicholas Street is the car's own line, eased out round the car at the kerb so it passes 3.5 m from the car's
middle. The pedestrian crosses Priory Road from the far kerb into the car's lane. Cars are parked along Beatrice Road,
Normandy Way, Omaha Road, Castle Canyke Road and Carminow Road in the scene, at least 2.4 m off the car's line; none on St Nicholas Street, where
the car is shifted 0.6 m to the kerb for the pull-up.

## 5. Drive it headless

`ROUTES=bodmin-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in `ROUTES.md`). Tuning from the
runs:

| Found | Fix |
|---|---|
| The inside wheels crossed the pavement on the tight left corner from Omaha Road on to Castle Canyke Road | A shift 1.3 m out from the kerb round the corner |
| The car touched the bollards on the splitter islands into the Launceston Road and Gilbert Road roundabouts on Priory Road | A shift to the left on each way in: 0.6 m at Launceston Road, 0.6 m at Gilbert Road at first; with traffic the car waited at the Gilbert Road line and touched it, so 1 m there, held to the line |
| With traffic (pattern 14, and with Skip ahead), a background car turning at the end of Respryn Road met the white car turning out of it on to Carminow Road; a quiet zone there did not stop it | The white car starts on Carminow Road just past the end of Respryn Road (paced by the runner as before), and the quiet zone stays |

Checked before the runs, from the probe and the actor paths:

| Checked | Result |
|---|---|
| Each scripted car passing the car at its pause | 5 m or more at the give way lines; 3.5 m from the white car at the right turn |
| The red light at the crossing | The pause point is where the car stops for red, 5.4 m short of the stop line's lane point |
| The cyclist and the car at the kerb | Set going by the move-off, once the car is stopped, from 70 m behind; passes 3.5 m from the car's middle |

## Route 2: Carminow Cross and Priory Road

Built 9 December 2026 by `../ROUTE2_BUILD_BRIEF.md`, the same steps.

**Choosing.** The roads near Walker Lines that the evidence supports make one loop (route 1). Route 2 drives it the
other way round, and puts its challenges where route 1 has none: emerging left on to Carminow Road, the first exit at
Carminow Cross, the Gilbert Road roundabout, the Turf Street mini-roundabout, the pull-up on Castle Canyke Road and the
right turn into Beatrice Road. Other loops were weighed and left: Lostwithiel Road and College Lane (old lists only,
a dead end for a loop back), Launceston Road and the A30 (past 8 km). Whether this counts as a second route is for the
owner (`ROUTES.md`, route 2).

**Scene.** The same download, a 1.8 km square centred on the loop:

```
node tools/scenes/build_scene.mjs bodmin-route-2 "Bodmin" 50.464070 -4.706372 920 bodmin.osm 50.459893,-4.706019 50.45974,-4.705807 791283981
```

**Road users.** As route 1. The planner finds no way for a car starting on the A30 / A38 trunk pieces at Carminow
Cross, so the blue car's path round the ring is built from the ring's own lane centrelines.

**Drives** (`CENTRE=bodmin ROUTES=bodmin-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`):

| Found | Fix |
|---|---|
| The line came within the car's width of the bollards on the splitters' noses into and out of the Gilbert Road roundabout (found by checking the car's outline along the line before driving) | Its line kept 1 m left on each (`shift`s; the car's outline 0.5 m clear) |
| Turning left from Beatrice Road into Normandy Way, the car cut the corner over the pavement | Its line kept 0.9 m right round it |
| The cyclist rode on past the car along a line 0.6 m nearer the kerb than the car's, through the cars parked further down Castle Canyke Road | Once past the car, the cyclist keeps to the car's own line |
| The white car's path along Castle Canyke Road ran through the cars parked at its kerb | Eased out round them (up to 1.9 m) |
| In traffic (pattern 4), background cars knotted at the side road joining Carminow Road before Carminow Cross, and the car stood 104 s | That junction kept quiet from before the direction for Carminow Cross |

## Routes 3 and 4 (18 December 2026)

**Evidence.** routepov.com's centre page (s6 in the evidence file) counts the roads on 38 tests recorded from Walker
Lines: Lostwithiel Road 34, Beatrice Road 28, Normandy Way 26, Higher Bore Street 25, St Leonards 25, Carminow Cross 24,
Dennison Road 24, St Nicholas Street 22. Those roads are now *confirmed*; St Leonards is added. fskdriving.co.uk has no
Bodmin page (404 on 18 December 2026); no YouTube route video was searched for (the usage cap on this batch).

**Route 3** goes west, where s6's roads are and no route went. Its scene is new and larger, to reach Westheath:

```
python3 -I tools/centres/fetch_osm.py bodmin-w.osm 50.4630 -4.7240 1600 4
node tools/scenes/build_scene.mjs bodmin-route-3 "Bodmin" 50.4630 -4.7240 1600 bodmin-w.osm 50.459893,-4.706019 50.45974,-4.705807 791283981
```

What the map changed: Lower Bore Street and Fore Street are one-way westbound, and Beacon Road's east end too, so the
loop goes out by Dennison Road and back by Barn Lane, Beacon Road and Crinnick's Hill; the St Leonards and Boundary
Road mini-roundabouts come in pairs 25 m apart and are driven; Whitestone Road meets St Mary's Road unsplit (a
T-junction the first probe missed), so the pull-up moved north to between Trelawney Road and Rock Lane.

**Route 4** goes south and east. Its scene is route 2's area, rebuilt under its own name:

```
python3 -I tools/centres/fetch_osm.py bodmin-e.osm 50.464070 -4.706372 920 3
node tools/scenes/build_scene.mjs bodmin-route-4 "Bodmin" 50.464070 -4.706372 920 bodmin-e.osm 50.459893,-4.706019 50.45974,-4.705807 791283981
```

What the map changed: Carminow Road reaches Carminow Cross as two one-way pieces, so the car's points are on them; the
exits from Carminow Road, clockwise, are the A38 north, the A38/A30 east and Carminow Road back (third). The planner
ends the route 90 m into Normandy Way (a last point further along matched the way out and was dropped).

**Line, probe, road users** (both routes, as routes 1 and 2): the car's way planned through points on the scene's
roads; a probe listing every junction, roundabout, signal, crossing and parked car by metres along it; each road user's
path planned on the scene's roads the same way (the car behind at each move-off planned with the car pulled up as a
parked car, then eased 1.1 m out past it); each pedestrian a straight line across its crossing. Each give way stop is
11 to 13 m back from the junction's middle, so its road user passes at least 5.5 m from the car's nose. The route
files are written from per-challenge specs in the shape and wording of routes 1 and 2.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.
