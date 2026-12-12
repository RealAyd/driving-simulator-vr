# Bredbury (Manchester) decision routes

Two "Decisions only" practice routes from the Bredbury (Manchester) test centre on Lingard Lane, Bredbury, Stockport,
SK6 2QT (gov.uk's Find a driving test centre, searched for SK6 2QT on 11 December 2026: car, motorcycle, lorry and bus and
ADI part 3 tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/bredbury-manchester-evidence.json`, 11 to 12 December 2026, to the owner's
review standard (`../OWNER_REVIEW_STANDARD.md`). Practice routes, not confirmed test routes. How they were chosen and
built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/bredbury-manchester/bredbury-manchester-route-1.png` and
`bredbury-manchester-route-2.png`.

**The address.** gov.uk, routepov.com, FSK Driving, intensivelessons.co.uk and Veygo all give Lingard Lane, SK6 2QT. Not
moved.

**Start and finish.** OpenStreetMap tags the centre ("Bredbury Driving Test Centre", way 544317691) on the north side of
Lingard Lane by the M60, with its car park and the service road down to Lingard Lane; gov.uk's map pin (53.428996,
-2.124032) is on that service road just north of Lingard Lane. On satellite imagery (Esri World Imagery, viewed, not kept)
the site has the centre's small building with bays on its west side, the large manoeuvring area east of it, and the
service road south past a yard. FSK Driving pulls out of the test centre and turns left on to Lingard Lane, and comes back
from Essex Road with a left turn in; intensivelessons.co.uk's three lists all leave left on to Lingard Lane.
`osm-patches.json` names the service road and the car park aisle "Driving Test Centre".

- **Departure**: where the service road meets Lingard Lane, 53.428820, -2.124258 (the car starts on the car park aisle by
  the building, 53.430380, -2.125110).
- **Return**: the same service road, back up towards the car park.

No street-level imagery or instructor footage could be viewed from here: *where candidates' cars wait is to confirm on
site.*

