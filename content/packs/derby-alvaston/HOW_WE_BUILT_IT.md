# How the Derby (Alvaston) route was built

Batch 6, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the batch 4 and 5
routes (`../kettering/HOW_WE_BUILT_IT.md`, `../preston/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md`
section 7): the evidence pointed to roads and junctions; the route was chosen for what it teaches and for what the
engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

gov.uk's centre finder, searched for DE21 7AY on 5 December 2026, lists Derby (Alvaston) at Off Belmore Way, Alvaston,
Derby DE21 7AY, for car, ADI part 2 and ADI part 3 tests: open, and at the position we were given. OpenStreetMap has a
DVSA office area named "Driving Test Centre" (way 1305593902) 20 m from that point, beside the building with the
address (way 425418156), in a yard west of Belmore Way. The map joins the yard to public roads only by private service
roads from Quintin Road, on the far side. Because gov.uk says "Off Belmore Way", the way in is taken to be the gated,
unrestricted service road off Belmore Way (way 609498722, and way 609498725 behind it), 50 m east of the yard: *to
confirm on the ground*. Both ways were added to the scene by their ids; the route starts on the first, facing Belmore
Way.

## 2. Read the evidence, then choose

`content/sources/pass2/derby-alvaston-evidence.json` (written in this batch): 0 confirmed and 51 likely roads plus 5
likely junctions, all from one route-list publisher (drivingtesttips.biz, routes 1 to 14; intensivelessons.co.uk has
the same text) and one weaker lessons page. The lists start and end at the old Derby centre on Sinfin Lane, about 4 km
south-west, so they are used for roads further out only. Paid route sellers were not opened. The route copies none of
the lists: it takes the roads they name within reach of Belmore Way (Raynesway and its roundabouts, Shardlow Road,
Boulton Lane, Crayford Road, Holbrook Road) in an order of our own.

The choice: right out of the way in, Belmore Way, the second exit at the Raynesway Park roundabout, Raynesway south
through the lights at Raynesway Island, Shardlow Road round Blue Peter Island, right into Nunsfield Drive, left on to
Boulton Lane, left at the Brackens Lane mini-roundabout into Crayford Road, left into Holbrook Road to pull up, then
Field Lane back to Shardlow Road, the signal crossing at Blue Peter Island, and Raynesway and Belmore Way back (4.5 km,
65% on the evidence's roads).

What the map changed:

- **Belmore Way is a dead end to the north** and reaches only the Raynesway Park roundabout to the south: every route
  from this centre starts with that roundabout.
- **Boulton Lane's north end is left-out only** (on to Harvey Road westbound), so the loop goes out by Shardlow Road
  and comes back by Field Lane, not the other way round.
- **A first plan turned right into Field Lane** and came back by Courtland Drive: a signal crossing's stop line is at
  the mouth of Field Lane, where the car would wait to turn. The right turn moved to Nunsfield Drive.
- **The two big roundabouts on Raynesway have traffic lights.** The Raynesway Park roundabout has none on Belmore
  Way's entry, so the give way there is the roundabout challenge; the ring signal 27 m on and Raynesway Island's lights
  are left to the engine (lights no challenge is about change for the car after a wait). The black car's path starts
  just past its own stop line, so a red does not hold it.
- **The way back ends on Belmore Way** about 280 m short of the way in: the route planner runs a route on 80 m past
  its last junction, and Belmore Way has none between the roundabout and the way in.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2500 m, 6 x 6 tiles), the one map fix, then the scene
from it, 2 km square centred 750 m south of the centre:

```
python3 -I tools/centres/fetch_osm.py derby.osm 52.90185 -1.43092 2500 6
python3 -I tools/centres/patch_osm.py derby.osm content/packs/derby-alvaston/osm-patches.json derby-p.osm
node tools/scenes/build_scene.mjs derby-alvaston-route-1 "Derby (Alvaston)" 52.895113 -1.429654 1000 derby-p.osm 52.902425,-1.430086 52.902658,-1.429446 609498722,609498725
```

The fix (`osm-patches.json`): Shardlow Road's last 15 m into Blue Peter Island, north-west bound (way 457945707), is
mapped with 4 lanes. Drawn 12 m wide about its centreline, its outer lanes lay on the central island between the two
carriageways, and the car's line into the roundabout ran over pavement for 15 m. Set to 2 lanes, as the stretch before
it.

