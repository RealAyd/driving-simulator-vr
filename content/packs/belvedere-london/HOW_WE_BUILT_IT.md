# How the Belvedere routes were built

A requested centre (December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the
model of the earlier batches (`../sidcup-london/HOW_WE_BUILT_IT.md`, `../colchester/HOW_WE_BUILT_IT.md`). Judgement
first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it
teaches and for what the engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now: Belvedere, not Erith

There are two DVSA practical test centres with "Belvedere" in their addresses, and pages mix them up (pass 1's ranked
list noted the question). Settled from the evidence, 7 December 2026:

- **Belvedere (London)**: 33 Woolwich Road, Belvedere DA17 5EE. This is DVSA's centre data as quoted on passrates.uk
  (DVSA find a driving test centre, OGL), and drivingtesttips.biz, intensivelessons.co.uk and driveJohnson's give the
  same. postcodes.io puts DA17 5EE at 51.483605, 0.142249, the position we were given (51.48359, 0.14236): matches.
  drivingdata.co.uk has its own 2025-26 results (40.5% of 4,245 tests), so it is open.
- **Erith (London)**: Crabtree Manorway North, Belvedere DA17 6LJ, about 2.6 km north-east, on the industrial estate there,
  with its own results (51.6% of 5,809 tests in 2025-26). Its postal address is also Belvedere (DA17), which is
  where the mix-up comes from: some pages file Belvedere's route lists under Erith, and one instructor's account says
  Belvedere's tests used Erith's parking bays for a time.
- **Albert Road** (DA17 5LJ), given on some pages, is the same Belvedere site: the centre is on the one-way service road
  beside Woolwich Road, which is entered from Albert Road, about 240 m from the Albert Road postcode's point. The route
  lists end "Albert Rd, Slip Rd, DTC" and start "DTC, Slip Rd, end of road, right or left, Woolwich Rd".

So this route is from the Woolwich Road site. gov.uk's centre finder could not be checked (a postcode form, and its
service did not connect from this machine): *to recheck on the gov.uk centre finder*.

The centre's road on the map is way 5180220, named Woolwich Road, one-way west with one lane, a service road on the south
side of the A206 entered from Albert Road (way 26630556, one-way north). It needs no patch: it has a name, so the
planner can use it, and the route starts on it outside the centre, facing west. The instructor's tip on driveJohnson's
page says the same: the test starts in a one-way street.

## 2. Read the evidence, then choose

`content/sources/pass2/belvedere-london-evidence.json`: 0 confirmed and 68 likely roads, and 1 confirmed and 5 likely
junctions. One route-list publisher (drivingtesttips.biz, routes 1 to 15; intensivelessons.co.uk has the same lists, so
they count once) whose lists start and end at the current site; the instructor's tip, which confirms the one-way start
but names no road; and a learner's account with no roads. The lists' busiest roads: Woolwich Road, Albert Road, Knee
Hill, Eastern Way, Bedonwell Road, Nuxley Road, Harrow Manorway, Bronze Age Way, Picardy Road and Lower Road; their
junctions: the Knee Hill lights, the Knee Hill roundabouts, the Woolwich Road mini-roundabout by Heron Hill, the Erith
Road mini-roundabout (Picardy Road / Erith Road / Nuxley Road), the Lower Road lights at Bronze Age Way, and a Bedonwell
Road mini-roundabout the map does not show.

The choice: along the service road and left on to Woolwich Road, west over the zebra by New Road, right at the Knee Hill
lights, up Knee Hill and ahead at its roundabout, right into Abbey Wood Road and along Abbey Road to pull up and move
off, round by Gilbert Road, St Augustine's Road, Heron Hill, Upper Abbey Road and Abbey Crescent, right on to Picardy
Road, ahead at the mini-roundabout into Nuxley Road, and back by Albert Road (6.2 km, 92% on the evidence's roads).

What the map changed:

- **The way out is fixed**: the service road is one-way west and runs out on to the A206 at a shallow angle, so the
  first move is always a left on to Woolwich Road with traffic coming from behind on the right. The way back is fixed
  too: only Albert Road leads into the service road.
- **The Harrow Manorway flyover**: Harrow Manorway crosses over Knee Hill north of the roundabout; Abbey Wood Road is
  reached from Knee Hill below it.
- **The A206 cannot enter the Picardy Road mini-roundabout in the planner**: from the A206's west arm (way
  1377413949) the planner finds no path into the mini-roundabout, east on to Erith Road or into Nuxley Road, though the
  map shows them meeting. A first plan, back along the A206 and into Nuxley Road at the mini-roundabout, was dropped for
  this; the route comes into the mini-roundabout from Picardy Road, which plans. Not investigated further (the engine is
  not ours to change here); listed for the main session.