**Evidence** (owner's standard, point 1):

- **routepov.com/centres/bredbury**: 15 GPS traces of real tests (8.3 to 12 miles). Roads by number of tests: Ashton Road
  15, Lingard Lane 15, Stockport Road West 12, Bredbury Interchange 10, Stockport Road 8, Crookilley Way 7, Manchester Road
  7, Hyde Road 6. The individual route pages are closed to automated reading.
- **fskdriving.co.uk/test-routes/bredbury**: a practice route: left on to Lingard Lane, right on to Ashton Road, ahead at
  the roundabout, Stockport Road West, George Lane, Romiley and Compstall, Werneth Road, Hyde Road, Stockport Road East,
  Carrington Road, Brinnington Road, Brindale Road, Essex Road, right on to Lingard Lane and left into the centre.
- **intensivelessons.co.uk**: three route lists (undated; route 1 has the independent drive briefs of the test before
  December 2017): Lingard Lane's lights left and right, the Bredbury Interchange roundabout ahead, the Ashton Road and
  Stockport Road West lights, Lower Bents Lane, and route 3's Brinnington Road, Brindale Road, Essex Road and "Essex Rd -
  roundabout right, Lingard Lane turn left".
- **YouTube**: Cruise And Pass Driving School's numbered Bredbury routes (their snippets: routes 7 and 8 start on
  Brinnington Road; route 1 turns right on to Ashton Road), Pass with Paul (the Bredbury roundabout, the Crookilley Way
  bypass and the Portwood roundabout; Reddish, Offerton and Denton routes), ADT, steerclear ("every exit on 3
  roundabouts", Portwood first), Gary Nolan, Suja. Only titles and search snippets could be read (too many requests); no
  timestamps.

13 confirmed and 1 likely roads, 5 confirmed and 4 likely junctions.

## Route 1: Ashton Road and Stockport Road West (scene `bredbury-manchester-route-1`, 4.6 km)

**Evidence bar (from 12 December 2026): not met, 71% on confirmed or likely roads (at least 80%).** 4 of 8
challenges are at known junctions. What is not on evidence: The Broadway, Kingsway and Vernon Road, the quiet streets
chosen for the pull-up (946 m), and the test centre's own site roads (262 m). No source names them. Meeting the bar would
mean moving the pull-up on to a confirmed road (Stockport Road West or George Lane) and rebuilding the route. The owner
decides.

East and south: left out of the test centre on to Lingard Lane, right at the Ashton Road lights, south through the
Bredbury Interchange's north roundabout (first exit), left at the Stockport Road West lights, east along Stockport Road
West, right at the Lower Bents Lane lights, Lower Bents Lane, Kingsway, Highfield Park Road and Vernon Road, north up The
Broadway, left at its lights on to Stockport Road West, right at the Ashton Road lights, north through the roundabout,
left at the Lingard Lane lights and right into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The way out, left on to Lingard Lane (53.428929, -2.124287) | A white car coming along Lingard Lane from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk; s1 (15 of 15); s2, s3: every list leaves left |
| 2 | Traffic lights, emerging right | Lingard Lane, right at the Ashton Road lights (53.429120, -2.120974) | Red; Ashton Road's traffic crossing | Mirrors, signal right; stop; on green, look both ways, go | s3: "traffic lights right"; s2: right on to Ashton Road |
| 3 | Roundabout, left turn (first exit) | Ashton Road at the Bredbury Interchange's north roundabout (53.426510, -2.121390) | A black car coming round off the M60 link road, on the right | Mirrors, signal left; look right, give way; look right again, go | s1: Bredbury Interchange 10 of 15; s2, s3: ahead at the roundabout |
| 4 | Traffic lights, right turn | Stockport Road West, right at the Lower Bents Lane lights (53.422589, -2.114257) | A grey car coming along Stockport Road East on its green | Mirrors, signal right; wait in the junction; look into Lower Bents Lane, go | s3 (route 2: Lower Bents Lane); s1: Stockport Road West 12 of 15 |
| 5 | Pulling up on the left | The Broadway (53.418534, -2.116953) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | (a residential street off Stockport Road West) |
| 6 | Moving off | The Broadway, from the kerb (53.418534, -2.116953) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | (as 5) |
| 7 | Traffic lights, right turn | Stockport Road West, right at the Ashton Road lights (53.421288, -2.121325) | A red car coming along Stockport Road West (B6104) on its green | Mirrors, signal right; wait in the junction; look into Ashton Road, go | s2, s3: the Ashton Road lights; s1 |
| 8 | Right turn across oncoming traffic | Lingard Lane, right into the test centre (53.428823, -2.124059) | A silver car coming along Lingard Lane towards the car | Mirrors, signal right; wait; look into the way in, go | s1, s2, s3: every route comes back along Lingard Lane |

**The mix** (rule 4): traffic lights (2, 4, 7), a roundabout (3), emerging left (1) and right (2), a right turn across
oncoming traffic (4, 7, 8) and the pull-up and move-off pair (5, 6). Not on route 1: a mini-roundabout and a pedestrian
crossing (route 2 has both: the Essex Road and Brinnington Road mini-roundabouts, the crossing at the Northumberland Road
lights).

**Known junctions** (rule 3): 4 of 8: the Lingard Lane and Ashton Road lights (2), the Bredbury Interchange roundabout
(3), the Stockport Road West and Lower Bents Lane lights (4) and the Ashton Road and Stockport Road West lights (7). Met.

**Overlap** (rule 3): 71% of 4.6 km on confirmed or likely roads (Ashton Road 1.71 km, Stockport Road West 0.68 km,
Lingard Lane 0.46 km, Lower Bents Lane 0.30 km). Not named by any source: The Broadway (0.66 km), Kingsway, Highfield Park
Road and Vernon Road (0.3 km), the site's roads.

### Choices

- **Why this route.** It drives the roads every recorded test uses (Lingard Lane, Ashton Road) and Stockport Road West and
  the Bredbury Interchange (12 and 10 of 15), with the lights the lists name.
- **The loop through The Broadway.** On the map The Broadway's mouth at Stockport Road West is one-way out at its lights,
  so the loop goes right at Lower Bents Lane and comes back up The Broadway (Vernon Road, Kingsway), giving the pull-up on
  a residential street.
- **The Bredbury Interchange.** Ashton Road runs through its small north roundabout: going south its first exit is Ashton
  Road (the M60 link road comes in from the big roundabout on the west); coming north the car goes round it to Ashton Road
  north, driven, not a challenge.
- **The right turn back in.** The car waits on Lingard Lane just past the way out's mouth on the return line (engine
  limit: a stop on a stretch driven twice can land on the other pass; the wait is on the return pass's own line).
- **The car's line** is pulled in only 0.2 m at the pull-up on The Broadway (two cars are parked at the kerb just
  behind), and at the right turn from Stockport Road West into Ashton Road moved 1 m right on the approach, then 2.6 m out
  at the corner (the planned line cut over the central reservation's tip). The grey car on Stockport Road East comes
  0.6 m further over in its lane past the car waiting in the Lower Bents Lane junction (drives).

### Checker

`node tools/centres/check_route.mjs bredbury-manchester-1`: 4.6 km, 71% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met; notes: no mini-roundabout and no crossing (route 2 has both).

### Drives

2 of 6 drives pass. The other four (as authored, with traffic in patterns 4 and 14, and with Skip ahead) fail on one
thing only, the first check the test makes: for about a quarter of a second the car's middle is over the tip of Ashton
Road's central reservation as it turns right out of Stockport Road West (10 to 16 steps at (-160.2, 414.5)). The car
passes, with no faults, nothing hit, and every pause as depicted. Because the test stops at this first check, the later
traffic checks in those three runs were not reached.

**Not fixed: a scene limit.** In the generated scene the gap between the outer corner's pavement (about (-153, 414.7))
and the reservation's tip is narrower than the car's line through a right turn: no line clears both. 1.7, 2.3 and 2.6 m
out at the corner touch the tip 22, 18 and 16 steps. Wider lines cross the outer corner's pavement instead (95 and 1715
steps). The tip is drawn to the junction node, and the planner rounds the corner about 6 m inside the node, across it.
No width tag can honestly widen this junction (the generator sets lane widths by road class). The engine needs to stop
the reservation short of the junction, or round right turns round its tip. The turn is kept because the recorded tests
use Ashton Road.

