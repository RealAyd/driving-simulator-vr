# How the Leicester (Wigston) routes were built

A requested centre (Premium, 12 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the
steps in `tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of
Chadderton (`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence
pointed south-west (St Thomas Road, Little Glen Road, Leicester Road) and north (Saffron Lane, the Dorset Avenue and
Gloucester Crescent streets, Stonesby Avenue); each route was chosen for what it teaches and for what the engine can
drive as depicted. Two routes, each carrying as much of the mix as the area allows.

## 1. Find the centre as it is now: Tigers Road

- **Leicester (Wigston)**: Tigers Road, off Saffron Road, South Wigston, Leicester LE18 4WS, for car, motorcycle module 1
  and 2, ADI part 2 and part 3 tests: gov.uk's Find a driving test centre (searched for LE18 4WS, 12 December 2026),
  matched by routepov.com and every published list. Not moved.
- **Which building**: OpenStreetMap does not tag the centre. gov.uk's pin falls on a car park on the north side of Tigers
  Road beside the service road into it (way 204280642), with a long building on its north side (satellite imagery,
  viewed, not kept); the published lists end "Tigers Rd Right DTC", the north side coming from Saffron Road. Both routes
  leave by that service road; route 1 comes back in by the next service road west (way 204280659) into the same car
  park aisle (way 1561325185), route 2 by the one it left by. `osm-patches.json` names the three ways "Driving Test
  Centre". To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/leicester-wigston-evidence.json`: routepov.com's fifteen recorded tests (Saffron Road 15, Tigers
Road 15, Leicester Road 14, Saffron Lane 13, St Thomas Road 9, Welford Road 8, Station Road 7, Little Glen Road 6), the
fifteen published lists (two sites, the same text, counted once), and instructor videos read from YouTube's search page
(titles, descriptions, chapters: Drive Wizard's drives of the fifteen lists, R Drive, Sama's & Ziims, Leicester north,
Testroute). FSK Driving has no page for this centre. The video pages themselves answer this machine with a sign-in.

- **Route 1** takes the recorded tests' south-western roads: Saffron Road south, St Thomas Road and its signal crossing,
  Little Glen Road and its mini-roundabouts, Leicester Road and the Blaby Bypass roundabout (third exit, back north),
  then back by Little Glen Road (6.1 km, 96% on the evidence's roads). Reworked on 12 December for the checker's new bar
  (80%, 4 of 8): the first version came back by Hillsborough Road and Sturdee Road (70%), which no source names.
- **Route 2** takes the old lists' northern streets: the Tigers Road mini-roundabout, Gloucester Crescent, Cumberland
  Road, Dorset Avenue, Glenborne Road, Stonesby Avenue and its signal crossing, Trenant Road and Saffron Lane (4.2 km,
  96%).

What the map changed:

- **The St Thomas Road junction is lights** (the old lists have a mini-roundabout), with a slip lane and a second set of
  lights 60 m east: the decision is at the signal crossing 110 m west, and the junction is driven through.
- **Little Glen Road's two mini-roundabouts are 255 m apart**: the second (Westminster Drive) is the challenge, so the
  pull-up before it can be 300 m clear of the crossing.
- **Little Glen Road meets Leicester Road at a T 340 m north of the Blaby Bypass roundabout**, not at it: the route turns
  left on to Leicester Road and round the roundabout back north.
- **Hillsborough Road** is the only way back east from Leicester Road other than Little Glen Road, short of Glenhills Way
  (a dual carriageway 1.5 km north). No source names it, so route 1 comes back by Little Glen Road and drives it both
  ways. Its pull-up is left unshifted (the known engine limit).
- **Tigers Road's end is a mini-roundabout 110 m from the way out**: route 1's first decision is the way out, route 2's
  the mini-roundabout.
- **Glenborne Road's 220 m** is too short for a pull-up 300 m clear of the decisions either end: route 2 pulls up on
  Dorset Avenue, where its south kerb is lined with parked cars except for a 100 m gap.
- **Route 1's scene is 2.18 km square**, centred 600 m west of the centre, to take in the Blaby Bypass roundabout and
  the St Thomas Road lights (the first build, 2.0 km, cut the lights off); route 2's is 1.6 km square.

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py r1.osm 52.584439 -1.150284 1090 6 --patches content/packs/leicester-wigston/osm-patches.json
node tools/scenes/build_scene.mjs leicester-wigston-route-1 "Leicester (Wigston)" 52.584439 -1.150284 1090 r1.osm 52.58384,-1.14080 52.583864,-1.140342 204280642,1561325185,204280659
python3 -I tools/centres/fetch_osm.py r2.osm 52.589514 -1.134184 800 4 --patches content/packs/leicester-wigston/osm-patches.json
node tools/scenes/build_scene.mjs leicester-wigston-route-2 "Leicester (Wigston)" 52.589514 -1.134184 800 r2.osm 52.58384,-1.14080 52.583864,-1.140342 204280642,1561325185,204280659
```

The car starts on the car park aisle, facing the service road out. Route maps (OpenStreetMap roads, the planned line and
the eight challenges): `content/sources/pass2/leicester-wigston/leicester-wigston-route-1.png` and `-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts, mini-roundabouts and parked cars by metres along it, and each road user's path planned on the scene's roads.
Things to know here:

- **Dorset Avenue westbound**: the planner sends a path along it into Northumberland Road. The blue car is laid along
  Dorset Avenue's centreline instead, eased out past the cars parked at its south kerb and back into its lane before the
  end of Cumberland Road.
- **Tigers Road eastbound**: the planned lane path runs close to the middle past the way in, 2 m from the car waiting
  to turn right. The silver car comes out of the west service road on the planned path, then is laid along the
  centreline: eased out round the parked cars, 1.6 m off the middle on its own side past the way in, and out again.
- **The cyclists** are the car's own line, eased 3.2 m out round the car at the kerb and back in, where no car is parked
  on the far side.

## 5. Drive it headless

`CENTRE=leicester-wigston ROUTES=leicester-wigston-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1's first scene (2.0 km square) ended 30 m short of the St Thomas Road lights: no way could be planned through them | Rebuilt 2.18 km square, centred 85 m further east |
| Route 1, with traffic (pattern 4): a car waiting at the end of Little Glen Road came within 0.21 m as the car turned left on to Leicester Road | Kept clear until the car is on Leicester Road (`quietUntil` on challenge 5; a circle on challenge 6 came too late, its traffic kept clear only from 150 m before its direction) |
| Route 1 reworked (back by Little Glen Road): 6 of 6 drives passed first time | - |
| Route 2: the blue car on Dorset Avenue and the silver car on Tigers Road passed within 2.2 m of cars parked at the kerb | Both laid along the centreline, eased out past the parked cars; the silver car now comes out of the west service road, clear of those further along Tigers Road |
| Route 2: the car touched the pavement on the inside corners leaving the way out and turning back on to the aisle (the same line passes in route 1's scene) | The line 0.7 m wide of both corners (`shifts`) |
| Route 2, with traffic (patterns 4, 14 and Skip ahead): a car on the car park aisle waiting for the car came within 0.20 m as it turned on to it | The aisle kept clear to the end (`quietUntil` and a circle on challenge 8) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the building and the way out
confirmed on site, then staging and the owner's drive.
