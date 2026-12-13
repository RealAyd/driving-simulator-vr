# How the Bedford routes were built

A requested centre ("Manton Lane", 12 December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and
the steps in `tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), on the model of
Chadderton and Hull (`../hull/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence
pointed to Manton Lane both ways from the centre, Brickhill Drive to the north-east and Clapham Road to the south-west;
each route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now: Bedford Heights, Manton Lane

- **Bedford**: Bedford Heights, Manton Lane, Bedford MK41 7NY, for car, motorcycle and ADI tests: gov.uk's Find a
  driving test centre (searched for MK41 7NY, 11 December 2026), matched by routepov.com (October 2026) and Testroute
  (December 2026). Older sources give Bushmead Avenue (drivingtesttips.biz) and Ampthill Road (one page in pass 1).
- **Which car park**: gov.uk's pin falls on the marked car park south of Manton Lane's western arm (way 3122738), 100 m
  from the lights where the arm meets Manton Lane. OpenStreetMap does not tag the centre. `osm-patches.json` names the
  car park's one-way aisle (way 918700763) and the short way into it (231425105) "Driving Test Centre". To confirm on site.

## 2. Read the evidence, then choose

`content/sources/pass2/bedford-evidence.json`: routepov.com's fifteen recorded tests (Manton Lane 15 of 15, Clapham Road
11, Brickhill Drive 10), Testroute's chapter lines (Manton Lane, Brickhill Drive and its mini-roundabout, the right turn
at the lights, Clapham Road), Marcin Driving Skills' Manton Lane roundabouts, and drivingtesttips.biz's lists for the old
site (further-out roads only).

