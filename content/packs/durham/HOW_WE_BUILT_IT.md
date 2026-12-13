# How the Durham routes were built

Batch 6, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the batch 5 routes
(`../preston/HOW_WE_BUILT_IT.md`, `../bletchley/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7):
the evidence pointed to roads and junctions; the route was chosen for what it teaches and for what the engine can drive
as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

gov.uk's find-driving-test-centre service, searched on 5 December 2026 for DH7 8XL, gives "Durham" at 1st Floor Enna
House, Whitfield Court Industrial Estate, St Johns Rd, Meadowfield, DH7 8XL. The postcode's centroid is 2 m from the
position we were given, and OpenStreetMap has Whitfield Court (service way 96238267) off St. John's Road (way 27470728)
beside it. The centre has not moved or closed since; it moved here from Durham city (off Hallgarth Street) in about
2010, which matters for the evidence (section 2). The centre's building is not named on the map; Whitfield Court, the
estate's own road, is the way in and out, was added to the scene by its id and keeps its own name. The route starts on
it 70 m from St. John's Road, facing out.

## 2. Read the evidence, then choose

`content/sources/pass2/durham-evidence.json`: 0 confirmed and 88 likely roads plus 11 likely junctions, all from one
route-list publisher (drivingtesttips.biz, routes 1 to 13; intensivelessons.co.uk copies it word for word). Every list
starts and ends at the old city site, so by the rules the lists count for roads further out only, never for how a
route leaves and returns. Two of the lists come out to Meadowfield, Brandon and Langley Moor: Browney Lane, the A690,
Sawmill Lane, Brandon Lane, Black Road and the Brandon estate roads. Nothing first-hand was found. The route copies
neither list: it takes their roads in a loop of our own from the current site.

The choice: right out of Whitfield Court on to St. John's Road, north to its end on the A690, right through Meadowfield
to Langley Moor (High Street), ahead over the signal crossing by Black Road, left into Sleetburn Lane, left on to
Brandon Lane and west along it through Brandon to its end (pulling up and moving off on the way), left there down to
Sawmill Lane, Sawmill Lane to the A690, left, right into Browney Lane, and left into St. John's Road towards the centre
(6.4 km, 78% on the evidence's roads).

What the map changed:

- **No roundabout and no mini-roundabout in reach.** No mini-roundabout is mapped in the download. The roundabouts
  are Stone Bridge on the A690 (2.4 km north), the one at the far end of Browney Lane on the A167 (1.8 km south-east)
  and Cock o' the North on the A167 (1.4 km east, reached only by the A167). A loop through any of them goes by the
  A167 (a 60 and 70 mph dual carriageway) and Neville's Cross, over 10 km; out and back along Browney Lane to its
  roundabout repeats 2 km of road each way. Emerging turns (four of them, two right and two left) carry the give way
  work instead.
- **No junction traffic lights in reach either**: the nearest are on the A167 at Lowes Barn Bank, 2.5 km away. The
  lights on the route are the signal crossing's on High Street, by Black Road.
- **St. John's Road is the only way from the centre to anywhere** (north to the A690, south to Browney Lane). Going
  out north and coming back from the south drives all of it once, without repeating any.
- **Brandon Lane ends on a bend**: at its west end it meets the road from Pit Lane down to Sawmill Lane (unnamed on the
  map) at a sharp angle, so the left turn is tight and the traffic to give way to comes down Pit Lane from the right.
- **A pelican crossing 35 m before Browney Lane** on the A690. The right turn into Browney Lane is a known junction;
  the crossing is held green both ways for that challenge, so the decision is the oncoming car, not the lights.
- **The way back ends on St. John's Road**, 80 m past the Browney Lane junction and about 250 m short of Whitfield
  Court: the route planner runs a route on 80 m past its last junction, and a turn into Whitfield Court would pass the
  start point again (a point passed twice is matched to the wrong end of the drive).

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2000 m, 6 x 6 tiles), then the scene from it, 2.3 km
square centred 1.1 km north-west of the centre (no map fixes were needed):

```
python3 -I tools/centres/fetch_osm.py durham.osm 54.752 -1.615 2000 6
node tools/scenes/build_scene.mjs durham-route-1 "Durham" 54.75226 -1.623676 1150 durham.osm 54.746765,-1.609902 54.746753,-1.610447 96238267
```

313 roads, 3 signal crossings, 3 sets of signals, no mini-roundabouts, no zebra crossings.

## 4. Plan the line, probe it, script the road users

As Preston: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings, give way
ends and parked cars by metres along it. Every scripted car stays on one road, so each is that road's centreline
offset into its left lane (`tools/scenes/lane_path.py`): the orange car north up St. John's Road past Whitfield Court,
the black car south-west along the A690 past the end of St. John's Road, the grey car down Pit Lane past the end of
Brandon Lane, the blue car north-east along the A690 past Sawmill Lane, and the white car south-west along the A690
past Browney Lane. The cyclist on Brandon Lane is the road's centreline offset, eased out round the car at the kerb so
it passes 2.9 m from the car's middle. The pedestrian crosses High Street from the far kerb into the car's lane. Cars
are parked along St. John's Road in the scene, on the far side from the car both ways; none on Brandon Lane, where the
car is shifted 0.6 m to the kerb for the pull-up.

## 5. Drive it headless

`ROUTES=durham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in `ROUTES.md`). Tuning from the
runs:

