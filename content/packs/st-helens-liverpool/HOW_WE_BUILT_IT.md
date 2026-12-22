# How the St Helens (Liverpool) routes were built

A requested centre (12 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, to
the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of Farnborough (`../farnborough/HOW_WE_BUILT_IT.md`).

## 1. Find the centre as it is now: Navigation Road

- **St Helens (Liverpool)**: 1 Navigation Road, off Pocket Nook Street, St Helens, Liverpool WA9 1NS: gov.uk's Find a
  driving test centre (searched for WA9 1NS, 12 December 2026), matched by routepov.com. The published lists and Ashley
  Neal's videos are from an older site north-west of the town centre.
- **Which car park**: OpenStreetMap tags the building "DVSA Driving Test Centre - St Helens" (way 31567570) on Navigation
  Road's west side. `osm-patches.json` names its car park aisle (way 1106462593) and way out (1106462592) "Driving Test
  Centre". To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/st-helens-liverpool-evidence.json`: routepov.com's ten recorded tests, Testroute's route videos,
Driving Routes UK's guide and other instructors' videos.

First, under the bar set that morning (80% of the length on confirmed or likely roads, 4 of 8 at known junctions), no
route was found: the best legal loop, out by Standish, Hall, Shaw and Corporation Streets to Linkway East and Cannington
and back by Parr Street, came to 77%, and the town-centre loop to 67%. Later that day the owner set the bar at 50% and 2 of
8 with a varied mix (point 7); both routes were then built.

- **Route 1** goes west into the town centre (Standish Street, College Street, The Landings) and back by Phoenix Brow,
  Peasley Cross and Parr Street (4.1 km, 55%, 4 of 8).
- **Route 2** goes south by Linkway East to Cannington and round by Milverny Way (3.9 km, 77%, 5 of 8).

What the map changed:

- **Pocket Nook Street joins Park Road only northbound**: both routes come back by Park Road and Pocket Nook Street.
- **College Street does not run straight on over the Garswood Street crossroads**, and **Central Street meets Garswood
  Street at a bend**, not a junction: neither is a challenge.
- **The Landings is a one-way gyratory**, with no traffic coming round past its way in: driven, not a challenge. The
  College Street mini-roundabout on the way back is the challenge instead.
- **Corporation Street from Phoenix Brow cannot turn left on to Parr Street**: route 1 turns at Peasley Cross roundabout.
- **The planner does not take a car on round Cannington roundabout** past the way in from Linkway East: route 2's red car
  there runs on a path laid along the ring's centre line, as Farnborough's Pinehurst car.
- **Milverny Way's way back is a single 3 m lane**: route 2's pull-up is on Hall Street instead.
- **Both routes share one scene**, as Brentwood's do: it covers the town centre, Peasley Cross and Cannington.

## 3. Build the scene

```
python3 -I tools/centres/fetch_osm.py routes.osm 53.452903 -2.729518 740 4 --patches content/packs/st-helens-liverpool/osm-patches.json
node tools/scenes/build_scene.mjs st-helens-liverpool-routes "St Helens (Liverpool)" 53.452903 -2.729518 740 routes.osm 53.456550,-2.724012 53.456487,-2.723786 1106462592,1106462593
```

The scene is 1.48 km square, centred south-west of the test centre. Route maps:
`content/sources/pass2/st-helens-liverpool/st-helens-liverpool-route-1.png` and `st-helens-liverpool-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Farnborough: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings,
roundabouts and parked cars by metres along it, each road user's path planned and cut to length, cyclists on the car's own
line eased out round it, pedestrians on straight lines across the crossings.

## 5. Drive it headless

`CENTRE=st-helens-liverpool ROUTES=st-helens-liverpool-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`
(results in `ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Both routes: every moment came at once as the drive began, the car still in the car park | The routes ended on the car park's aisle past the start, so the start lay nearer the end of the line than its beginning and the car was placed at the end: both now end 14 m short of the start |
| Both routes: at the pull-ups, the car had stopped before the moment on the approach | The approach moment 45 to 60 m before the kerb, the instruction before it |
| Route 1: the car touched the nose of King Street's island going round The Landings | The line moved 1 m away from it (`shifts`) |
| Route 1, traffic pattern 14: turning left into Central Street, the car passed 0.2 m from a car waiting to come out | The first challenge keeps the mouth of Central Street clear until the car is in it (`quietUntil`) |
| Route 1, traffic pattern 4: the car waiting at the end of Higher Parr Street and a cyclist coming into it from Park Road each waited for the other for good | The crossing challenge keeps the end of Higher Parr Street clear until the car is on Park Road (`quietUntil`) |
| Route 2: the car stopped 2.5 m short of the stop moment at the Phoenix Brow lights, and waited there for good | The stop moments at the lights moved back to where the car stops |
| Route 2: turning left out of Shaw Street on to Corporation Street, the line cut across the kerb's corner | The turn moved 2.6 m out (`shifts`) |
| Route 2: the cyclist passing the car at the kerb on Hall Street came within 2.15 m of a car parked opposite | The pull-up moved 15 m back, between the cars parked opposite, and the cyclist eases out over a shorter stretch |

## Route 3 (21 December 2026)

By `../ROUTE34_BUILD_BRIEF.md`: more routes, each different from every route at the centre.

- **Evidence first.** routepov.com's 10 recorded tests from this centre name Navigation Road, Parr Street, Linkway East,
  Atlas Street, College Street, Park Road, Peasley Cross and Pocket Nook Street most; fskdriving.co.uk has no page (404);
  YouTube's results could not be read from here. Routes 1 and 2 take the town centre and the south; route 3 takes Park
  Road north-east and the east of the town, back by Parr Street and Atlas Street.
- **Scene.** A fresh download (5 x 5 tiles, the centre's fixes applied, one more added: the unnamed end of Boardmans
  Lane, way 923158406, named so the planner can take it), the scene 1.52 km square centred on Park Road:

  ```
  python3 -I tools/centres/fetch_osm.py wide.osm 53.452903 -2.729518 1800 5 --patches content/packs/st-helens-liverpool/osm-patches.json
  node tools/scenes/build_scene.mjs st-helens-liverpool-route-3 "St Helens (Liverpool)" 53.45580 -2.71490 760 wide.osm 53.456550,-2.724012 53.456487,-2.723786 1106462592,1106462593
  ```

- **Line and road users** as routes 1 and 2: the way planned through points and probed; the white car on route 1's path
  along Pocket Nook Street; the cyclist on the car's own line eased 2 m out round it at the kerb; pedestrians on straight
  lines across the toucan crossing and the mouth of Navigation Road.
- **Tuning.** The first line, back by Park Road north and the Pocket Nook Street slip, had 49% of its length on the
  evidence's roads: the way back moved to Parr Street and Atlas Street (both on the evidence), 50%.

## Route 4 (21 December 2026)

As route 3, on the evidence's roads south and west of the centre: Atlas Street, Parr Street, Peasley Cross, Linkway East,
Cannington and Linkway West, back through the town centre.

- **Scene.** The same download, with one more fix (the unnamed link from Atlas Street to Parr Street's westbound
  carriageway, way 153587567, named so the planner can take it), the scene 1.52 km square centred on Chalon Way:

  ```
  node tools/scenes/build_scene.mjs st-helens-liverpool-route-4 "St Helens (Liverpool)" 53.45150 -2.73200 760 wide.osm 53.456550,-2.724012 53.456487,-2.723786 1106462592,1106462593
  ```

- **Line and road users** as route 3: the cars at the roundabouts on their lanes and round each ring on its own line; the
  cars at the two road ends on their lanes; the cyclist on the car's line eased 2 m out round it at the kerb.
- **Tuning.**

| Found | Fix |
|---|---|
| Without the link fix the planner could not turn right from Atlas Street on to Parr Street and looped east and back | The link named (above) |
| Turning right from Canal Street on to Chalon Way West the line clipped the traffic island on the inside of the turn | The way moved 1.0 m out through the turn |
| The pull-up first came on Chalon Way East's bend | Moved to the straight on Chalon Way West, the mini-roundabout's direction given with the turn before it |
| With traffic, pattern 4: traffic held short of the kept-clear circle behind the pull-up held the cyclist up, so it was not where the move-off moment shows it | That circle dropped (only the pull-up itself kept clear) |
| With traffic, pattern 14: the car and a car coming the other way held each other up turning at the Canal Street junction (50 s) | The junction kept clear from the mini-roundabout's direction on |
| With Skip ahead: traffic held short of Corporation Street's kept-clear circles waited for the car at the end of Shaw Street, and the car for it (77 s) | At both road ends, only the road behind the car kept clear |
| With Skip ahead: the cyclist reached the move-off moment early | It starts 90 m further back |


## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the centre's car park confirmed on
site, then staging and the owner's drive.