- **Route 1** goes north-east: right at the way-out lights, Brickhill Drive to the Kestrel Road mini-roundabout, round
  by Kestrel Road and Curlew Crescent, back down Brickhill Drive into the Gainsborough Rise estate and out by Turner Way to
  Manton Lane (3.4 km, 51% on the evidence's roads).
- **Route 2** (rebuilt on 12 December to the evidence bar, the owner's option (a)) goes south-west: right at the lights
  at the end of the western arm (Testroute's right turn at the lights, as route 1) and on through the Brickhill Drive
  lights, Manton Lane to its roundabout, the first exit on to Clapham Road, right into Linden Road, Warwick Avenue, right
  out on to Shakespeare Road and round the roundabout back to Manton Lane (2.3 km, 83%, 4 of 8 at known junctions). It
  was first built going the other way round a longer loop by Byron Crescent and Cowper Road (2.7 km, 67%, 3 of 8).

What the map changed:

- **Two sets of lights 45 m apart** (the bend where the western arm meets Manton Lane, and the Brickhill Drive junction,
  one set on the map, so a challenge holding one red holds both): a challenge can hold red only the first the car meets.
  Both routes have the bend going out; route 1 the Brickhill Drive junction coming back ahead, route 2 left.
- **Brickhill Drive's features are close together** (the Kestrel Road mini-roundabout, a signal crossing 20 m past it,
  the Linnet Way mini-roundabout 170 m on): route 1 takes the first only.
- **Curlew Crescent runs north of the first scene**: route 1's scene is centred north of the centre to take it in.
- **The planner does not take Manton Lane straight on past Turner Way, nor Cowper Road straight on past Byron Crescent**,
  and does not go all the way round the Clapham Bypass roundabout (no U-turns). Route 1 therefore comes back up Manton Lane
  from Turner Way, and route 2 turns round by the shortest link between Clapham Road and Shakespeare Road (Linden Road
  and Warwick Avenue). It takes no way straight down Shakespeare Road either: route 2's car there runs on the road's
  left lane, offset from its centre line.

## 3. Build the scenes

```
python3 -I tools/centres/fetch_osm.py r1.osm 52.152064 -0.471825 560 4 --patches content/packs/bedford/osm-patches.json
node tools/scenes/build_scene.mjs bedford-route-1 "Bedford" 52.152064 -0.471825 560 r1.osm 52.148950,-0.477600 52.148990,-0.477770 918700763,231425105
python3 -I tools/centres/fetch_osm.py r2.osm 52.147663 -0.481190 470 3 --patches content/packs/bedford/osm-patches.json
node tools/scenes/build_scene.mjs bedford-route-2 "Bedford" 52.147663 -0.481190 470 r2.osm 52.148950,-0.477600 52.148990,-0.477770 918700763,231425105
```

(Route 2's download was patched with `tools/centres/patch_osm.py` after `fetch_osm.py`; the result is the same.) Route
1's scene is 1.12 km square, north-east of the centre; route 2's 0.94 km square, south-west. Route maps:
`content/sources/pass2/bedford/bedford-route-1.png` and `bedford-route-2.png`.

## 4. Plan the line, probe it, script the road users

As Hull: the car's way planned through points on the scene's roads, a probe listing stop lines, crossings, roundabouts
and parked cars by metres along it, each road user's path planned and cut to length, cyclists on the car's own line eased
out round it, pedestrians on straight lines.

## 5. Drive it headless

`CENTRE=bedford ROUTES=bedford-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (results in
`ROUTES.md`). Tuning from the runs:

| Found | Fix |
|---|---|
| Route 1: the car stopped at the way-out lights 3 m short of the stop pause, and waited there for good | The stop pause moved back to where the car stops |
| Route 1: the car started facing across the one-way aisle and ran on to its edge | The start turned to the aisle's own direction |
| Route 1: moving off from the kerb on Brickhill Drive north-east of Gainsborough Rise, the car followed the way back down the other side of the road (the runner finds the car's place on the whole route), turned round and passed the next two challenges where it stood | The pull-up moved to the stretch before Gainsborough Rise, driven only once |
| Route 1: the drive ended 12 m short of the route's last point, on the footway at the car park's way in | The route runs on along the aisle |
| Route 1: running on along the aisle left exactly half the route on named roads (the checker's rule is more than half) | The start moved 15 m along the aisle, towards the way out |
| Route 1, traffic pattern 14 after that: a car coming down Kestrel Road met the yellow car at the mini-roundabout | The mini-roundabout's instruction comes 80 m earlier (170 m out), so Kestrel Road is kept clear in good time |
| Route 1, traffic pattern 4: a car waiting in the middle of the Curlew Crescent junction to turn in, for the blue car, was inside the junction's circle | The circle kept to the mouth of Curlew Crescent, where the car waits |
| Route 1, traffic patterns 4 and 14: traffic meeting the car face to face on Kestrel Road, Curlew Crescent and Turner Way (narrow, cars parked along them) locked, the car standing for 76 s to 20 minutes | The mini-roundabout's challenge keeps Kestrel Road and Curlew Crescent clear until the next takes over, and the Turner Way emerge keeps Turner Way clear to Manton Lane (`quietUntil`, as at Bletchley) |
| Route 1: the car-park lap left 49% of the route on named roads | The start moved along the aisle, shortening the lap: 51% |
| Route 2: 280 m between moving off and the roundabout's instruction | The pull-up moved 80 m back along Manton Lane |
| Route 2: leaving the test centre at the Brickhill Drive lights, the car stood for good at the first stop line, at the bend where the western arm meets Manton Lane: OpenStreetMap gives both junctions one set of signals, so holding the far lights red held the near ones red too | The first challenge became the way out on to Manton Lane (emerging right, a car from the right); the last moved to the Brickhill Drive stop line, the first of the set the car meets coming back, held green for the whole set once done (`lightsAll`) |
| Route 2: round the Manton Lane roundabout coming back from Clapham Road, the car touched the chevron boards the scene stands on the island's edge facing Clapham Road and Shakespeare Road | The line moved 2 m out there (`shifts`), as at Derby's Raynesway Park roundabout |
| Route 2, traffic pattern 14: a car waiting at the red beside the car, in the right-hand lane of the roundabout's entry, was inside the entry's quiet circle | The circle moved past the stop line, into the junction |
| Route 2 rebuilt: the car stood for good at the Brickhill Drive lights after the first challenge, held green only for the western arm's approach until the challenge's end, just past them; then, with the whole set held green, traffic crossing the junction met the car in it | The first challenge ends before the Brickhill Drive lights, as on route 1: from there they work as lights do and change for the car after a short wait |
| Route 2 rebuilt, traffic pattern 4: the car touched the chevron board the scene stands on the island's edge facing Shakespeare Road's way into the roundabout | The line moved 2 m out there (`shifts`) |
| Route 2 rebuilt: 262 m between moving off and the roundabout's instruction; the pull-up's instruction then counted at the Brickhill Drive lights (within 60 m) | The pull-up moved 40 m back towards the centre, its instruction 20 m on, clear of the lights |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the centre's car park confirmed on
site, then staging and the owner's drive.
