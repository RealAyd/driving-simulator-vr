# Burton on Trent decision routes

Three "Decisions only" practice routes from the Burton on Trent test centre, Wellington Park, Burton on Trent
DE14 2TG (gov.uk's Find a driving test centre, searched for DE14 2TG on 14 December 2026: car, motorcycle module 1
and 2, ADI part 2 and 3 tests). A requested centre (Premium), built on 14 December 2026 to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published evidence in
`content/sources/pass2/burton-on-trent-evidence.json`. A practice route, not a confirmed test route. How they were chosen
and built: `HOW_WE_BUILT_IT.md`. Route map: `content/sources/pass2/burton-on-trent/burton-on-trent-route-1.png`.

**The address.** gov.uk and the recorded traces (routepov.com) give Wellington Park. The old published lists start at
"DTC Victoria Crescent" and one aggregator still lists Derby Road DE14 3JG: the centre moved at some time, so the old
lists count only for roads further out, never for how the route leaves and returns.

**Start and finish.** OpenStreetMap does not tag the centre. gov.uk's map pin (52.795825, -1.656997) falls on a large
unit; beside it, satellite imagery (Esri World Imagery, viewed, not kept) shows a motorcycle manoeuvring pad along a
service road (way 922005199, 160 m) that climbs from the north-east arm of the small roundabout at the end of
Wellington Park (node 266230012, 52.794205, -1.658410) to a yard with a small building and car park (building way
718780778). That yard is taken as the centre.

- **Departure**: the car starts at the top of the service road, just below the yard (52.795306, -1.657101), and drives
  down it to the Wellington Park roundabout, 150 m.
- **Return**: by the same roundabout arm, finishing on the service road at 52.794808, -1.657777, part way up to the
  yard.

`osm-patches.json` names the service road and the yard road "Driving Test Centre" so the planner can use them. No
street imagery or instructor footage could be viewed here: *which building is the centre's, and where the cars wait to
leave, are to confirm on site.*

## Evidence (the owner's standard, point 1)

- **routepov.com/centres/burton-on-trent**: 6 GPS traces recorded on real tests from the centre (7.0 to 10 miles, 17 to
  25 minutes; routes last updated 3 November 2026). The roads they use most: Wellington Park 6 of 6, Wellington Road 6,
  Branston Road 5, Main Street 5, Shobnall Road 4, Wellington Street 4, Bridge Street 3, Caxton Court 3. The single
  trace pages were not read.
- **fskdriving.co.uk/test-routes**: no page for this centre (404).
- **YouTube** (titles and descriptions only; no footage could be viewed): a local instructor's clips, "Test centre
  crossroads, turning right off Wellington road" towards the test centre ("the last junction you will do") and the
  Shobnall roundabout; a "three toughest roundabouts" video naming the A5121 and Wellington Road roundabout; a route
  video that turns right out of the centre.
- **Old published lists** (from the older site): Wellington Road, Parkway and its roundabouts, Shobnall Road.

No published route is copied: the sources say which roads and junctions tests use, and the route is our own choice
among them.

## Route 1: Wellington Road and Parkway (`burton-on-trent-1`, 4.3 km)

Down the centre's way to the Wellington Park roundabout, third exit along Wellington Park to the lights, right on to
Wellington Road (A5121) north-east for 1.1 km, through its lights and left at the roundabout on to Shobnall Road, ahead
at the Parkway roundabout, Parkway south-west through the Callister Way, Fourth Avenue and Third Avenue roundabouts,
left at the Wellington Road roundabout, Wellington Road east to the test centre crossroads, right into Wellington Park,
and left at the roundabout back up to the centre.

