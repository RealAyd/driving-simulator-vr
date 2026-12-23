# Birmingham (Shirley) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 40) from the Shirley test centre, 401
Stratford Road, Shirley, Solihull B90 4AA (gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/birmingham-shirley-evidence.json`, December 2026. A practice route, not a confirmed test route.
How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** Two sources. routepov.com's 10 recorded traces (Stratford Road 10, Union Road 9, Haslucks Green Road and
Robin Hood Island 5, Drawbridge Road, Highfield Road, Longmore Road and Peterbrook Road 4); drivingtesttips.biz's
turn-by-turn lists for routes 1 to 5, which name the centre's service road, the Stratford Road roundabout with Marshall
Lake Road, Marshall Lake Road, the Longmore Road turn and the Union Road roundabout. Stratford Road, Union Road and
Longmore Road are *confirmed*; Marshall Lake Road *likely*.

**Start and finish.** Out along the centre's service road (52.405030, -1.822677, facing south) and left on to the
Stratford Road, as route lists 2 and 5 start (the service road is one-way southbound on the map, so the lists' other way
out, on to Union Road, cannot be driven); back along Union Road to the centre's corner (52.405363, -1.822707), the lists'
way back ("Stratford Road, lights right, Union Road, DTC") taken from the other end. Map route line:
`content/sources/pass2/birmingham-shirley/birmingham-shirley-1.png`.

## Stratford Road and Marshall Lake Road (scene `birmingham-shirley-route-1`, 2.8 km)

South down the Stratford Road (the A34), first exit at the Stratford Road roundabout on to Marshall Lake Road, first
exit at the Foxcote Drive roundabout, left at the Longmore Road lights, first exit at the Union Road roundabout, and west
along Union Road.

| # | Challenge | Direction given at (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre, emerging left: service road on to the Stratford Road | 52.404379, -1.822271 | A red car coming south | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pedestrian crossing at the traffic lights: Stratford Road south of Shakespeare Drive | 52.401737, -1.821912 | A pedestrian on the crossing | Interior mirror, slow; wait at the line; look both ways, go on green |
| 3 | Roundabout, first exit: Stratford Road roundabout on to Marshall Lake Road | 52.397960, -1.819361 | A blue car round from the A34 south | Mirrors, signal left; look right, give way; look right, go |
| 4 | Roundabout, ahead: Foxcote Drive roundabout (not counted by number: Chalford Way, into Solihull Retail Park, which the scene leaves out, comes first) | 52.398986, -1.816403 | A white car round from Foxcote Drive | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Traffic lights, left turn: Marshall Lake Road on to Longmore Road | 52.402475, -1.811041 | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 6 | Roundabout, turn left: Union Road roundabout from Longmore Road (not counted by number: a pub's car park entrance, which the scene leaves out, comes first) | 52.404136, -1.812921 | A black car round from Longmore Road | Mirrors, signal left; look right, give way; look right, go |
| 7 | Pull up on Union Road | 52.404796, -1.817543 | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | 52.404895, -1.818185 | The cyclist coming past | Mirror and blind spot, wait; again, go |

New examiner sentences: none.

**The mix**: emerging left (1), a signal crossing (2), three roundabouts (3, 4, 6), lights (5), the pull-up and move-off
pair (7, 8). **Not here: a mini-roundabout, emerging right and a right turn**: the Stratford Road's right turns are
banned or one-way here (the dual carriageway), and the mini-roundabouts are off this loop; the west loop (School Road,
Bills Lane, Shakespeare Drive) is for route 2.

**Checked against the review findings.** The pull-up on Union Road is 66 m past Bardon Drive and 66 m short of Coombe
Road, no bus stop on that stretch, no zig-zags, no cars parked at the kerb in the scene. Each roundabout's exit is
counted on the map (the Stratford Road roundabout has four arms, Marshall Lake Road the first exit; Foxcote Drive's
three, Marshall Lake Road the first; Union Road's three, Union Road the first). The pedestrian at the signal crossing
crosses from the central reservation to the east footway and is on it when the lights turn green. No speed is stated.

**Known junctions** (4 of 8): the service road and the Stratford Road (1), the Stratford Road roundabout (3), the
Longmore Road lights (5) and the Union Road roundabout (6).

### Checker

`node tools/centres/check_route.mjs birmingham-shirley-1`: 2.8 km; **91%** on confirmed or likely roads (Marshall Lake
Road 845 m, Stratford Road 744 m, Union Road 613 m, Longmore Road 307 m); 4 of 8 at known junctions; spacing met
(closest 305 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=birmingham-shirley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6** (the two as-authored
checks). The right-answers, traffic and Skip ahead drives each fail on one thing only: **roundabout lane path**: the
car's planned way round the teardrop turning loop on Marshall Lake Road at Cranmore Road (52.400711, -1.814669), between
challenges 4 and 5, puts a wheel on its island (the engine fix for roundabout lane layout is in progress in another
session). Every pause, road user and answer is otherwise as depicted (right answers: a pass, no faults); in traffic pattern 4 the car was also held to a stop before the signal crossing's on-the-move decision (cars queuing at the red crossing), to keep clear once the island is fixed. **Not listed**
(no button in `sim/index.html`) until the drive passes.

Fixed on the way (in the route): the red car at the start waits closer in (the checker's 4 s rule); the start moved 20 m along the service road (the car sat on the footway); the white car
at Foxcote Drive now sets off past a car parked at the kerb there.
