# How the Huddersfield routes were built

Routes 1 and 2 (18 December 2026, a Premium request; route 2 added the same day, when the owner asked for both), by `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, on the model of Guildford route 1. Judgement first (`../EVIDENCE_PLAN.md` section 7): the
evidence pointed to roads and junctions; the route was chosen for what it teaches and for what the engine can drive as
depicted.

## 1. The site, and the evidence (pass 2)

Pass 1 noted pages giving Waverley House, Waverley Road (or Leeds Road). DVSA's bulletins show tests leaving Waverley
House for a temporary site at Cedar Court Hotel, Ainley Top, in April 2021 (still there in November 2022); current
listings and DVSA's postcode give the Chestnut Centre, 2A Chestnut Street, Sheepridge, HD2 1HJ, which OpenStreetMap
has (way 129722838) 100 m from the position we were given. The route is built from there.

`content/sources/pass2/huddersfield-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. The one usable source is
a fifteen-route list from the old town-centre site; a second site copies it road for road, so it counts once. Its
roads count only further out, never for leaving and returning. Its routes out to the north-east give the likely roads
and junctions near the current centre (Fartown Green Road and its lights on Bradford Road, the Alder Street
mini-roundabout, Woodhouse Hill, Sheepridge Road, Wiggan Lane, Bradley Boulevard, Long Hill Road, Deighton Road),
matched from the downloaded map. Nothing is confirmed.

## 2. Choose

A loop west of the centre on those roads, in an order and direction no listed route takes: out by Sheepridge Road and
Wiggan Lane to Bradley Boulevard (a straight, wide road for the pull-up), the Ashbrow Road mini-roundabout ahead (a
"go" decision), Ashbrow Road out on to the A641 (a one-way 40 mph carriageway: emerging left), the Fartown Green Road
lights (the crossing at the stop line), the Alder Street mini-roundabout (left, traffic from the right) and back by
Woodhouse Hill and Sheepridge Road. Long Hill Road, its mini-roundabouts and its end on Bradford Road (all likely) are
left for route 2, which can then leave in a different direction.

## 3. Map, scene

```
python3 -I tools/centres/fetch_osm.py hud.osm 53.6670 -1.7700 1500 4
python3 -I tools/centres/patch_osm.py hud.osm content/packs/huddersfield/osm-patches.json hudp.osm
node tools/scenes/build_scene.mjs huddersfield-route-1 "Huddersfield" 53.667372 -1.772883 620 hudp.osm 53.668414,-1.768182 53.668396,-1.76841
```

The scene is 1240 m square, centred 355 m west and 140 m south of the centre so the whole loop fits. It starts on
Chestnut Street outside the centre, facing Sheepridge Road.

**Map fixes** (`osm-patches.json`): the A641's southbound carriageway from Ashbrow Road to the Fartown Green Road
lights is six ways with a ref but no name (the northbound carriageway is named Bradford Road). One is 38 m long, and the
route planner takes no turn on to a short unnamed road, so no route could run south on it. The six are named Bradford
Road in our copy, as their northbound twin.

## 4. Plan the line, script the road users

The car's way planned through points on the scene's roads (3.5 km); stop lines, crossings, mini-roundabouts and parked
cars listed by metres along it; each road user's path planned on the scene's roads the same way. The white car leaving
and the black car coming home use the same way down Sheepridge Road (the black car's kept 0.6 m nearer its kerb past
the car waiting to turn right, and the car's own line 0.5 m left there: Sheepridge Road is 6 m wide). The cyclist's
path is the car's own lane on Bradley Boulevard, eased 2.1 m out round the car pulled up (pulled in 0.5 m), and back in
before the cars parked further on. The red car at the Ashbrow Road mini-roundabout waits at its line and goes once the
car is round; the pedestrian waits at the kerb of the A641 crossing.

## 5. Drive it headless

`ROUTES=huddersfield-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 pass, on the first run (219 s), with the
shifts and the black car's path set from the map beforehand (section 4); nothing needed tuning.

## Route 2

**Choose.** North, on the roads route 1 leaves alone: Wiggan Lane's corner (likely), Long Hill Road from Bradley
Boulevard (likely) and its mini-roundabouts, the end of Long Hill Road on to Bradford Road and the roundabout just south
of it (both likely), then back by Ashbrow Road and Sheepridge Road. The puffin crossing on Bradford Road and the end of
Long Hill Road are each too close to the roundabout for the spacing rule; the roundabout was kept, as route 1 has none.
The places shared with route 1 test something new (`ROUTES.md`).

**Scene.** `node tools/scenes/build_scene.mjs huddersfield-route-2 "Huddersfield" 53.67137 -1.772807 580 hudp.osm
53.668414,-1.768182 53.668396,-1.76841`: 1160 m square, centred 350 m west and 305 m north of the centre, from the same
patched map.

**Road users.** As route 1: paths planned on the scene's roads; the grey car on Bradley Boulevard kept 0.6 m nearer its
kerb past the car waiting to turn right (and the car 0.5 m left), the cyclist's path the car's lane eased round it at
the kerb; the two pedestrians cross the mouths of Wiggan Lane and Chestnut Street.

**Drive.** `ROUTES=huddersfield-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`:
**6 of 6 pass**, first time (293 s; the same six checks as route 1). No tuning needed.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. The test centre's car park and where tests start and finish within it. Voice clips for the directions not
recorded on another route.