| # | Challenge | Where | Hazard | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre, roundabout (third exit) | The centre's way at the Wellington Park roundabout | A white car coming round from Wellington Park to the garden centre | The centre's own roundabout (likely: on the only way out) |
| 2 | Pedestrian crossing at the lights, right turn | Wellington Park at the Wellington Road lights | The lights at red, someone crossing Wellington Park | Test centre crossroads (confirmed) |
| 3 | Roundabout, ahead (second exit) | Shobnall Road at the Parkway roundabout | A blue car coming round from Shobnall Road to Bass Cottages | Shobnall Road and Parkway roundabout (likely) |
| 4 | Pulling up on the left | Parkway, between the Shobnall Road and Callister Way roundabouts | Choosing the place | Parkway (likely) |
| 5 | Moving off | Parkway | A cyclist coming past | Parkway (likely) |
| 6 | Roundabout, ahead (second exit) | Parkway at the Fourth Avenue roundabout | A red car coming round from Fourth Avenue to Sixth Avenue | Parkway's roundabouts (likely) |
| 7 | Roundabout, left turn (first exit) | Parkway at the Wellington Road roundabout | A silver car coming round from Wellington Road | A5121 roundabout (confirmed) |
| 8 | Traffic lights, right turn | Wellington Road at the test centre crossroads | An oncoming black car going ahead on green | Test centre crossroads (confirmed): "the last junction you will do" |

**Roundabouts, the owner's rules.** Challenge 1 is a third exit: right signal on the way in, kept on until past Maple
Way, the exit before, then left. The roundabout is small (about 61 m round), so the car keeps the left on the way in.
Challenges 3 and 6 are second exits ahead (no signal in, left once past the exit before); 7 is a first exit (left
signal in). Exit counts are the real ones: the garden centre's customer way in is in the scene as the first exit of the
Wellington Park roundabout.

### The checker (`node tools/centres/check_route.mjs burton-on-trent-1`)

```
burton-on-trent-1 (Burton on Trent: Wellington Road and Parkway): 4.3 km
  On confirmed or likely roads: 95%
  Roads: Wellington Road 1669 m, Parkway 1601 m, Wellington Park 390 m, Driving Test Centre 232 m, Shobnall Road 143 m, a5121-4796225 50 m, unclassified-24486809 48 m, tertiary-4796205 47 m
  1. leave-test-centre            roundabout                 0 m  at Wellington Park roundabout
  2. park-lights                  lights+right-turn+crossing   305 m (+305)  at Test centre crossroads (Wellington Road and Wellington Park lights)
  3. shobnall-roundabout          roundabout              1703 m (+1398)  at Shobnall Road and Parkway roundabout
  4. parkway-pull-up              pull-up                 2013 m (+310)
  5. parkway-move-off             move-off                2153 m (+140)
  6. fourth-avenue-roundabout     roundabout              2593 m (+440)  at Parkway and Fourth Avenue roundabout
  7. wellington-roundabout        roundabout              3391 m (+798)  at Wellington Road and Parkway roundabout (A5121)
  8. park-right                   lights+right-turn       3731 m (+340)  at Test centre crossroads (Wellington Road and Wellington Park lights)
  At known junctions: 6 of 8
  Mix: not on this route: mini-roundabout, emerging-left, emerging-right (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)
Known junctions used: Wellington Park roundabout (burton-on-trent-1); Test centre crossroads (Wellington Road and Wellington Park lights) (burton-on-trent-1); Shobnall Road and Parkway roundabout (burton-on-trent-1); Parkway and Fourth Avenue roundabout (burton-on-trent-1); Wellington Road and Parkway roundabout (A5121) (burton-on-trent-1)
```

No rule unmet: 95% of the length on confirmed or likely roads (the bar is 50%), 6 of 8 challenges at known junctions
(the bar is 2).

- **Mix, not on this route**: a mini-roundabout (there is none in the area: the Parkway roundabouts take its place),
  and emerging left and right at a give way line (the centre leaves by a roundabout and signalled crossroads; the
  emerging turn is kept for route 2, at the end of Clays Lane).

### Drive tests

`ROUTES=burton-on-trent-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` (14 December 2026):
6 of 6 passed: the authoring rules; the planned way clear of parked cars; driven with the right answers to a pass,
each pause as depicted, nothing hit, never off the road; with background traffic, patterns 4 and 14; and with Skip
ahead. `npx vitest run tests/unit/decision.test.ts` and `npx tsc --noEmit -p .` pass.

## Route 2: Clays Lane and Branston (`burton-on-trent-2`, 3.8 km)