## 4. Plan the line, probe it, script the road users

As Kettering: the car's way planned through points on the scene's roads (never a point on a roundabout's ring: one
there sent the first plan round the ring and up to the next roundabout), a probe listing stop lines, crossings,
roundabouts, give way ends and parked cars by metres along it, and each road user's path planned on the scene's roads.
The black car at the roundabout, the grey car on Shardlow Road, the blue car on Boulton Lane and the green car at the
mini-roundabout are planned on the roads; the orange car on Belmore Way goes past the way in and on up the dead end,
which the planner will not do, so it is the road's centreline offset into its left lane
(`tools/scenes/lane_path.py`). The cyclist on Holbrook Road is the road's centreline offset, eased out round the car at
the kerb so it passes 2.7 m from the car's middle; it is set going by the move-off, once the car is at the kerb, from
60 m behind. The car is shifted 0.7 m to the kerb for the pull-up.

Each give way stop is far enough back that the car it waits for passes at least 4 m from its nose: the green car at
the mini-roundabout first turned right into Boulton Lane, 2.7 m from the waiting car; it now goes ahead into Crayford
Road, the road the car turns into.

## 5. Drive it headless

`ROUTES=derby-alvaston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in `ROUTES.md`). Tuning,
from a first drive without traffic and one with (pattern 4) before the test runs, then from the test runs:

| Found | Fix |
|---|---|
| The grey car passed 2.39 m from the middle of the car waiting to turn right (the limit is 2.2 m) | The wait moved 3.7 m back along Shardlow Road, before the line starts to cut across: 2.64 m |
| Joining the Raynesway Park roundabout, the car's side came within 0.5 m of the chevron sign on the middle island | The line moved 0.4 m out (to the left) there (`shifts`): 0.85 m |
| Leaving that roundabout for Belmore Way on the way back, the car's side came within 0.6 m of the street name sign on the nose beside the narrow way out (0.35 m with a first shift, made to the wrong side) | The line moved 0.3 m to the left there: 0.75 m, with 2.5 m to the lamp on the other side |
| On Belmore Way's bend the car passed the last parked car 0.45 m from its side | The line moved 0.25 m out (to the right) there: 0.7 m |
| With traffic, a car going round Blue Peter Island was inside the crossing challenge's quiet area when the scene stopped | The quiet circle beyond the crossing shrunk to stop short of the roundabout |
| Pattern 14 (first test run: 5 of 6 passed): a background car came out of Oak Drive 60 m ahead of the car on Boulton Lane, led it into the mini-roundabout going round to Brackens Lane, and stood in the middle of it waiting for the green car, which was held 4 m short of its point waiting for the learner's car; the scene stopped with it there, and the two then touched | The ten side roads along Boulton Lane kept quiet from the emerge on to it until the mini-roundabout (a circle a little way into each, on a point of the road's own line so the road reads as closed; `quietUntil` on the emerge), so nothing pulls out just ahead of the car. Setting the green car going later was tried first and did not help: a road user on the move is seen 5 s ahead |
| Pattern 14: a car coming out of Holbrook Road passed 0.35 m from the car turning left into it (0.57 m in the first run, one standing at its give way line; the limit is 0.25 m) | The mouth of Holbrook Road kept quiet from the mini-roundabout until the car has turned in (`quietUntil` on the mini-roundabout) |

The crossing's stop came as estimated: the car stops for the red with its middle at (173.5, -22.3), 3.15 m before the
point where its line first comes within 2.5 m of the stop line's lane point.

After these, all 6 tests pass (11 minutes). One thing seen that is the engine's, not this route's: a background car
ahead of the learner's car that has to cross a scripted road user's path stops for it wherever it is, even in the
middle of a mini-roundabout, while that road user is itself held short of its point waiting for the learner's car. Here
it is avoided by keeping the side roads quiet, so nothing joins Boulton Lane just ahead of the car; a slow road user
already ahead on Boulton Lane (a bus at a stop) could still do it.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the centre's name in `src/decision/routeCentres.ts`,
the sources in `public/legal/credits.html`) are listed in the build report; every direction used already has a voice
clip on another route.

## Route 2 (8 December 2026)

When the owner gave every centre two routes, route 2 was built by `../ROUTE2_BUILD_BRIEF.md`, the same steps as above.

**Choose.** The way out is fixed (Belmore Way and the Raynesway Park roundabout), so route 2 differs from Raynesway
Island on: west by London Road, Brighton Road and Radford Street (the Bembridge Drive and Bracknell Drive estate,
named in route 1's notes as a second route's, lies south of route 1's loop and would have shared its roads), round by
the Radford Street mini-roundabout, Benson Street and Coleman Street to the Harvey Road / Coleman Street lights (the
known junction route 1 could not reach), and back east along Harvey Road. A first plan went west along Harvey Road and
right into Coleman Street: the map's one-way carriageways at the lights do not allow it, so the loop runs the other way.
Blue Peter Island from Harvey Road was tried as a roundabout challenge: the way to Shardlow Road is a slip road off the
ring, so the challenge there is the signal crossing on its Harvey Road arm.

**Scene.** The same download (the one map fix applied), built round the route:

```
node tools/scenes/build_scene.mjs derby-alvaston-route-2 "Derby (Alvaston)" 52.89711 -1.43530 850 derby-p.osm 52.902425,-1.430086 52.902658,-1.429446 609498722,609498725
```

**Line, probe, road users.** As route 1. The van on Belmore Way, the grey car on Radford Street and the blue car on
Benson Street are planned on the scene's roads; the van starts 20 m from the dead end (the planner finds no way from its
very end). The grey car, planned with the car pulled up as a parked car, still passed 2.3 m from its middle, so its path
is eased 1 m further out past the car (3.4 m). The pedestrians walk straight lines across the crossings.

**Drive.** Found with single drives (`decisionDrive.ts`'s `drive`):

| Found | Fix |
|---|---|
| At the Blue Peter Island crossing the car had all but stopped before the pedestrian reached their point (the "on the move" picture came at 1.3 m/s) | The pedestrian set going 50 m earlier, with the direction |
| With Skip ahead and traffic (first test run: 5 of 6 passed), a bus coming out of Bower Street met the car turning in from Brighton Road (0.2 m) | Bower Street kept quiet from Raynesway Island until the car is through it (`quietUntil`), its circles clear of Brighton Road itself: a first circle over Brighton Road's mouth held traffic there, and the car stood 69 s behind it |

## Routes 3 and 4 (11 December 2026)

The owner's decision: every centre gets two more routes, each a different drive from every route already there
(`../ROUTE34_BUILD_BRIEF.md`), to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`).