- **Victoria Street is a dead end** at its west end on the map, so a way back by Harold Avenue and Victoria Street was
  dropped.
- **The first scene was too small to the east**: Picardy Road lay on its edge. It was rebuilt centred 60 m further east
  and 70 m larger.
- **The zebra on Woolwich Road** by New Road is on the map and on the way west; no source names it.

## 3. Build the scene

One OpenStreetMap download round the scene (`fetch_osm.py`, half 1120 m, 4 x 4 tiles), the fixes in
`osm-patches.json` applied (section 5), then the scene, 2.24 km square centred about 300 m north and 465 m west of the
postcode's point:

```
python3 -I tools/centres/fetch_osm.py belv2.osm 51.486285 0.135652 1120 4
python3 -I tools/centres/patch_osm.py belv2.osm content/packs/belvedere-london/osm-patches.json belv2p.osm
node tools/scenes/build_scene.mjs belvedere-london-route-1 "Belvedere (London)" 51.486285 0.135652 1120 belv2p.osm 51.483779,0.142937 51.483806,0.14236
```

623 roads, three mini-roundabouts, 14 zebras, 12 signal crossings and 8 sets of lights; the car starts on the service
road (way 5180220).

## 4. Plan the line, probe it, script the road users

As Sidcup: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads.
The orange car comes west along Woolwich Road past the end of the service road; the grey car comes down Bostall Hill and
straight over the Knee Hill lights; the black car comes in from Harrow Manorway, round past the Knee Hill entry and off
on McLeod Road; the blue car comes up Picardy Road past the end of Abbey Crescent. The planner runs a path on only 80 m
past the last junction it takes, so each road user's last point was put on a side road beyond its stretch and the path
cut to length.

The green car at the mini-roundabout could not be planned (section 2: no way from the A206 into the mini-roundabout), so
its path was built by hand: the A206's and Erith Road's centrelines offset 1.75 m into the eastbound lane, joined by an
arc round the north side of the mini-roundabout (4.2 m from its middle at the closest), resampled every 2.5 m and
smoothed. The cyclist on Abbey Road is the road's centreline offset into the car's lane and eased out round the car at
the kerb (`tools/scenes/lane_path.py`), so it passes 2.7 m from the car's middle. The pedestrian crosses the Woolwich
Road zebra from the car's side.

## 5. Drive it headless

