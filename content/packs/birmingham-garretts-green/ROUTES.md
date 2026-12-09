# Birmingham (Garretts Green) decision routes

Two "Decisions only" practice routes from the Garretts Green test centre on Granby Avenue, B33 0SD (gov.uk lists the
centre as current, updated 15 October 2026; OSM has the DVSA building at the given position). Two routes per centre (the
owner's decision, 8 December 2026), each carrying the mix (`../ROUTE_TEMPLATE_RULES.md` section 4) where the area allows.
Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/birmingham-garretts-green-evidence.json`, November and December 2026. Practice routes, not
confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The test centre's way in is a gated service road (OSM way 849430648) off the south-east end of
Granby Avenue, beside the DVSA car park. Both routes start on it 60 m short of Granby Avenue, facing it, leave right,
and come back along Granby Avenue from the north-west (a left turn in), finishing on the same way in by the car park.
Granby Avenue's south-east end is a dead end, so every drive leaves and returns along Granby Avenue: the two routes
share it and part ways at its far end. *To confirm: where tests start and finish within the site.*

**Evidence.** Every road and junction in the evidence file is *likely* (one author, drivingtesttips.biz; the second
site copies it word for word). The centre has not moved, so the lists count for leaving and returning too.

## Route 1: Meadway and The Radleys (scene `birmingham-garretts-green-route-1`, 6.4 km)

Out of the test centre, right on to Granby Avenue, right at its end on to Garretts Green Lane, right (third exit) at
the Meadway roundabout, Meadway, right at the Mackadown Lane lights, Mackadown Lane under the low bridge (pulling up and
moving off), right on to The Radleys over its signal crossing, ahead at the Church Road roundabout on to Sheldon Heath
Road, right into Kenmure Road, left on to Admington Road, left on to Mickleton Avenue, right at the Garretts Green Lane
mini-roundabout, Garretts Green Lane, right into Granby Avenue, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Granby Avenue | A orange car coming along Granby Avenue from the right; then a blue car from the left, from the end of Granby Avenue | Look right, signal right, give way; look left, give way; look right and left, go |
| 2 | Meadway roundabout, right (third exit) on to Meadway | A black car coming round from Meadway, from the right, on its way to Lea Hall Road | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Meadway at the Mackadown Lane lights, turn right | Green; a grey car coming along East Meadway opposite, going ahead | Mirrors, signal right, position; wait in the junction; look into Mackadown Lane, go |
| 4 | Pull up on Mackadown Lane, south of the low bridge | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | The Radleys signal crossing by Lychgate Avenue | Red; a pedestrian stepping out from the left | Interior mirror, slow down; wait at the line; on green, check the crossing both ways, go |
| 7 | Kenmure Road, left on to Admington Road | A red car coming round the bend of Admington Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Garretts Green Lane mini-roundabout, right from Mickleton Avenue | A green car coming down Garretts Green Lane, from the right, going ahead round the mini-roundabout | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4), all on this route: traffic lights (3, and the crossing's lights in 6), a large roundabout (2) and
a mini-roundabout (8), emerging right (1) and left (7), a right turn across oncoming traffic (3), a pedestrian crossing
(6) and the pull-up and move-off pair (4, 5). The turns between them (right out of Granby Avenue, right out of Mackadown
Lane on to The Radleys, the Church Road roundabout, the way back in) are driven without a challenge.

**Known junctions** (5 of 8): the test centre's way out on Granby Avenue (1), the Garretts Green Lane / Meadway / Lea
Hall Road roundabout (2), the Meadway / Kitts Green Road / East Meadway / Mackadown Lane lights (3), the Kenmure Road /
Admington Road junction (7) and the Garretts Green Lane / Mickleton Avenue mini-roundabout (8). The Church Road / The
Radleys / Sheldon Heath Road roundabout and the Granby Avenue / Garretts Green Lane junction are driven through.

**Overlap** (rule 3): 95% of 6.4 km on likely roads (Mackadown Lane 1.43 km, Granby Avenue 1.33, Garretts Green Lane
0.80, The Radleys 0.78, Meadway 0.62, Admington Road 0.28, Sheldon Heath Road 0.27, Kenmure Road 0.27, Mickleton
Avenue). Not named: the test centre's way in and the roundabouts' rings.

## Route 1: checker

`node tools/centres/check_route.mjs birmingham-garretts-green-1`: passes (6.4 km, 95% on likely roads, 5 of 8 at known
junctions, spacing met, nothing missing from the mix).

## Route 1: choices

- **Why this loop.** It takes the junctions the lists name most (the Meadway roundabout and the Mackadown Lane lights,
  which almost every listed route uses) and the one signal crossing on the way round (The Radleys), and it comes back
  by the Mickleton Avenue mini-roundabout, the only mini-roundabout on the lists' roads in reach. Mackadown Lane, the
  spine of the loop, has a long stretch south of the low bridge with no cars parked on the near side: the pull-up.
- **Emerging left.** Kenmure Road's end on to Admington Road (a listed turn) rather than Admington Road's end on to
  Mickleton Avenue: the latter is under 300 m from the mini-roundabout.
- **Left out.** The A45 Coventry Road lights (Hobs Moat Road, Sheaf Lane), Cooks Lane and the Chelmsley Wood roads, and
  the Sheldon Heath Road six-arm roundabout: further than one 6 km loop reaches with the junctions above, or (the
  six-arm roundabout) under 300 m from the Mickleton Avenue mini-roundabout on the way back.

## Route 1: found on the map

- **The test centre's way in is private** in OpenStreetMap, so the scene builder left it out: its access tag is dropped
  in our copy (`osm-patches.json`) and the way added to the scene by its id.
- **An unnamed road runs beside it**, 19 m away (OSM way 692706492, Bannerley Road to Granby Avenue): the route's last
  point is placed just off the way in, on the far side from it, so the plan takes the way in.
- **Mackadown Lane under the low bridge** is two short unnamed ways (11 m and 43 m) the planner will not route through:
  named Mackadown Lane in our copy (`osm-patches.json`).
- **Splitter-island bollards** at the Meadway roundabout's way in from Garretts Green Lane and the Church Road
  roundabout's way in from The Radleys stood close to the car's line: it keeps 0.8 m further left on the way in (a
  `shift`). Turning from Granby Avenue into the test centre, the car cut the inside corner on to the footway: it swings
  0.8 m wider (a `shift` to the right).

## Route 1: drives

One drive without traffic, on the first version (`decisionDrive.ts`'s `drive`, 3 minutes): the right answers to a
pass, all 17 pauses as depicted (each road user within 0.1 m of its point), no red light run, closest scripted road
user the cyclist passing the car pulled up, 3.22 m. It touched the two splitter bollards and put a wheel on the footway
turning into the test centre (fixed as above, checked against the planned line, not driven again). The full drive test
(`ROUTES=birmingham-garretts-green-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`), first run: 3 of 6 passed
(as authored, without traffic); traffic squeezing past on Mackadown Lane (pattern 4), the black car blocked at its
start (pattern 14) and traffic in the roundabout's quiet circles (Skip ahead) were fixed (`HOW_WE_BUILT_IT.md`
section 5), to drive again.

## Route 2: Meadway and Queens Road (scene `birmingham-garretts-green-route-2`, 5.6 km)

Out of the test centre, right on to Granby Avenue, right at its end on to Garretts Green Lane, left (first exit) at the
Meadway roundabout on to Meadway west, ahead round the small Holbeach Road roundabout, over the Meadway signal crossing,
ahead at the Sheldon Heath Road lights, left at the Queens Road lights, left at the Sedgemere Road mini-roundabout,
Sedgemere Road and Cockshut Hill (pulling up and moving off), left on to Garretts Green Lane, right (fourth exit) at
the Sheldon Heath Road roundabout, Garretts Green Lane north over the Meon Grove and Mickleton Avenue mini-roundabouts,
right into Granby Avenue, left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | The end of Granby Avenue, right on to Garretts Green Lane | A orange car coming down Garretts Green Lane from the right (from the Meadway roundabout) | Mirrors, signal right; look right, give way; look right, left and right, go |
| 2 | Meadway signal crossing, before the Sheldon Heath Road lights | Red; a pedestrian stepping out from the left | Interior mirror, slow down; wait at the line; on green, check the crossing both ways, go |
| 3 | Meadway at the Queens Road lights, turn left | Red; a pedestrian crossing Meadway from the left at the stop line | Mirrors, signal left, slow down; wait at the line; on green, left mirror and a look left, go |
| 4 | Sedgemere Road mini-roundabout, left from Queens Road | A green car coming up Queens Road, from the right, going round across the car's way into Sedgemere Road | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Pull up on Cockshut Hill | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Sheldon Heath Road roundabout, right (fourth exit) on to Garretts Green Lane | A black car coming round from Sheldon Heath Road, from the right, on its way to Sheldon Heath Road north-west | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Garretts Green Lane, right into Granby Avenue | A grey car coming down Garretts Green Lane the other way, going ahead | Mirrors, signal right; wait in the mouth of the junction; look into Granby Avenue, go |

**The mix** (rule 4): traffic lights (3, and the crossing's lights in 2), a large roundabout (7) and a mini-roundabout
(4), emerging right (1), a right turn across oncoming traffic (8), a pedestrian crossing (2) and the pull-up and
move-off pair (5, 6). **No emerging left on this route**: route 1 has one (Kenmure Road on to Admington Road), and
Cockshut Hill's end on to Garretts Green Lane, the one emerging left on this loop, is 50 m from a signal crossing and
100 m from where the car would move off. The turns between the challenges (left at the Meadway roundabout, round the
Holbeach Road roundabout, ahead at the Sheldon Heath Road lights, left on to Garretts Green Lane, the two
mini-roundabouts on Garretts Green Lane, the way back in) are driven without a challenge.

**Known junctions** (3 of 8): the Granby Avenue / Garretts Green Lane junction (1, emerging; and 8, turning in from the
other way) and the Sheldon Heath Road / Garretts Green Lane / Hengham Road roundabout (7). The Meadway roundabout and
the Mickleton Avenue mini-roundabout (route 1's challenges) are driven through.

**Overlap** (rule 3): 86% of 5.6 km on likely roads (Garretts Green Lane 1.52 km, Granby Avenue 1.33, Meadway 1.04,
Sedgemere Road 0.49, Queens Road 0.47). Not named: Cockshut Hill (0.5 km, the way from Sedgemere Road down to
Garretts Green Lane), the test centre's way in and the roundabouts' rings.

**The two routes together.** They share Granby Avenue (the only way in and out) and part at its end: route 1 goes
north and east (Meadway east, Mackadown Lane, The Radleys), route 2 north-west and west (Meadway west, Queens Road,
Sedgemere Road) and back from the south-west. 16 different scenarios; route 1's leaving the test centre and its
Mickleton Avenue mini-roundabout are on route 2's way, driven without a challenge. Of the thirteen known junctions in
the evidence file, the two routes use seven: the way out on Granby Avenue, the Meadway roundabout, the Mackadown Lane
lights, the Kenmure Road / Admington Road junction and the Mickleton Avenue mini-roundabout (route 1), the Granby Avenue
/ Garretts Green Lane junction and the Sheldon Heath Road roundabout (route 2). Not used: the East Meadway / Cooks Lane
lights, the Lea Village roundabout, the Kenmure Road / Sheldon Heath Road junction, the Church Road roundabout (route 1
drives through it), the Marston Green roundabouts and the Coventry Road lights (further than either loop reaches with
the junctions above, or too close to one).

### Route 2: checker

`node tools/centres/check_route.mjs birmingham-garretts-green-2`: passes (5.6 km, 86% on likely roads, 3 of 8 at known
junctions, spacing met; emerging left not on this route, as above).

### Route 2: choices

- **Why this loop.** Route 1 takes the junctions east of Garretts Green Lane; this one takes the west side the lists
  also name (Meadway west, Queens Road, Sedgemere Road) and comes back by the Sheldon Heath Road roundabout, the
  six-arm roundabout most lists use, then the right turn into Granby Avenue, which every list's return takes.
- **Meadway west.** Three things come within 350 m: the small Holbeach Road roundabout, the signal crossing and the
  Sheldon Heath Road lights. Only the crossing is a challenge (the lights are 170 m on, the roundabout 175 m back); the
  next lights, at Queens Road, 520 m on, are the lights challenge.
- **The pull-up.** Cockshut Hill, south of Gleneagles Road: cars park along its left side, and this is a clear stretch
  of 100 m, 290 m short of Garretts Green Lane.

### Route 2: found on the map

- **The Queens Road arm's signal** at the Meadway / Queens Road / Wheatcroft Road lights is mapped on Queens Road with no
  direction, so the scene put a stop line both ways at it and held the car turning out of Meadway at a red it could
  not clear: tagged for traffic coming up Queens Road in our copy (`osm-patches.json`).
- **Splitter-island bollards.** The car's line cut in to the bollards on the way in to and out of the small Holbeach
  Road roundabout (turning left round its south side) and on the way in to the Sheldon Heath Road roundabout, and put a
  wheel on the kerb leaving it on to Garretts Green Lane: kept 0.8 m left (and 0.6 m right leaving the big one) there
  (`shift`s), as route 1 does at the Meadway roundabout, which this route enters the same way.
- **The scene** is 2.4 km square, 250 m west of the evidence's centre point, so that the Queens Road mini-roundabout is
  well inside it.

### Route 2: drives

`CENTRE=birmingham-garretts-green ROUTES=birmingham-garretts-green-2 npx vitest run
tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way clear of parked cars, the right answers
without traffic, traffic patterns 4 and 14, and Skip ahead). Without traffic: a pass, all 16 pauses as depicted, nothing
touched, nothing off the carriageway; closest scripted road user the grey car going past the car waiting to turn into
Granby Avenue, 2.52 m. Background traffic is kept off Sedgemere Road and Cockshut Hill from the Queens Road
mini-roundabout to the pull-up, and off the last 250 m of Granby Avenue on the way back (`quietUntil`): both narrow, with
cars parked along one side (`HOW_WE_BUILT_IT.md`).

## Open items

- The full drive test again, with traffic (patterns 4 and 14) and with Skip ahead, after the fixes.
- Where tests start and finish within the site; a first-hand source (instructor video, learner account) to confirm any
  road; the route lists' dates.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
- Route 2: Cockshut Hill is not named in the evidence; a first-hand source for the Queens Road and Sedgemere Road part
  of the loop.
