# How the Bredbury (Manchester) routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Chadderton
(`../chadderton/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to Lingard
Lane, Ashton Road and Stockport Road West, and to Brinnington; each route was chosen for what it teaches and for what the
engine can drive as depicted.

## 1. Find the centre as it is now: Lingard Lane

- gov.uk's Find a driving test centre (searched for SK6 2QT, 11 December 2026): Lingard Lane, Bredbury, Stockport, SK6
  2QT. Every other source agrees. Not moved.
- **Which site.** OpenStreetMap tags the centre (way 544317691) on Lingard Lane's north side by the M60, with its car
  park aisles and the service road (way 95706975) down to Lingard Lane, where gov.uk's pin is. Satellite imagery (viewed,
  not kept) matches. `osm-patches.json` names the service road, the short way up to the car park and the car park aisle
  "Driving Test Centre", and drops the aisle's private tag in our copy, so the car can start there.

## 2. Read the evidence, then choose

`content/sources/pass2/bredbury-manchester-evidence.json`: routepov.com's 15 recorded tests (Ashton Road and Lingard Lane
15 of 15, Stockport Road West 12, Bredbury Interchange 10), FSK Driving's practice route and intensivelessons.co.uk's three
lists. The YouTube videos could be listed by title only.

- **Route 1** (4.6 km, 71%): Lingard Lane, Ashton Road through the Bredbury Interchange's north roundabout, Stockport Road
  West and its lights, a loop by Lower Bents Lane and The Broadway, and back.
  Rebuilt on 12 December for the new evidence bar: the loop is now Stockport Road East, George Lane, Berrycroft Lane,
  Higher Bents Lane and Lower Bents Lane, with the pull-up on Stockport Road East (6.5 km, 82%, 4 of 8). Its scene was
  built again at 1300 m round the same point to take in George Lane.
- **Route 2** (2.2 km, 68%): west into Brinnington by the Essex Road mini-roundabout and Brinnington Road, as FSK and
  intensivelessons.co.uk come back.

**Rebuilt on 12 December for the evidence bar of the day** (at least 80% on confirmed or likely roads, 4 of 8 at known
junctions; the owner has since set it at 50% and 2 of 8, which both routes meet): route 2 now comes back the way FSK and intensivelessons.co.uk do, by Brindale Road and Essex Road (2.7 km, 90%,
3 of 8; the fourth is not to be had at 300 m spacing: see ROUTES.md). Essex Road northwards plans since the engine change
of 12 December that places route points in route order.

What the map changed:

- **The Broadway's mouth** at Stockport Road West is one-way out: route 1's loop goes right at Lower Bents Lane and comes
  back up The Broadway.
- **Essex Road northwards** would not plan in the scene (from Brindale Road to Lingard Lane, the way both sources come
  back; the map's tags are plain and the cause was not found: noted for the engine). Route 2 stays on Brinnington Road
  both ways instead, turning round by Truro Avenue, Exeter Road and Northumberland Road.
- **The roundabout at Middlesex Road and The Link** was just outside the first route 2 scene; that scene was rebuilt 110 m
  further north (the loop through it was later dropped for the overlap rule).

## 3. Build the scenes

One OpenStreetMap download round each scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py wide.osm 53.4250 -2.1190 1300 3 --patches content/packs/bredbury-manchester/osm-patches.json
node tools/scenes/build_scene.mjs bredbury-manchester-route-1 "Bredbury (Manchester)" 53.4250 -2.1190 1300 wide.osm 53.430380,-2.125110 53.430200,-2.125060 95706975,867756303,867756302
python3 -I tools/centres/fetch_osm.py r2.osm 53.4265 -2.1300 760 3 --patches content/packs/bredbury-manchester/osm-patches.json
node tools/scenes/build_scene.mjs bredbury-manchester-route-2 "Bredbury (Manchester)" 53.4265 -2.1300 760 r2.osm 53.430380,-2.125110 53.430200,-2.125060 95706975,867756303,867756302
```

Route 1's scene is 1.6 km square, route 2's 1.52 km square. The car starts on the car park aisle by the building, facing
the way out. Route maps: `content/sources/pass2/bredbury-manchester/`.

## 4. Plan the line, probe it, script the road users

As Chadderton: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and the roads by metres along it, and each road user's path laid along a road's centreline in its lane (the
ring car's planned on the scene's roads) and cut to length. The cyclists are the car's own line, eased out round the car
at the kerb.

## 5. Drive it headless

`CENTRE=bredbury-manchester ROUTES=bredbury-manchester-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=1800000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the planned line pulled in at The Broadway came within a car's width of two cars parked at the kerb just behind the pull-up | Pulled in 0.2 m instead of 0.5 m |
| Route 1: the grey car on Stockport Road East passed 1.9 m from the car waiting in the Lower Bents Lane junction to turn right | Its path 0.6 m further over in its lane through the junction |
| Routes 1 and 2: the right-answers drive never finished: at the Lingard Lane lights (route 1) and the Brinnington Road lights (route 2) the car stopped at the real stop line, 1.3 to 1.9 m short of where the pause was set, so the pause never came and the lights stayed red | The pause set where the car stops |
| Route 1: turning right from Stockport Road West into Ashton Road at the lights, the planned line rounds the corner across the tip of the central reservation between Ashton Road's two carriageways | The lane planner cut away both corners of the 9 m of road before the junction; fixed in the engine (a short road keeps its middle point), and the shifts are gone |
| Route 2: with traffic, a car leading the learner into the Essex Road mini-roundabout waits just inside it and the Essex Road car coming out grazed it | The Essex Road car's path 0.5 m further into its lane there |
| Route 2: with traffic, a bus waiting at the Essex Road mini-roundabout's give way line met the white car (Middlesex Road) coming through it | The white car starts just west of that mini-roundabout, 14 s after it is set going, so it arrives as before |
| Route 2 rebuilt: the cyclist passed the car at the kerb on Brindale Road 0.6 m off | The cyclist's line 1.9 m out past it, the move-off's pauses on its new line |
| Route 2 rebuilt, with traffic: a car coming down Essex Road met the car face to face (0.15 m); a car waiting to come out of Brindale Road stood 0.29 m from the car turning in | Both kept clear of traffic (Essex Road by the mini-roundabout's challenge, so Skip ahead is still offered on Brindale Road) |
| Route 2 rebuilt, with traffic: the white car going on west met a bus at the Brinnington Road mini-roundabout; a car leading the car up Essex Road was still on the Essex Road mini-roundabout at the pause | The white car ends before the Brinnington Road mini-roundabout, and is set going 8 s later |
| Route 1 rebuilt, with traffic: the car and cars coming south stood face to face where Ashton Road is one carriageway below the Interchange, until the drive ran out | That stretch kept clear on the way back, from the Ashton Road lights until the car is round the north roundabout |
| Route 1 rebuilt: the cyclist past the car at the kerb on Stockport Road East | Its line 1.9 m out past the car, the move-off's pauses on that line (2.29 m between their middles) |
| Route 1 rebuilt, with Skip ahead and in traffic: background cars met the red car where Stockport Road West's carriageways join, and where its path ended at the junction at the road's east end | Kept clear while it passes; its path ends 30 m short of that junction |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the start in the car park confirmed
on site, then staging and the owner's drive.
