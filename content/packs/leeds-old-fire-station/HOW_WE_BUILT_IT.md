# How the Leeds (The Old Fire Station) routes were built

Batch 7, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of the Sidcup, Herne Bay
and Durham routes (`../sidcup-london/HOW_WE_BUILT_IT.md`, `../herne-bay/HOW_WE_BUILT_IT.md`). Judgement first
(`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads and junctions; the route was chosen for what it teaches
and for what the engine can drive as depicted. One route per centre, carrying the whole mix.

## 1. Find the centre as it is now

gov.uk's centre finder (postcode search LS9 6NL, 5 December 2026) lists "Leeds (The Old Fire Station)", The Old Fire
station, Gipton Approach, Leeds LS9 6NL, for car, ADI part 2 and ADI part 3 tests; neither the Harehills nor the
Fearnville site is listed any more. A DVSA notice passed on by the Motor Schools Association (29 May 2026) moved every
test booked at Leeds Fearnville (Fearnville Leisure Centre, Oakwood Lane, LS8 3LF, 1.4 km north) here from 1 June
2026, until further notice. So the centre is open, on a temporary site. OpenStreetMap has the building ("The Old Fire
Station", way 452496077, a community centre) 4 m from the position we were given, with the address on node
7485465631. Its car park is a one-way aisle (way 626437188, "Fire Station Houses"), and two short ways cross the
central reservation of Gipton Approach beside it (626437190 out, 736495199 in): all three were added to the scene by
their ids. The route starts in the aisle, facing the way out.

## 2. Read the evidence, then choose

`content/sources/pass2/leeds-old-fire-station-evidence.json`: 0 confirmed and 68 likely roads plus 12 likely junctions,
all from one route-list publisher (drivingtesttips.biz: routes 1 to 13, extended routes and ADI routes, counted once),
whose lists all start and end at the older Harehills centre, Hillcrest House on Harehills Lane, 0.9 km west-north-west.
So they were not used for how the route leaves and returns. Near the current site they name York Road and its lights at
Gipton Approach and Selby Road, Gipton Approach to its end, Wykebeck Valley Road and its two mini-roundabouts, Oakwood
Lane, Coldcotes Drive and Coldcotes Circus, Beech Lane, Foundry Approach and its roundabout, Oak Tree Drive, Amberton
Road and its roundabout, Foundry Lane and South Parkway Approach. Names were matched on the same OpenStreetMap download
the scene is built from (2 km round the centre). No source for the Fearnville site was free; a paid pack was not used.

The choice: a loop north, out by Gipton Approach and Wykebeck Valley Road, up Oakwood Lane to its roundabout, west by
Amberton Road and Oak Tree Drive, east by Foundry Approach and Coldcotes Drive, and back down Wykebeck Valley Road and
Gipton Approach (95% of the length on the evidence's roads).

What the map changed:

- **The way out can only turn left**, on to the north-east-bound carriageway of Gipton Approach.
- **No junction lights off York Road**: the one signal crossing in reach of the loop, on Oak Tree Drive by North Farm
  Road, is the lights challenge (a pedestrian crossing at the traffic lights).
- **The Oakwood Lane roundabout's second exit** (Amberton Road) leaves to the west, with Beech Lane before it: the
  roundabout challenge teaches the intermediate exit (no signal on the approach, left once past Beech Lane).
- **The way back ends in the car park**: the planner runs a route on 80 m past its last junction, here the gap across
  Gipton Approach.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2000 m, 6 x 6 tiles), no map fixes, then the scene
from it, 1.5 km square, centred 620 m north of the centre so the loop is inside it:

```
python3 -I tools/centres/fetch_osm.py leeds.osm 53.80273 -1.49416 2000 6
node tools/scenes/build_scene.mjs leeds-old-fire-station-route-1 "Leeds (The Old Fire Station)" 53.80830 -1.49439 760 leeds.osm 53.80273,-1.49384 53.80260,-1.49370 626437188,626437190,736495199
```

319 roads, 3 mini-roundabouts, 9 sets of traffic lights and 22 signal crossings; the start on the car park aisle.

## 4. Plan the line, probe it, script the road users

As Sidcup: the car's way planned through points on the scene's roads, a probe listing roads, roundabouts, crossings,
kerbs and street furniture by metres along it, a check of the car's box corners on the carriageway, and each road
user's path planned on the scene's roads. Two differ:

- **The grey car on Wykebeck Valley Road** follows a lane path 2.2 m left of the middle of the road (the planner's lane
  ran into the bend 1.6 m from the car waiting to turn). The car waits 10 m short of the turn, 3 m from that lane.
- **The cyclist** is on the car's own road, 2.2 m left of its middle, eased out to 2.9 m right of the car pulled up.

The middle of each waited-for road user's path is at least 2.7 m from the car where it waits (3.1 m at the
mini-roundabout, where the green car goes on down the other lane; 7 m or more at the way out, the roundabout and
Coldcotes Drive). Each is set going from close in, as the car comes to its stop.

Shifts (`shifts` in the route file):

- **The car park's way out**: 1.5 m left over 5 m, clear of the small kerbed island between the way out and the gap
  across to the other carriageway.
- **The end of Gipton Approach**: 0.9 m left over 6 m as the car turns left on to Wykebeck Valley Road, clear of the
  tip of the kerbed island between the two arms.
- **The Foundry Approach roundabout's entry from Oak Tree Drive**: 0.9 m right, clear of the kerb (and a post) on the
  left as the car turns on to the ring.
- **The pull-up**: 0.4 m left, so the car's middle is 2.0 m from the middle of Foundry Approach and every street light
  on the kerb 0.6 m or more from its box.

## 5. Drive it headless

`ROUTES=leeds-old-fire-station-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (results
in `ROUTES.md`). Tuning from the first runs, each on a single drive without traffic first:

| Found | Fix |
|---|---|
| The red light at the crossing on Oak Tree Drive stopped the car 2 m short of the pause, so the drive waited for good | The pause moved to where the car stops for the red |
| The car's middle was over the kerbed island at the car park's way out, cutting the corner on to Gipton Approach | The line moved left there (0.8 m was not enough; 1.5 m) |
| The car's middle was over the kerb on the left as it turned on to the Foundry Approach roundabout from Oak Tree Drive | The line moved 0.9 m right there |
| Patterns 4 and 14: the car's middle was over the tip of the island at the end of Gipton Approach (10 and 16 steps), its line 1 m from the tip, turning left on to Wykebeck Valley Road behind traffic | The line moved 0.9 m left there |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Shared changes for the app (a button in `sim/index.html`, the sources in `public/legal/credits.html`) are listed
in the build report; every direction used already has a voice clip on another route.

## Route 2 (December 2026)

By `../ROUTE2_BUILD_BRIEF.md`, south and east by York Road, as route 1's notes suggested. The same download, a second
scene centred 600 m east of the centre:

```
python3 -I tools/centres/fetch_osm.py leeds.osm 53.80273 -1.49416 2000 6
node tools/scenes/build_scene.mjs leeds-old-fire-station-route-2 "Leeds (The Old Fire Station)" 53.8060 -1.4860 950 leeds.osm 53.80273,-1.49384 53.80260,-1.49370 626437188,626437190,736495199
```

Tried and dropped: a loop by the Foundry Lane mini-roundabout and the South Parkway roundabout (no way back south from
Foundry Lane but the way it came, and no U-turn round the roundabout for the planner), Oak Tree Lane (no left turn into
it from York Road) and Harrison Crescent (reached only from York Road eastbound). Planned, probed and driven as route
1; the fixes are in `ROUTES.md`.

## Routes 3 and 4 (21 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`: two more routes, each different from every route at the centre.

- **Evidence first.** routepov.com's page for the centre (15 traces of real tests from the Old Fire Station) names
  Harehills Lane (10 of 15) and Halton Moor Road (7) after Gipton Approach and York Road: route 3 takes Harehills Lane,
  route 4 the Halton Moor roads. fskdriving.co.uk has no page (404); YouTube's results could not be read from here.
- **A fresh download** (6 x 6 tiles, as before). The car park was remapped since routes 1 and 2: four new ways carry
  the aisle out to Gipton Approach and in from the gap, and both scenes add them by id. A first route 3 scene, 1.44 km
  square, stopped short of the end of Gipton Approach (the planner found no way): widened.

  ```
  python3 -I tools/centres/fetch_osm.py leeds.osm 53.80273 -1.49416 2000 6
  node tools/scenes/build_scene.mjs leeds-old-fire-station-route-3 "Leeds (The Old Fire Station)" 53.80580 -1.49700 830 leeds.osm 53.80273,-1.49384 53.80260,-1.49370 626437188,626437190,736495199,1594605940,1594605936,1594605937,1594605939
  node tools/scenes/build_scene.mjs leeds-old-fire-station-route-4 "Leeds (The Old Fire Station)" 53.79820 -1.49200 1050 leeds.osm 53.80273,-1.49384 53.80260,-1.49370 626437188,626437190,736495199,1594605940,1594605936,1594605937,1594605939
  ```

- **Line and road users** as routes 1 and 2: the way planned through points and probed; the road users' paths planned on
  the scene's roads, or a road's centreline moved into its lane (Wykebeck Valley Road, Selby Road's near carriageway); the
  cyclists' eased 2.1 m out round the car at the kerb; the pedestrians walked along the footway across a side road's
  mouth, or over a signal crossing from the far kerb.
- **Tuning from the drives.**

| Found | Fix |
|---|---|
| Route 3: out of the car park on to Gipton Approach (the new aisle) the car cut the corner on to the footway and touched a lamp post | The way moved 1.2 m right through the corner (route 1's move, 1.5 m left, was for the old aisle) |
| Route 3: into the car park off Gipton Approach's north-east carriageway, the car cut the kerb on the corner | The way moved 1 m right through the turn |