## Route 2: Brinnington (scene `bredbury-manchester-route-2`, 2.2 km)

**Evidence bar (from 12 December 2026): not met, 68% on confirmed or likely roads (at least 80%).** 4 of 8
challenges are at known junctions. What is not on evidence: Exeter Road, Truro Avenue and Northumberland Road, the
Brinnington estate streets for the pull-up and the Northumberland Road lights (424 m), and the test centre's own site
roads (261 m). No source names them. Meeting the bar would mean moving the pull-up on to Brindale Road or Carrington Road
(confirmed) and rebuilding the route. The owner decides.

West, where route 1 goes east: right out of the test centre on to Lingard Lane, west over the M60, ahead at the Essex
Road mini-roundabout, the Brinnington Road mini-roundabout (first exit), south down Brinnington Road, ahead at the
Northumberland Road lights, past the signal crossing, pulling up and moving off, Truro Avenue, Exeter Road and Dawlish
Avenue to Northumberland Road, left at the lights over its crossing, north up Brinnington Road, ahead at the mini-roundabout
on to Lingard Lane, east over the Essex Road mini-roundabout and left into the test centre.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Lingard Lane (53.428928, -2.124287) | A white car coming along Lingard Lane from the right | Mirrors, signal right; look right, give way; look right and left, go | gov.uk; s1 |
| 2 | Mini-roundabout, ahead | Lingard Lane at the Essex Road mini-roundabout (53.428402, -2.128383) | A red car from Essex Road already on the mini-roundabout, turning right | Interior mirror, no signal; look both ways, give way; look again, go | s2, s3: the Essex Road roundabout (confirmed) |
| 3 | Traffic lights, ahead | Brinnington Road at the Northumberland Road lights (53.427053, -2.132276) | Red; Northumberland Road's traffic | Interior mirror, slow down; stop; on green, look both ways, go | s2, s3, s4: Brinnington Road |
| 4 | Pulling up on the left | Brinnington Road south of the lights (53.425478, -2.133488) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s2, s3, s4 |
| 5 | Moving off | Brinnington Road, from the kerb (53.425478, -2.133488) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s2, s3, s4 |
| 6 | Traffic lights and pedestrian crossing, left turn | Northumberland Road, left at the Brinnington Road lights (53.426927, -2.132781) | Red; a pedestrian on the crossing in front | Mirrors, signal left; stop; on green, left mirror, look both ways, go | the Brinnington Road lights (our reading of s2, s3) |
| 7 | Mini-roundabout, ahead (second exit) | Brinnington Road at the Lingard Lane and Middlesex Road mini-roundabout (53.428326, -2.129781) | A white car from Lingard Lane going round into Brinnington Road | Interior mirror, no signal; look right, give way; look right again, go | s2, s3, s4 (our reading) |
| 8 | Turning left into the test centre | Lingard Lane, left into the service road (53.428804, -2.124589) | A pedestrian walking across the way in | Mirrors, signal left; look left, give way; look left again, go | s2: left into the test centre |