Nothing needed fixing: all 6 passed on the first run. What was checked before it, from the probe and a line check
(the car's box on the carriageway all the way, nothing fixed within reach):

| Checked | Result |
|---|---|
| The tight left turn at the end of Brandon Lane, and the corners at the A690 | On the carriageway throughout; no shift needed |
| Lamp columns along Sawmill Lane | 2.3 m or more from the line |
| The red light at the crossing | The pause point is where the car stops for red, 5.6 m short of the stop line's lane point (0.2 m from it in the drive) |
| The pelican crossing 35 m before Browney Lane | Held green both ways for the right turn (`lightsAll`) |
| The cyclist and the car at the kerb | The cyclist is set going by the move-off, once the car is stopped, from 60 m behind; it passes 2.9 m from the car's middle |

## Route 2 (December 2026)

Built for the owner's decision of two routes per centre (`../ROUTE2_BUILD_BRIEF.md`), the same way.

- **The choice.** Route 1's notes left the Stone Bridge roundabout, the A690 / Lowes Barn Bank junction and the A167's
  lights and roundabouts for a second, longer route. Route 2 takes them in one loop: Browney Lane east to the A167, the
  A167 north through Cock o' the North to the Lowes Barn Bank lights, Lowes Barn Bank to Stone Bridge, and the A690 back
  through Langley Moor (9.6 km, 83% on the evidence's roads, 4 of 8 at known junctions).
- **Clockwise, not anticlockwise.** Anticlockwise would leave by the A690 as route 1 does. Clockwise, the planner could
  not at first get from Browney Lane on to the A167 north at the roundabout: the short links there (and on the A690 in
  Langley Moor) have no name and are under 40 m, and the planner takes no such way. Named in `osm-patches.json` (13
  ways), the loop plans.
- **The scene.** From one download round the centre (`fetch_osm.py`, half 2000 m, 6 x 6 tiles, as route 1's), patched,
  3.8 km square centred 750 m north-east of the centre:

```
python3 -I tools/centres/fetch_osm.py durham.osm 54.752 -1.615 2000 6 --patches content/packs/durham/osm-patches.json
node tools/scenes/build_scene.mjs durham-route-2 "Durham" 54.7518 -1.60181 1880 durham.osm 54.746765,-1.609902 54.746753,-1.610447 96238267
```

  (Route 1's scene was built before the patches; they touch none of its roads' plan.)
- **The line and the road users.** As route 1: the car's way planned through points, a probe listing stop lines,
  crossings, roundabouts, give way ends and parked cars by metres along it. Each roundabout's give way stop is where the
  car's nose is 1 m short of the ring's outer edge. The cars that go round a roundabout are planned on the scene's roads;
  the orange car on St. John's Road too, so it eases round the cars parked along it; the cyclist is the car's own lane
  eased 1.9 m out round it. The two pedestrians cross the road the car turns into: Lowes Barn Bank at its crossing, and
  the mouth of Whitfield Court along St. John's Road's footway.
- **Every direction** is one another route already uses, so it has a voice clip.

- **Drives.** Tuning from the runs:

| Found | Fix |
|---|---|
| The car's side touched the bollards on the Stone Bridge roundabout's splitter islands, coming on to the ring from Lowes Barn Bank and leaving it down the A690 | The line kept 0.6 m left past the first and 0.35 m left past the second (`shifts`) |
| Kept 0.7 m left leaving the ring, the car's middle went over the kerb (the exit is narrow between the kerb and the bollard) | 0.35 m |
| With traffic (pattern 4), a car coming down the A167 and round Cock o' the North to leave south was at the edge of the circle kept quiet for South Road as the moment came | The circle kept to South Road's approach |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.

## Routes 3 and 4 (11 December 2026)

The owner's decision: every centre gets two more routes, each a different drive from every route already there
(`../ROUTE34_BUILD_BRIEF.md`), to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`).

**Evidence.** routepov.com's centre page (30 recorded tests), the chapters of a recorded test on YouTube and a
roundabout guide were read from YouTube's search listing (s3 to s6; `ROUTES.md` says what each shows). FSK Driving has
no Durham page; every YouTube video page answered with the bot check.

**One larger download** for both new routes (the centre's map fixes applied, with three more), then the scene for each:

```
python3 -I tools/centres/fetch_osm.py durham-big.osm 54.764 -1.595 3600 8 --patches content/packs/durham/osm-patches.json
node tools/scenes/build_scene.mjs durham-route-3 "Durham" 54.7555 -1.5935 2300 durham-big.osm 54.746765,-1.609902 54.746753,-1.610447 96238267
```

### Route 3

**Choose.** Routes 1 and 2 go west (Langley Moor, Brandon) and round by the A167 and Lowes Barn Bank. Route 3 goes the
way s4's recorded test goes: the A690 to Neville's Cross, the city's south side, the A177, and back by the A167 and
Browney Lane.

What the map changed:

- **The Neville's Cross junction is a dual junction of short unnamed links**: the planner turned back at it, and went
  round by Lowes Barn Bank. Three links on the eastbound way (ways 1302089039, 1302089041, 502115325) are named A690 in
  `osm-patches.json`, as route 2's links were.
- **The Quarryheads Lane and South Road junction** has signal crossings but no junction lights on the map: an emerging
  turn.
- **Whitfield Court cannot be turned into from the south** (a short dead end the planner will not take): the route ends
  on St. John's Road, as route 1 does.

**Road users.** As route 2: paths planned on the scene's roads, the car behind on Quarry Heads Lane with the car pulled
up as a parked car. The grey car on Browney Lane is the road's own line offset 1.5 m into its lane: planned, a road user
that never leaves one road wanders off at the first junction (nothing forces its way). The pedestrian walks a straight
line across the crossing at Neville's Cross.

### Route 4

**Choose.** West, the one side of the centre no route used: the A690 to Stone Bridge, Broom Lane (in the old lists)
through Bearpark to Ushaw Moor, south to Braunespath, and Sleetburn Lane back to Langley Moor.

```
node tools/scenes/build_scene.mjs durham-route-4 "Durham" 54.7623 -1.6250 1800 durham-big.osm 54.746765,-1.609902 54.746753,-1.610447 96238267
```

What the map changed:

- **A 17 m unnamed link** (way 683235704) between Station Road and the road south to Braunespath: the planner would not
  take it. Named Station Road in `osm-patches.json` (the same council road, C18).
- **Whitfield Court cannot be turned into from the north side either**: the drive ends on St. John's Road.

**Road users.** The cyclist leaving is route 1's orange car's path moved into this scene and eased 0.9 m nearer the
kerb; the green car at Stone Bridge is route 3's black car's path moved into this scene; the others are planned on the
scene's roads. The pedestrians walk straight lines.

**Re-routed (12 December 2026)** to meet the evidence bar for new routes: Sleetburn Lane (3.1 km) is in no source and is
the only road from Ushaw Moor back to Langley Moor, so the route now turns round in the Ushaw Moor estate the old lists
name (right into Valley View, round Broom Crescent, Oakridge Road and Breckon Hill, left out of Valley View) and comes
back along Broom Lane and the A690 (the through points probed with the planner, then `check_route.mjs`: 84%, 4 of 8). Same scene;
the grey and red cars are one path east along Broom Lane past Valley View, planned on the scene's roads. The two
Sleetburn Lane challenges (emerging left at the end of Broom Lane, emerging right on to High Street) are replaced by the
right turn into Valley View and the emerge out of it.