Built on 16 December 2026 to the owner's brief for route 2s: variety beside route 1, fewer shared places, and a new
situation wherever a place is shared. Every route has to leave and come back by Wellington Park and the test centre
crossroads (the centre's only way out), so route 2 turns left there instead of right and loops south: Wellington Road
south-west, the way down from its roundabout to the Eighth Avenue mini-roundabout, Eighth Avenue, Clays Lane south to
Main Street in Branston (s1's Main Street, 5 of 6 recorded tests), Main Street to the A5121, Wellington Road north through
the First Avenue lights and the roundabout, and back east to the crossroads, right into Wellington Park and left at the
roundabout up to the centre.

**What route 1 does.** Roads: the centre's way, Wellington Park, Wellington Road (north-east to Shobnall Road, and back
from the Parkway roundabout), Shobnall Road, Parkway. Junctions: the Wellington Park roundabout, the test centre
crossroads (out and back), the Shobnall Road and Parkway roundabout, the Fourth Avenue roundabout, the Wellington Road
and Parkway roundabout. Challenge types: roundabouts (four), lights with a red light and someone crossing, a right turn
across an oncoming car, pulling up and moving off with a cyclist.

| # | Challenge | Where | What it tests | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre, roundabout (third exit) | The centre's way at the Wellington Park roundabout | Giving way to a cyclist coming round from Wellington Park, then going once they are off into the garden centre | Wellington Park roundabout (likely) |
| 2 | Traffic lights, left turn | Wellington Park at the Wellington Road lights, left | Green, a grey car coming straight across from the yard opposite into Wellington Park: not turning across you, so go (waiting is the fault) | Test centre crossroads (confirmed) |
| 3 | Mini-roundabout, left turn | The way down from the Wellington Road roundabout at the Eighth Avenue mini-roundabout | A cyclist ahead on the mini-roundabout, turning the same way: hold back at the line, then go | Next to the Wellington Road and Parkway roundabout (confirmed) |
| 4 | Pulling up on the left | Clays Lane, past Cotswold Road | Choosing the place, clear of the junction | Map only |
| 5 | Moving off | Clays Lane | A blue car pulling out to come past from behind | Map only |
| 6 | Emerging right | The end of Clays Lane on to Main Street, Branston | Looking both ways; a red car coming from the left in the lane being joined: give way, then go | Main Street (likely) |
| 7 | Pedestrian crossing at the lights, ahead | Wellington Road (A5121) at the First Avenue lights | Red, someone crossing the northbound carriageway: stop; green and clear: go, no signal | Wellington Road (confirmed) |
| 8 | Pedestrian crossing at the lights, right turn | Wellington Road at the test centre crossroads, right into Wellington Park | Green, someone still on the crossing over Wellington Park: give way to people crossing the road you turn into | Test centre crossroads (confirmed) |

**Places shared with route 1, and what changes there.**

- The centre's way and the Wellington Park roundabout, third exit (both routes' challenge 1, the only way out): route 1
  gives way to a white car; route 2 to a cyclist.
- The test centre crossroads, going out: route 1 turns right on a red light with someone crossing Wellington Park;
  route 2 turns left on green, with a car coming straight across from the opposite arm that it does not wait for.