**The mix** (rule 4): traffic lights (3, 6), mini-roundabouts (2, 7), emerging right (1) and left (6, at the lights), a
pedestrian crossing (6) and the pull-up and move-off pair (4, 5). Not on route 2: a large roundabout and a right turn
across oncoming traffic (route 1 has them).

**Known junctions** (rule 3): 4 of 8 by the checker: the Essex Road mini-roundabout (2), the Brinnington Road and
Northumberland Road lights (3, 6) and the Brinnington Road mini-roundabout (7). Met.

**Overlap** (rule 3): 68% of 2.2 km on confirmed or likely roads (Brinnington Road 0.74 km, Lingard Lane 0.72 km). Not named
by any source: Exeter Road (0.20 km), Truro Avenue (0.12 km), Northumberland Road (0.11 km), the site's roads.

**Different from route 1.** Both leave and come back by the service road and Lingard Lane by the centre: route 1 leaves
left and comes back with the right turn in; route 2 leaves right and comes back with the left turn in. Nothing else is
shared.

### Choices

- **Why this route.** FSK Driving and intensivelessons.co.uk both bring their routes back through Brinnington, by
  Brinnington Road, Brindale Road, Essex Road and the Essex Road mini-roundabout. In the scene the planner would not take
  Essex Road northwards (from Brindale Road to Lingard Lane; the cause was not found, the map's tags are plain), so route
  2 stays on Brinnington Road both ways, with the short loop by Truro Avenue, Exeter Road and Northumberland Road to turn
  round, and keeps the Essex Road mini-roundabout going out.
- **The Essex Road mini-roundabout** is 70 m from the Brinnington Road one: only one of them is a challenge each way.
- **Brinnington Road's two carriageways** north of the lights run so close that a stop there would land on the other
  pass (the engine limit): the pull-up is south of the lights, where the route passes once.
- **The route is short** (2.2 km): eight challenges 300 m apart fill it.
- **The Essex Road car** keeps 0.5 m further into its lane coming out of the mini-roundabout: background traffic leading
  the car into the junction waits just inside it (drives).

### Checker

`node tools/centres/check_route.mjs bredbury-manchester-2`: 2.2 km, 68% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met; notes: no large roundabout and no right turn across traffic (route 1 has both).

### Drives

All 6 drives pass: as authored, with traffic (patterns 4 and 14), and with Skip ahead pressed whenever offered.

The first full runs failed in traffic only, twice at the Essex Road mini-roundabout: a background car leading the car
waited just inside it and the Essex Road car grazed it (the Essex Road car now keeps 0.5 m further into its lane), then a
bus waiting at its give way line met the white car coming through it. The white car now starts just west of that
mini-roundabout, 14 s after the direction at Middlesex Road, so it reaches the car at the same moment.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn left, please.", "At the traffic lights, turn right, please.", "At the
roundabout, take the first exit, please.", "At the traffic lights, turn right, please.", "Pull up on the left at a
convenient place, please.", "Move off when you're ready, please.", "At the traffic lights, turn right, please.", "Turn
right into the test centre, please." Route 2: "When you're ready, drive out of the test centre and turn right, please.",
"At the mini-roundabout, follow the road ahead, please.", "At the traffic lights, follow the road ahead, please.", "Pull
up on the left at a convenient place, please.", "Move off when you're ready, please.", "At the traffic lights, turn left,
please.", "At the mini-roundabout, follow the road ahead, please.", "Turn left into the test centre, please."
