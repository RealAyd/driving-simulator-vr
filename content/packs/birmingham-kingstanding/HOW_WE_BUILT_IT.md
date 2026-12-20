# How the Birmingham (Kingstanding) route was built

A Premium request (16 December 2026), route 1 only, by `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, on the model of Bletchley route 1 (the same mix of challenges) and Pontefract route 2 (the
challenges where going is right). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads
and junctions; the route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Evidence (pass 2)

`content/sources/pass2/birmingham-kingstanding-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Pass 1 had
one route list. Two searches found a second, separate source: a site of recorded test traces that names the eight
roads used most. Road names were matched to OpenStreetMap from the downloaded map (and by Nominatim for those outside
it); 13 names were not found near the centre and are listed as unmatched. Junctions were recorded where the list's
directions name them (lights, roundabouts, a mini-roundabout, the way out).

## 2. Choose

The listed routes leave by Rodlington Avenue and Birdbrook Road, and most cross the Dyas Road and Kingstanding Road
lights, the one signal junction near the centre. East of it, Warren Farm Road (confirmed) leads to a mini-roundabout
the list names, and the estate beyond (Dulwich Road, Plumstead Road, Chingford Road) makes a loop back to the same
lights with a crossroads for the right turn across oncoming traffic and a straight for the pull-up. Back along Dyas
Road, the Birdbrook Road roundabout gives the third-exit right turn home. The Kingstanding Circle and Kings Road, the
other junctions the list names most, are 1 km north on dual carriageways: left for route 2.

## 3. Map, scene

```
python3 -I tools/centres/fetch_osm.py bk.osm 52.5442 -1.8905 1800 5
python3 -I tools/centres/patch_osm.py bk.osm content/packs/birmingham-kingstanding/osm-patches.json bkp.osm
node tools/scenes/build_scene.mjs birmingham-kingstanding-route-1 "Birmingham (Kingstanding)" 52.541465 -1.88379 600 bkp.osm 52.54416,-1.890333 52.54434,-1.890362 1349546738
```

The scene is 1.2 km square, centred 455 m east and 300 m south of the centre so the whole loop fits; the centre's way
out (way 1349546738) is added by its id. 125 roads, 2 mini-roundabouts, 10 signal crossings, 2 sets of lights.

**Map fix** (`osm-patches.json`): at the Kingstanding Road lights, the two short links across the dual carriageway's
halves (ways 8105754 and 8105755, 13 and 14 m) have no name, and the planner takes no turn on to a short unnamed road,
so going ahead between Dyas Road and Hawthorn Road could not be planned. Each is named as the road it carries traffic
into.

## 4. Plan the line, script the road users

The car's way planned through points on the scene's roads (2.9 km); a probe listing stop lines, crossings, rings and
side roads by metres along it; each road user's path planned on the scene's roads the same way, trimmed to where it
starts. The oncoming car on Dulwich Road needed a point beyond the next junction for the planner to keep it straight
on over the crossroads. The cyclist's path is the car's own lane on Chingford Road, eased 2.1 m out round the car
pulled up (pulled in 0.5 m: 2.6 m centre to centre). The cars waiting at the mini-roundabout and at the red light are
seen waiting while their challenge is in hand and set going once the car is past.

## 5. Drive it headless

`CENTRE=birmingham-kingstanding ROUTES=birmingham-kingstanding-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`.
Tuning from the first runs:

| Found | Fix |
|---|---|
| With traffic, a car turning from Warren Farm Road into its one-way half met the car at the corner where the car turns in from Hawthorn Road, each waiting for the other | That corner kept quiet with the Dyas Road lights challenge until the car is through it (`quietUntil`) |
| A car coming the other way met the car face to face on the bend from Plumstead Road into Chingford Road, narrow with cars parked | Plumstead Road and the bend kept quiet with the right turn until the car is round |
| The cyclist's way round the car pulled up ran into cars parked on the far kerb of Chingford Road | The pull-up moved 28 m on, to a stretch with no cars parked either side |
| The Dyas Road roundabout is small, with bollards on its splitters: on the way out the car's body crossed the pavement on the inside of the first exit, and on the way back it touched the bollard on the tip of Dyas Road's splitter | The car's line kept 0.45 m left between the entry's bollards and 1 m right on the way off; on the way back, 1.5 m left from the approach on to the ring (`shifts`) |
| The car's body crossed the pavement on the sharp right out of Warren Farm Road's one-lane half at the lights | Its line kept 0.6 m left round the turn |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Every examiner direction used already has a voice clip on another route.

## Route 2

Built on 18 December 2026, from the same evidence and map download, in its own scene centred 400 m west and 200 m
south of the centre:

```
node tools/scenes/build_scene.mjs birmingham-kingstanding-route-2 "Birmingham (Kingstanding)" 52.542363 -1.896417 650 bkp.osm 52.54416,-1.890333 52.54434,-1.890362 1349546738
```

The car starts where route 1's does (this scene's metres: route 1's plus 855 m east and 100 m north). Road users'
paths planned on the scene's roads as for route 1; the car passing the pull-up is the car's own lane eased 2.9 m out.

| What the drive showed | Change |
|---|---|
| The car's line on Old Oscott Lane, a narrow road into the Dyas Road roundabout, passed within 2 m of a car parked on the left; the entry's lane is 2.6 m between a splitter bollard and the kerb; the car's body crossed the pavement off the exit | `shifts`: 1.5 m right past the parked car, 0.8 m left between the bollard and the kerb, 0.4 m right off the exit |
| The way back through the Birdbrook Road roundabout from Dyas Road: the car touched a bollard and an island whichever way its line was moved (2.3 m between them) | The route comes back by the left at the Dyas Road roundabout and Old Oscott Lane, ending with the left turn into Rodlington Avenue |
| The roundabout ahead offered a left signal that no rule marked | A left signal on the approach is a serious fault there |

## Routes 3 and 4

Built 20 December 2026 by `../ROUTE34_BUILD_BRIEF.md`. The map download (half 1800 m, 5 x 5 tiles) patched with the
centre's map fixes, then a scene for each route:

```
python3 -I tools/centres/fetch_osm.py bk.osm 52.5442 -1.8905 1800 5
python3 -I tools/centres/patch_osm.py bk.osm content/packs/birmingham-kingstanding/osm-patches.json bkp.osm
node tools/scenes/build_scene.mjs birmingham-kingstanding-route-3 "Birmingham (Kingstanding)" 52.5442 -1.8860 1300 bkp.osm 52.54416,-1.890333 52.54434,-1.890362 1349546738
node tools/scenes/build_scene.mjs birmingham-kingstanding-route-4 "Birmingham (Kingstanding)" 52.5379 -1.8860 1300 bkp.osm 52.54416,-1.890333 52.54434,-1.890362 1349546738
```

(Without the fixes, the planner finds no way ahead from Dyas Road into Hawthorn Road at the Kingstanding Road lights.)
Route 3 goes north to the junctions the evidence names there (the crossroads, Kingstanding Circle, the Shady Lane
lights, the Oscott School Lane mini-roundabout); route 4 south-east by Warren Road and College Road. Each car's way is
planned on the scene's roads by the route planner, in its left lane; the leaving cars are routes 1 and 2's, moved to the
new scenes' origins. Route 4's grey car is planned along Hawthorn Road to Warren Road and then follows the car's own line
(the planner stopped its path at the junction's island). Red-light pauses are 5.4 m short of each stop line's lane point.