`CENTRE=belvedere-london ROUTES=belvedere-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts
--testTimeout=600000` (results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| The checker placed the leaving challenge at the end of the route (6.1 km): the way back runs along the service road past the start | Its direction given at the first point of the car's planned line, so it is found at 0 m |
| Without traffic, the car's middle crossed a strip of pavement 0.25 m wide turning right at the Knee Hill lights: Woolwich Road there is mapped as two one-way carriageways side by side, and the scene left a gap between them | `osm-patches.json`: the westbound carriageway's six nodes moved 0.6 m north, so the two meet; the scene rebuilt; the wait in the junction and the lights' stop line moved with it |
| Without traffic, the car hit the street name posts on the inside corner from Knee Hill into Abbey Wood Road (found too by checking the planned line: it crossed the corner's pavement) | The line moved up to 2 m left round the corner (`shifts`) |
| Without traffic, on the sharp way off the Knee Hill roundabout (a splitter island's bollard on the right, the pavement on the left), the car's middle ran 0.5 m wide on to the pavement | The line moved 0.3 m right there (`shifts`); more put it into the bollard |
| Without traffic, the car's middle crossed the pavement at the tip of the triangle where Nuxley Road splits at Albert Road: the planner took the arm that turns back round the tip on 3 m one-way lanes; shifts of the line did not cure it | `osm-patches.json`: the unnamed one-way link from Nuxley Road straight into Albert Road named Albert Road (the planner does not turn into short unnamed ways), so the route uses it |
| With traffic (pattern 4), a background car came round the mini-roundabout from Erith Road towards the car while it stood at the give way line | Quiet circles further out along Erith Road and on Essenden Road |
| The authoring check fails on the move-off's clear stage for this route and for every other route with a move-off (Sidcup's fails the same way on this branch): the shared rule that moving off is always signalled (`turnButtons.ts`) marks the signal at the challenge, but the check assesses each stage alone | Not fixable in the route: a shared test or engine change, listed in the build report |

## Route 2 (December 2026)

Built by `../ROUTE2_BUILD_BRIEF.md` the same way as route 1, with the same evidence and map fixes. The evidence file
suggested the second route: "south and east by Bedonwell Road, Brook Street and Erith Road".

**Choosing.** The one-way roads fix both ends: out along the service road and left (west) on to Woolwich Road, and back
in only up Albert Road, which is reached only down Nuxley Road from the Picardy Road mini-roundabout. So route 2 goes
west a little way, south by Westergate Road to Bedonwell Road, east by Parsonage Manorway, north up Brook Street and
west along Erith Road to the mini-roundabout: clockwise, all left turns. A first try that turned right off Woolwich
Road into Nuxley Road at the Picardy Road mini-roundabout from the west could not be planned (the planner took the
car round by Essenden Road and Picardy Road instead).

**Scene.** The same download (here half 1700 m, 4 x 4 tiles, the fixes applied), the scene 1.8 km square centred 50 m
east and 125 m south of the postcode's point (a first, 1.6 km square, missed Brook Street):

```
python3 -I tools/centres/fetch_osm.py belv.osm 51.48359 0.14236 1700 4 --patches content/packs/belvedere-london/osm-patches.json
node tools/scenes/build_scene.mjs belvedere-london-route-2 "Belvedere (London)" 51.482467 0.143081 900 belv.osm 51.483779,0.142937 51.483806,0.14236
```

293 roads, two mini-roundabouts, four zebras, no lights. Route 1's coordinates move to route 2's scene by (-515, -425).

**Road users.** The cyclist leaving is route 1's orange car's lane on Woolwich Road, 0.8 m in to the kerb; the blue car
on Bedonwell Road, the grey car up Brook Street (from south of the Parsonage Manorway junction) and the white car along
Erith Road are lane paths along the roads' centrelines, 1.6 m to the left; the green car is planned on the scene's roads
down Picardy Road round the mini-roundabout into Nuxley Road; the cyclist on Bedonwell Road is the car's own lane eased
1.8 m out; the pedestrian walks the Albert Road footway across the service road's mouth.

**Drives.** All six passed first time.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report.

## Route 3 (21 December 2026)

One download round the scene, with the fixes in `osm-patches.json` that fall inside it (the Albert Road link; the
Knee Hill nodes are outside it, so `patch_osm.py` is run with that entry alone):

```
python3 -I tools/centres/fetch_osm.py b3.osm 51.487373 0.150293 800 5
python3 -I tools/centres/patch_osm.py b3.osm albert-link-patch.json b3.osm
node tools/scenes/build_scene.mjs belvedere-london-route-3 "Belvedere (London)" 51.487373 0.150293 800 b3.osm 51.483779,0.142937 51.483806,0.14236
```

The scene is 1.6 km square, centred 600 m north-east of the centre. Route map:
`content/sources/pass2/belvedere-london/belvedere-london-route-3.png`.

| Found | Fix |
|---|---|
| The planner stopped the road users' paths 80 m past their first junction (the van and the red car on Woolwich Road, the silver car on Picardy Road) | Their paths are lane paths taken from the roads' centrelines (`tools/scenes/lane_path.py`) |
| The pull-up 130 m east of Gideon Close: the cyclist coming out round the car passed through cars parked on the far side | The pull-up moved west, short of them |
| The line touched the pavement at the corner from Harold Avenue into Barnfield Road, and on Albert Road just before the mini-roundabout | Moved 0.8 m right and 0.6 m left (shifts) |

## Route 4 (21 December 2026)

```
python3 -I tools/centres/fetch_osm.py b4.osm 51.47857 0.138754 760 5
python3 -I tools/centres/patch_osm.py b4.osm albert-link-patch.json b4.osm
node tools/scenes/build_scene.mjs belvedere-london-route-4 "Belvedere (London)" 51.47857 0.138754 760 b4.osm 51.483779,0.142937 51.483806,0.14236
```

The scene is 1.52 km square, centred 600 m south-west of the centre. Route map:
`content/sources/pass2/belvedere-london/belvedere-london-route-4.png`.

| Found | Fix |
|---|---|
| The first line (out along Woolwich Road and straight down Bedonwell Road's west end) met only 1 of 8 known junctions: none of the evidence's junctions is south of Woolwich Road | The route goes round by route 3's loop first and turns left at the Woolwich Road mini-roundabout (2 of 8) |
| Through points placed on the two roundabouts' rings stopped the planner | Points on the roads either side instead |
| The road users' paths stopped short in the planner | Lane paths from the roads' centrelines, as on route 3 |
| The grey car (1) passed 2.06 m from the car waiting at the end of the service road | The waiting point moved 3 m back |
| With Skip ahead, a car was on the Little Heath Road roundabout as the car reached its line | The roundabout kept clear from the Lenham Road turn on (challenge 5's `quiet` and `quietUntil`) |
| The line touched the Little Heath Road roundabout's splitter bollard, the island kerb of the small roundabout by Nuxley Road, and (as route 3) the corners into Barnfield Road and on Albert Road | Moved 0.6 to 0.8 m (shifts) |