- The test centre crossroads, coming back (both routes' last challenge, the only way back): route 1 waits in the
  junction for an oncoming car; route 2 has no oncoming car and gives way to someone still crossing Wellington Park.
- Wellington Road between the crossroads and the Parkway roundabout, and the roundabout itself: driven by both. Route 1
  tests the roundabout (from Parkway, first exit); route 2 drives through it twice (first exit down to Eighth Avenue,
  then ahead from the A5121) with no challenge.

Everything else is new to route 2: the Eighth Avenue mini-roundabout (route 1 has none), Clays Lane, Main Street, the A5121 south of the roundabout and the First Avenue lights.

**Roundabouts, the owner's rules.** Challenge 1 as route 1 (right signal on the way in, left once past Maple Way).
Challenge 3 is a first exit at a mini-roundabout: left signal on the way in.

### The checker (`node tools/centres/check_route.mjs burton-on-trent-2`)

```
burton-on-trent-2 (Burton on Trent: Clays Lane and Branston): 3.8 km
  On confirmed or likely roads: 66%
  Roads: Wellington Road 1507 m, Clays Lane 923 m, Wellington Park 387 m, Main Street 380 m, Driving Test Centre 232 m, Eighth Avenue 68 m, trunk-4796220 65 m, a5121-4796225 48 m
  1. leave-test-centre            roundabout                 0 m  at Wellington Park roundabout
  2. park-left                    lights                   310 m (+310)  at Test centre crossroads (Wellington Road and Wellington Park lights)
  3. eighth-mini                  mini-roundabout          806 m (+496)  at Wellington Road and Parkway roundabout (A5121)
  4. clays-pull-up                pull-up                 1339 m (+534)
  5. clays-move-off               move-off                1427 m (+87)
  6. main-street-right            emerging-right          1794 m (+368)
  7. first-avenue-lights          lights+crossing         2440 m (+646)
  8. park-right                   lights+right-turn+crossing  3258 m (+818)  at Test centre crossroads (Wellington Road and Wellington Park lights)
  At known junctions: 4 of 8
  Mix: not on this route: emerging-left (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)

Known junctions used: Wellington Park roundabout (burton-on-trent-2); Test centre crossroads (Wellington Road and Wellington Park lights) (burton-on-trent-2); Wellington Road and Parkway roundabout (A5121) (burton-on-trent-2)
```

No rule unmet: 66% of the length on confirmed or likely roads (the bar is 50%), 4 of 8 challenges at known
junctions (the bar is 2; challenge 3 counts by its instruction, given leaving the Wellington Road roundabout).

- **Mix, not on this route**: emerging left (route 1 has none either: both leave by a roundabout and signalled
  crossroads, and route 2's give way lines are a left at a mini-roundabout and a right at the end of Clays Lane; the
  left turn at the crossroads, on green with a car coming across, stands in for it).
- **Clays Lane** (923 m) is on no published list: it is the way between the routes' roads and Branston's Main Street,
  where s1 places tests.

### Drive tests

`CENTRE=burton-on-trent ROUTES=burton-on-trent-2 npx vitest run tests/unit/decisionDrive.centre.test.ts` (16 December
2026): 6 of 6 passed: the authoring rules; the planned way clear of parked cars; driven with the right answers to a
pass, each pause as depicted, nothing hit, never off the road; with background traffic, patterns 4 and 14; and with
Skip ahead. `npx vitest run tests/unit/decision.test.ts` passes.

Rerun on 21 December 2026 after merging `reliability/starting-up`: 6 of 6 again after two route fixes. The drive with
the right answers never finished: at the Eighth Avenue mini-roundabout the cyclist was timed to be 5.6 m ahead of the
car's stop point, so the car stopped short behind it while the cyclist waited for the car; its mark for the line is
now on the mini-roundabout, 10 m further on. With traffic (pattern 14) a car backing out of the way held the car for
54 s on Main Street's bend towards the A5121: Main Street is kept quiet to there (challenge 6's `quietUntil`).

## Route 3: Anglesey Road and Branston Road (`burton-on-trent-3`, 7.3 km)