**Evidence.** routepov.com's centre page (15 recorded tests) and YouTube's search listing were read and added to the
evidence file (s4 to s8; `ROUTES.md` says what each shows). FSK Driving has no Derby page. Every YouTube video page
answered with the bot check, so only titles were recorded. With routepov.com, Raynesway, London Road, Shardlow Road,
Harvey Road and Osmaston Road became confirmed, and Belmore Way, Derby Road and Nottingham Road were added; MD Driving's
titles add the three Shardlow Road roundabouts (our reading) and confirm Blue Peter Island.

**One larger download** for both new routes, then the scene for each:

```
python3 -I tools/centres/fetch_osm.py derby-big.osm 52.902 -1.410 3200 8
python3 -I tools/centres/patch_osm.py derby-big.osm content/packs/derby-alvaston/osm-patches.json derby-p.osm
node tools/scenes/build_scene.mjs derby-alvaston-route-3 "Derby (Alvaston)" 52.8935 -1.4165 1150 derby-p.osm 52.902425,-1.430086 52.902658,-1.429446 609498722,609498725
```

### Route 3

**Choose.** Routes 1 and 2 go south and west from Raynesway Island; route 3 goes south-east along Shardlow Road past
Nunsfield Drive, the way s5's title goes ("Shardlow Rd Roundabouts X3, Towards Elvaston Castle"), and comes back up the
Alvaston Bypass, the A6, to the Raynesway Park roundabout: the only route here to enter it from the bypass, at its
lights. Elvaston Lane and Lindon Drive make the loop for the pull-up, the right turn and the emerging left.

What the map changed:

- **The bypass bows away from the houses beside it.** Points placed on a straight line between its ends fell on
  Woodchester Drive, 50 m off, and the planner went round the estate; the route's points on the bypass are now points of
  its own line.
