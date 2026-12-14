# Burton on Trent decision routes

One "Decisions only" practice route so far from the Burton on Trent test centre, Wellington Park, Burton on Trent
DE14 2TG (gov.uk's Find a driving test centre, searched for DE14 2TG on 14 December 2026: car, motorcycle module 1
and 2, ADI part 2 and 3 tests). A requested centre (Premium), built on 14 December 2026 to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published evidence in
`content/sources/pass2/burton-on-trent-evidence.json`. A practice route, not a confirmed test route. How it was chosen
and built: `HOW_WE_BUILT_IT.md`. Route map: `content/sources/pass2/burton-on-trent/burton-on-trent-route-1.png`.

**Route 2 follows later** (the owner's decision, 14 December 2026: route 1 first). It is planned south by Eighth
Avenue, Clays Lane and Main Street, with the emerging turn and the plain signal crossing this route lacks; its scene
(`public/scenes/burton-on-trent-route-2.json.gz`) is built but no route file is written.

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

## To confirm on site

- Which building at DE14 2TG is the centre's, and where test cars wait to leave.
- The Wellington Road and Wellington Park crossroads: the short way across between the two carriageways (way
  241826864) is named "Wellington Park" in our patch so right turns can be planned across it.
- "Bass Cottages": the first exit of the Shobnall Road and Parkway roundabout, as OpenStreetMap names it.