Built on 21 December 2026 (routes 3 and 4, the owner's decision of 11 December 2026). Every route leaves and comes back
by Wellington Park and the test centre crossroads: the Wellington Park roundabout's other arm, Maple Way, leads only
into a closed estate. Route 3 turns right at the crossroads, as route 1 does, but goes on up Wellington Road to the
Shobnall Road roundabout and east into the streets between Anglesey Road and Branston Road (s1's Branston Road, 5 of 6
recorded tests), comes back along Wellington Road from the north-east, and turns **left** into Wellington Park, which
neither other route does. Route map: `content/sources/pass2/burton-on-trent/burton-on-trent-route-3.png`.

| # | Challenge | Where | What it tests | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre, roundabout (third exit) | The centre's way at the Wellington Park roundabout (52.794226, -1.658379) | Nothing coming round: signal right in, left past Maple Way, go without stopping | Wellington Park roundabout (likely) |
| 2 | Roundabout, right (third exit) | Wellington Road at the Shobnall Road and Wellington Street roundabout, on to Shobnall Road east (52.804610, -1.648843) | The way clear: right lane, signal right, look right, go | The roundabout (likely); Wellington Road and Shobnall Road (confirmed) |
| 3 | Turning left into a side road | Anglesey Road, left into All Saints Road (52.796111, -1.649061) | Someone walking along the footway across its mouth: give way, then turn | Map only |
| 4 | Emerging right | The end of All Saints Road on to Branston Road (52.793633, -1.641825) | A blue car coming from the right: give way, look both ways, go | Branston Road (s1, 5 of 6) |
| 5 | Right turn across oncoming traffic | Branston Road, right into Anglesey Road (52.791279, -1.643890) | A green car coming up from Burton Road: wait, then turn | Branston Road (s1) |
| 6 | Pulling up on the left | Anglesey Road, north-west of Branston Road (52.793235, -1.647094) | Choosing the place | Map only |
| 7 | Moving off | Anglesey Road | A cyclist coming past from behind | Map only |
| 8 | Traffic lights, left turn | Wellington Road at the test centre crossroads, left into Wellington Park (52.795439, -1.660752) | Red: stop at the line; on green, look, turn | Test centre crossroads (confirmed) |

**What routes 1 and 2 do there.** Route 1: right at the crossroads, Wellington Road north-east, *left* at the Shobnall
Road roundabout on to Shobnall Road west, Parkway, back from the south-west and right into Wellington Park. Route 2:
left at the crossroads, south to Branston, back from the south-west and right into Wellington Park. So:
- **The Wellington Park roundabout** (all routes): route 1 gives way to a white car, route 2 to a cyclist; route 3 meets
  the way clear and goes without stopping.
- **The crossroads going out**: as route 1 (right), driven, not a challenge. **Coming back**: route 3 alone comes from
  the north-east and turns left into Wellington Park (8), on a red light.
- **Wellington Road north-east of the crossroads**: route 1's way out too; route 3 drives it both ways.
- **The Shobnall Road roundabout**: route 1 takes the first exit (Shobnall Road west); route 3 the third (2), and on
  the way back comes into it from Shobnall Road east and leaves by Wellington Road, with no challenge.
- Everything else is route 3's alone: Shobnall Road east, Anglesey Road, All Saints Road and Branston Road.

### The checker (`node tools/centres/check_route.mjs burton-on-trent-3`)

7.3 km, 54% on confirmed or likely roads (Wellington Road 2.57 km, Shobnall Road 0.69, Wellington Park 0.39, the
centre's way 0.23; Branston Road, 0.29 km here, is s1's but not in the evidence file's places, so it is not counted),
3 of 8 at known junctions (the Wellington Park roundabout, the Shobnall Road roundabout and the crossroads), spacing
met; one note: no mini-roundabout, emerging left or crossing (route 2 has a mini-roundabout and a crossing at the First
Avenue lights).

- **Length.** 7.3 km, the longest Burton route: Wellington Road is the only way between the centre and the streets
  east of it, so it is driven out and back (2.6 km of the 7.3).
- **The two roundabouts are clear** (1, 2): a car scripted round them could not be timed to the car's arrival with
  traffic about.
- **The pull-up** is on Anglesey Road, 300 m north-west of Branston Road, 0.5 m in to the kerb.
- **Lines moved** (shifts): the way off and back on to the Wellington Park roundabout, as routes 1 and 2.

### Drive tests

`CENTRE=burton-on-trent ROUTES=burton-on-trent-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`:
6 of 6 passed (21 December, 1307 s): the authoring rules; the planned way clear of parked cars; driven with the
right answers to a pass, each pause as depicted, nothing hit, never off the road; with background traffic, patterns 4
and 14; and with Skip ahead.

## Route 4: not built

The area does not give a fourth route that is honestly different (`../ROUTE34_BUILD_BRIEF.md`: build what it can and
say why). Every route leaves and comes back by the test centre crossroads: the Wellington Park roundabout's other arm
leads only into a closed estate. From the crossroads, routes 1 to 3 take the three ways out: north-east (Shobnall Road
and Parkway), south (Clays Lane and Branston) and east (Anglesey Road and Branston Road). The rest within reach is the
industrial estate west of Parkway (Second, Third, Fourth, Fifth and Sixth Avenues, Callister Way), whose roads end in
turning heads: a route there would have to turn round, which the routes never do. A fourth route would only join routes
2 and 3's roads end to end (the A5121 south, Main Street, Burton Road, Branston Road, Anglesey Road and back by
Wellington Road), with the same junctions taken the other way.

## To confirm on site

- Which building at DE14 2TG is the centre's, and where test cars wait to leave.
- The Wellington Road and Wellington Park crossroads: the short way across between the two carriageways (way
  241826864) is named "Wellington Park" in our patch so right turns can be planned across it.
- "Bass Cottages": the first exit of the Shobnall Road and Parkway roundabout, as OpenStreetMap names it.
