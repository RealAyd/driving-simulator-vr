# Hastings (Ore) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 162) from the Hastings (Ore) test
centre, Brookway Business Park, Ivyhouse Lane, Ore, Hastings TN35 4NN (gov.uk's Find a driving test centre, read
22 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hastings-ore-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 37 recorded traces (The Ridge 36, Sedlescombe Road North 27,
Elphinstone Road 25, St Helen's Road 25, London Road 18, The Ridge West 17, Bohemia Road 16, Ivyhouse Lane 16). So every
road is *likely*, none *confirmed*. Only the eight roads used most are published; the single-route pages are closed to
robots and were not read.

**Start and finish.** On Ivyhouse Lane by the test centre (50.880958, 0.597922); the drive ends on Ivyhouse Lane about
110 m short of it (50.880254, 0.599151), where the planner's last leg stops.

## The Ridge and Elphinstone Road (scene `hastings-ore-route-1`, 3.5 km)

Down Ivyhouse Lane, right on to The Ridge, left into Elphinstone Road, right along Ochiltree Road and Pilot Road, right
on to The Ridge, and left into Ivyhouse Lane back towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Ivyhouse Lane on to The Ridge | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Zebra crossing: The Ridge | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 3 | Pull up on Elphinstone Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Pedestrian stepping out: Ochiltree Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Emerging right: Pilot Road on to The Ridge | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: The Ridge | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Left turn, someone crossing the side road: The Ridge into Ivyhouse Lane | A pedestrian crossing the end of Ivyhouse Lane | Mirrors, signal left; wait; look in and left mirror, go |

**The mix**: emerging right (1, 6), a zebra crossing (2), the pull-up and move-off pair (3, 4), pedestrians stepping
out (5, 7) and a left turn with someone crossing the side road (8). **Not here: traffic lights, a roundabout, a
mini-roundabout, emerging left and a right turn across oncoming traffic**: the traced roads in reach of the centre are
The Ridge, Ivyhouse Lane and Elphinstone Road, which meet at give ways. The roundabouts and lights are on The Ridge
West, Sedlescombe Road North and the roads into the town, further out than this loop goes.

**Known junctions** (3 of 8 challenges, at 2 places): Ivyhouse Lane at The Ridge (1, 8), where two traced roads meet, and
Pilot Road at The Ridge (6), on a road 36 of 37 traces use (*our reading*: the source names roads, not junctions).

**Roads driven twice.** Ivyhouse Lane and part of The Ridge are driven out and back (opposite ways): Ivyhouse Lane is the
only way out of the business park.

**Challenge positions** (lat, lon): 1 50.876977, 0.599502; 2 50.879073, 0.593479; 3 and 4 50.878061, 0.587842;
5 50.877010, 0.590230; 6 50.879608, 0.591937; 7 50.878107, 0.595556; 8 50.876909, 0.599306.

### Checker

`node tools/centres/check_route.mjs hastings-ore-1`: 3.5 km; **80%** on likely roads (The Ridge 1,348 m, Ivyhouse Lane
1,003 m, Elphinstone Road 476 m); 3 of 8 at known junctions; closest challenges 304 m apart, the pull-up and move-off
pair aside. All rules met.

### Drive

`ROUTES=hastings-ore-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

**The pull-up** is on a straight of Elphinstone Road: no junction mouth or bus stop within 60 m, 0.4 m from the kerb.
(First placed on Ochiltree Road, which the map has only 3 m wide.)
**The waiting pauses** were each looked at in the built app on an 844 x 390 phone screen: every road user waited for is
in the picture, clear of the panel.

Fixed on the way: background traffic is kept off Ochiltree Road (3 m wide on the map) while the car is on it: in
traffic pattern 4 a car waiting in its mouth and the learner's turning in stood facing each other. One parked car on
the way is left out (`src/decision/kerbClear.json`).

No new examiner sentences: every instruction is one already recorded.