- **The Keldholme Lane roundabout** is not read as a ring by the engine (its OpenStreetMap pieces make an irregular
  loop with flares), so it is driven through without a challenge.
- **Snelsmoor Island and Thulston Island are 230 m apart**: one challenge between them. Snelsmoor Island has it, with
  traffic from Snelsmoor Lane's way in, the only traffic that crosses the Shardlow Road entry.
- **Lindon Drive has cars parked along most of its left kerb**, and its two ends are 490 m apart: too little room for the
  right turn in, a pull-up and the emerging left out, 300 m apart. The pull-up moved to Elvaston Lane, which has no cars
  parked between Shardlow Road and Ellastone Gardens.

**Line, probe, road users.** As routes 1 and 2: the car's way planned through points on the scene's roads, a probe
listing stop lines, crossings, roundabouts and parked cars by metres along it, and each road user's path planned on the
scene's roads (the silver car on Elvaston Lane with the car pulled up as a parked car). The cyclist on Belmore Way is
route 1's orange car's path moved into this scene and eased 0.9 m nearer the kerb. The pedestrian walks a straight line
across the bypass's crossing. Each give way stop is far enough back that its road user passes at least 5.5 m from the
car's nose.

**Re-routed (12 December 2026)** to meet the evidence bar for new routes: Elvaston Lane and Lindon Drive (1.1 km) are in
no source, and the named roads round them are routes 1 and 2's. Same scene; the car now stays on Shardlow Road (through
points moved off Elvaston Lane, probed, then `check_route.mjs`: 92%, 5 of 8). New: the signal crossing on Shardlow Road
(its pedestrian a straight line across), the pull-up past Petersham Drive (the silver car planned with the car pulled up
as a parked car) and Thulston Island (the green car drawn on the ring's own centrelines from the B5010: the planner
takes no unnamed way). The Keldholme Lane roundabout was tried and left as a drive-through: the car's way round it is
the map's separate one-way pieces, not the small ring the engine finds there.

### Route 4

**Choose.** North, where no route went: routepov.com's counts (Derby Road 7 of 15, Nottingham Road 6 of 15) and the
only way there, Raynesway. Spondon's Willowcroft Road, Church Street and Chapel Street (one-way eastbound) make the loop.

```
node tools/scenes/build_scene.mjs derby-alvaston-route-4 "Derby (Alvaston)" 52.9112 -1.4165 1420 derby-p.osm 52.902425,-1.430086 52.902658,-1.429446 609498722,609498725
```

What the map changed:

- **Lodge Lane North is one-way northbound** where it meets the A52, so the loop cannot come back that way; it comes
  back by Willowcroft Road and Nottingham Road, and the route is 10.9 km.
- **Belmore Way joins the Raynesway Park roundabout just after the exit for Raynesway north**: Raynesway north is the
  third exit, all the way round.
- **Southbound Raynesway reaches the Raynesway Park roundabout only by the business park roundabout to its east**: the
  car goes round it on the way back (no challenge there).
- **Willowcroft Road bows east over the A52**: a route point placed between its ends was 35 m off it, and the planner
  gave up; the points are now on its own line.

**Road users.** As route 3. The green car on Belmore Way is route 2's van's path moved into this scene; the black car
at the Raynesway Park roundabout starts on the bypass's way in just past its stop line, so a red does not hold it, and
the car waits where route 1's does. The white car on Willowcroft Road is planned with the car pulled up as a parked car.

**Route 4 re-routed (12 December 2026)** for the evidence bar for new routes: Willowcroft Road, Sitwell Street, Church
Street and Chapel Street (2.3 km) are in no source. Same scene; the loop now turns round east of Spondon off Nottingham
Road (Cambridge Street to Silver Hill Road, the shortest way round that keeps off them), through points probed, then
`check_route.mjs`: 81%, 3 of 8 (below the bar's 4 by the owner's decision: no source names a junction north of the
Raynesway Park roundabout). New: the emerge from Silver Hill Road (the red car planned on the scene's roads), the
pull-up and move-off on Nottingham Road coming back (the white car planned with the car pulled up as a parked car), and
the lights and crossing at Raynesway's entry to the Raynesway Park roundabout (the pedestrian a straight line across).
The Chapel Street shift, the oncoming car and the mini-roundabout car went with the old loop.

