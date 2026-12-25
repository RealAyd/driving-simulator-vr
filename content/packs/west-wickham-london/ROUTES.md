# West Wickham (London) decision routes

Two Scenarios practice routes from the West Wickham (London) test centre at 56 Glebe Way, West Wickham BR4 0RL
(DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz's centre page and Drive Johnsons' centre
list, checked 21 November 2026; gov.uk's centre finder results could not be read from this machine). Two routes per
centre (the owner's decision, 8 December 2026), the whole mix across them. Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/west-wickham-london-evidence.json`, November and December 2026. Practice
routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** In OpenStreetMap the centre is a unit in the shopping parade on the south side of Glebe Way (A232,
30 mph), "The Driving Test Centre" (node 9979821624), between the parade's own service road (named Glebe Way, in front
of the shops) and Rose Walk, the side road at the parade's east end. drivingtesttips.biz says its parking is limited,
with more on Rose Walk, and every listed route starts "DTC, Rose Walk". Both routes start on Rose Walk 85 m short of
Glebe Way. Route 1 faces Glebe Way, turns right on to it, and comes back along Glebe Way from the west, left into the
parade's service road; the drive ends in front of the centre. Route 2 faces the other way, down Rose Walk to Wickham
Court Road, and comes back straight across Glebe Way into Rose Walk, where it began. *To confirm: where tests start and finish at the centre.*

**Evidence.** Two route-list sites carry the same old DVSA routes (intensivelessons.co.uk, eight routes, and
drivingtesttips.biz, counted once); every one leaves by Rose Walk, so they fit the current site. A separate driving
school's West Wickham lessons page (Bill Plant) names the Glebe Way roundabout, the Kent Gate Way roundabouts, Corkscrew
Hill's steep bends, the Coney Hill Road junction, the busy High Street and the A232 roundabouts and junctions by
Wickham Court Road: with the lists, these are *confirmed*. One learner's own account (2019) names a one-way system by
Langley Park School for Girls, about 1.4 km north.

## Route 1: Glebe Way and Corkscrew Hill (scene `west-wickham-london-route-1`, 2.9 km)

Out along Rose Walk, right on to Glebe Way, east past Silver Lane (pulling up and moving off), the third exit at the
Glebe Way roundabout into Addington Road, over the signal crossing, the third exit at the Corkscrew Hill roundabout (at
the end of Kent Gate Way) and up Corkscrew Hill, left into Wood Lodge Lane, right into Stambourne Way, left out of
Stambourne Way on to Wickham Court Road, right at the Glebe Way lights, and back along Glebe Way, left into the parade's
service road to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Rose Walk, right on to Glebe Way | An orange car coming along Rose Walk from the road ahead | Mirrors, signal right; wait; look right and left, go |
| 2 | Pull up on Glebe Way, past Silver Lane | A cyclist behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Glebe Way roundabout, third exit into Addington Road (from Glebe Way) | A black car coming round from Addington Road, from the right, on its way to Addington Road north | Mirrors, signal right; look right, give way; look right again, go |
| 5 | The signal crossing on Addington Road, ahead | Red; a pedestrian stepping out from the left | Mirror, slow down, wait at the line; check both ways, go on green |
| 6 | Wood Lodge Lane, right into Stambourne Way | A blue car coming along Wood Lodge Lane the other way | Mirrors, signal right, position; wait; look into Stambourne Way, go |
| 7 | Stambourne Way, left on to Wickham Court Road at the top of Corkscrew Hill | A grey car coming up Corkscrew Hill from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Wickham Court Road at the Glebe Way, High Street and Station Road lights, right on to Glebe Way | Green; a red car coming down Station Road the other way, going ahead | Mirrors, signal right, position; wait in the junction; look into Glebe Way, go |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning right, wait for the car coming the other way (1).

**The mix** (rule 4): traffic lights (8, and the crossing's in 5), a large roundabout (4), emerging left (7) and right
(1), a right turn across oncoming traffic (6, and 8 at the lights), a pedestrian crossing (5) and the pull-up and
move-off pair (2, 3). **No mini-roundabout**: the nearest in OpenStreetMap are Red Lodge Road / The Avenue (700 m north
of the Glebe Way lights) and Wickham Way / Red Lodge Road (1.4 km north), on a northern loop this route does not take;
a route reaching them would lose the Glebe Way roundabout and Corkscrew Hill, which the second source names. The
nearest kind on the route, the small Corkscrew Hill roundabout, is 60 m past the Addington Road crossing: too close for
both to be challenges, so it is driven through (third exit).

**Known junctions** (3 of 8): the Glebe Way roundabout (4), the Addington Road crossing by the Corkscrew Hill roundabout,
at the end of Kent Gate Way (5), and the Glebe Way, High Street, Station Road and Wickham Court Road lights (8). The way
out by Rose Walk (1) is on every listed route, as a road rather than a junction in the evidence.

**Overlap** (rule 3): 2.3 km of 2.9 km (81%) on confirmed or likely roads (Glebe Way, Addington Road, Wickham Court Road,
Corkscrew Hill, Wood Lodge Lane, Rose Walk). Not named in the evidence: Stambourne Way (0.41 km) and the roundabouts'
rings.

### Checker

`node tools/centres/check_route.mjs west-wickham-london-1`: passes (2.9 km, 81% on confirmed or likely roads, 3 of 8 at
known junctions, spacing met; not on the route: a mini-roundabout, above).

### Choices

- **Why this route.** Out the way the listed routes go (Rose Walk), east along the centre's own road to the roundabout
  both sources name, down Addington Road to the crossing and the Kent Gate Way end, then up Corkscrew Hill (its bends,
  named by the second source) and a residential loop for the emerging left turn, back to the Wickham Court Road lights
  that every listed route uses, and home along Glebe Way.
- **Leaving.** The listed routes go down Rose Walk to Wickham Court Road; this route turns the other way, out on to Glebe
  Way at Rose Walk's north end, so that the right turn on to the busy A232 is the first decision and the Glebe Way
  lights can come at the end.
- **The pull-up** is on Glebe Way 170 m past Silver Lane and 200 m short of the next side turning, where the scene parks
  no car and there is no bus stop.
- **Stambourne Way** forks off Wood Lodge Lane to the right at a shallow angle (about 50 degrees): the right turn there
  still crosses the lane of Wood Lodge Lane's oncoming traffic, which the blue car is in.
- **Left out.** The northern roads of the lists (Station Road, Red Lodge Road and its mini-roundabouts, Hayes), Coney
  Hill Road's junction with Croydon Road (named by the second source; reached only by a longer loop east), the High
  Street crossings west of the lights, and the learner's one-way system by Langley Park School for Girls (1.4 km north).

### Found on the map

- **The parade's service road** in front of the centre is named Glebe Way on the map and lies within 20 m of Glebe Way
  all along: the last two through points sit just off it, on the shops' side, so the plan takes it.
- **Splitter islands.** The bollards on three splitter islands came within reach of the car: leaving the Glebe Way
  roundabout into Addington Road (the exit turns left tightly, so the car cut the inside kerb when kept left), entering
  the Corkscrew Hill roundabout from Addington Road, and leaving it up Corkscrew Hill (the exit's kerb juts out just
  short of the bollard, leaving a lane about 2.9 m wide). The line is kept wide then left at the first, left at the
  second, and out wide on the ring then left at the third (`shifts`): each bollard is 0.6 m or more from the car's side
  in every drive.
- **A service road along Addington Road** has its mouth just past the crossing on the right; traffic is kept off it,
  the crossing and the road on to the Corkscrew Hill roundabout from the Glebe Way roundabout until the car is at the
  crossing.
- **The Wickham Crescent junction** on Wickham Court Road knotted in traffic (cars queued out of Wickham Crescent, one
  turning into it): kept quiet from Stambourne Way until the car is at the Glebe Way lights.
- No map fixes were needed (no `osm-patches.json`).

### Drives

`ROUTES=west-wickham-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all six pass (as authored, the
plan clear of parked cars, the drive without traffic, patterns 4 and 14, Skip ahead; 333 s), after the tuning in
`HOW_WE_BUILT_IT.md` section 5: a pass with no faults, every pause as depicted, nothing hit, nothing off the road, no
red light run. The closest scripted road user is the cyclist passing the car pulled up (2.5 m centre to centre); the
closest bollards to the car's side are 0.61 to 0.75 m (the three splitter islands). The longest stand is 25 s with
traffic (pattern 4), queued on Addington Road where the one-way Croydon Road link joins it; 13 s without, at the
pull-up, waiting for the cyclist.

## Route 2: Station Road, The Avenue and Hawes Lane (scene `west-wickham-london-route-2`, 3.0 km)

Out along Rose Walk the other way, as every listed route leaves, right on to Wickham Court Road, ahead at the Glebe Way
lights into Station Road and over its signal crossing, right at the West Wickham station lights into Red Lodge
Road, right at the Red Lodge Road mini-roundabout on to The Avenue, right into The Drive, right on to Pickhurst Rise,
left on to Red Lodge Road, left into Hawes Lane (pulling up and moving off past The Mead), right into Rose Walk, and
straight across Glebe Way into Rose Walk by the test centre, where the drive ends.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Rose Walk, right on to Wickham Court Road | An orange car coming down Wickham Court Road from the right | Look right, signal right, give way; look right and left, go |
| 2 | Station Road, the signal crossing just past the Glebe Way lights | Red; a pedestrian stepping out from the left | Mirror, slow down, wait at the line; check both ways, go on green |
| 3 | Red Lodge Road mini-roundabout, right on to The Avenue | A black car coming off The Avenue from the right, turning right across the car's way towards Red Lodge Road north | Mirrors, signal right; look right, give way; look right again, go |
| 4 | The Avenue, right into The Drive | A blue car coming along The Avenue the other way | Mirrors, signal right, position; wait; look into The Drive, go |
| 5 | Pickhurst Rise, left on to Red Lodge Road | A red car coming down Red Lodge Road from the right, over the mini-roundabout | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Pull up on Hawes Lane, past The Mead | A cyclist behind | Choose the straight clear of the junction and of the cars parked opposite, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Rose Walk, straight across Glebe Way to the test centre | A grey car coming along Glebe Way from the right | Look right and left, give way; look right and left again, go |

**The mix** (rule 4): traffic lights and a pedestrian crossing (2: the signal crossing met on red, with the Glebe Way
lights driven through just before it), a mini-roundabout (3), emerging right (1) and left (5), a right turn across
oncoming traffic (4), and the pull-up and move-off pair (6, 7); 8 is a crossroads, straight across a main road.
**No large roundabout**: the north side of the centre has none in reach; route 1 has the Glebe Way roundabout, so the
centre has the whole mix. Route 1 has no mini-roundabout; route 2 brings it.

**Known junctions** (1 of 8): the Glebe Way, High Street, Station Road and Wickham Court Road lights, at the start of
challenge 2. **The rule the area cannot meet** (at least 3): every other known junction in the evidence is south or
east of the centre (the Glebe Way and Corkscrew Hill roundabouts and Kent Gate Way, all on route 1's side, the Coney Hill
Road junction 0.9 km east) or 1.4 km north (the learner's one-way system by Langley Park School for Girls). The north
side's roads are in the evidence as roads (Station Road and Red Lodge Road with its mini-roundabout, Wickham Court Road,
Rose Walk), not as junctions; the mini-roundabout (3) is the one the second source's list names, recorded with Red Lodge
Road. Route 1 has 3 of 8; the owner's exception (`../ROUTE_TEMPLATE_RULES.md` section 3) covers route 2.

**Overlap** (rule 3): 51% of 3.0 km on confirmed or likely roads (Rose Walk 0.46 km, Station Road 0.46, Red Lodge Road
0.30, Wickham Court Road 0.29). Not named in the evidence: Hawes Lane (0.61 km), The Avenue (0.42), The Drive (0.28)
and Pickhurst Rise (0.14), the residential loop that gives the right turn, the emerging left and a pull-up with room.

**The two routes together**: route 1 leaves Rose Walk north on to Glebe Way and goes east and south (the Glebe Way
roundabout, Addington Road, Corkscrew Hill); route 2 leaves it south on to Wickham Court Road and goes north (Station
Road, Red Lodge Road, The Avenue, Hawes Lane). They share Rose Walk and the Glebe Way lights (route 1 turns right there,
route 2 goes straight on). 16 different scenarios.

### Checker

`node tools/centres/check_route.mjs west-wickham-london-2`: 3.0 km, 51% on confirmed or likely roads, spacing met (the
closest are the pull-up and move-off pair and then 318 m); 1 of 8 at known junctions (above); not on the route: a
roundabout (route 1 has it).

### Choices

- **Leaving.** Down Rose Walk to Wickham Court Road, as every listed route does; route 1 leaves the other way. The
  Glebe Way lights are 290 m up Wickham Court Road, too close to the first challenge to be one themselves, so the
  challenge is the signal crossing 110 m past them on Station Road, with the decision before it on Station Road just
  past the lights.
- **The mini-roundabout.** Red Lodge Road and The Avenue, 0.2 km past the station lights: right on to The Avenue, the
  car from The Avenue turning right across the car's way.
- **The residential loop** (The Avenue, The Drive, Pickhurst Rise) turns the route back south with a right turn into a
  side road and an emerging left on to Red Lodge Road, 20 m short of the mini-roundabout, so the hazard comes over it.
- **The pull-up.** Hawes Lane, 30 m past The Mead: the scene parks cars only on the far side of Hawes Lane, and none
  opposite the place for 20 m either way, so the cyclist has room to pass (2.5 m centre to centre with the car pulled
  0.6 m in).
- **The way back.** Hawes Lane, right into Rose Walk, and straight across Glebe Way into Rose Walk by the centre: the
  crossroads is the last challenge, and the drive ends in Rose Walk where it began.
- **Left out.** The station lights themselves (Station Road, Red Lodge Road, Beckenham Road and Ravenswood Crescent; 330
  m from the crossing and 180 m from the mini-roundabout, driven through), Ravenswood Crescent, Manor Park Road and the
  High Street to the Wickham Road roundabout (a longer western loop), and the Langley Park one-way system.

### Found on the map

- **Hawes Lane's parked cars** are all on its far side from the car (southbound); the left kerb is clear its length.
- **Pickhurst Rise and Rays Road** meet Red Lodge Road as a staggered crossroads 20 m short of the mini-roundabout:
  both mouths are kept quiet with the emerging left and the mini-roundabout.
- No map fixes were needed (no `osm-patches.json`).

### Drives

`ROUTES=west-wickham-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all six pass (as authored, the
plan clear of parked cars, the drive without traffic, patterns 4 and 14, Skip ahead; 212 s), first time: a pass with no
faults, every pause as depicted, nothing hit, nothing off the road, no red light run.

## Route 3: Bourne Way and Prestons Road (scene `west-wickham-london-route-3`, 5.7 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out along Rose Walk, right on to Glebe Way, the second exit at the
Glebe Way roundabout and on to Croydon Road over its signal crossing, left up Coney Hill Road and right into Bourne Way,
straight ahead at the Station Hill mini-roundabout, Station Hill, left on to Warren Road and right into Prestons Road
(pulling up and moving off), right out on to Croydon Road, back by Glebe Way into the Glebe Way roundabout and
along Glebe Way, left at the Glebe Way lights into Wickham Court Road and left into Rose Walk. Departure 51.374389,
-0.010992 (Rose Walk, as route 1); return 51.373592, -0.012084, on Rose Walk 110 m south of it.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: Glebe Way roundabout, second exit towards Croydon Road | 51.371429, -0.001885 | A black car coming round from Addington Road, on the right | Interior mirror, no signal yet; look right, give way; look right again, go |
| 2 | Croydon Road, the signal crossing by Kingsway | 51.369899, 0.001048 | Red; a pedestrian crossing from the left | Interior mirror, slow down, wait at the line; check both ways, go on green |
| 3 | Station Hill mini-roundabout from Bourne Way, straight ahead | 51.375838, 0.010379 | A green car coming up Larkfield Close from the right, over into Station Approach | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Warren Road, right into Prestons Road | 51.374277, 0.014240 | A white car coming along Warren Road towards the car | Mirrors, signal right, position; wait; look into Prestons Road, go |
| 5 | Pull up on Prestons Road | 51.372174, 0.012886 | The junction behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | 51.372174, 0.012886 | A grey car coming down Prestons Road from behind | Mirror and blind spot, wait; again, go |
| 7 | Prestons Road, right at its end on to Croydon Road | 51.369622, 0.009911 | A red car coming along Croydon Road from the left, in the lane the car turns into | Mirrors, signal right; look left, give way; look left and right, go |
| 8 | Glebe Way at the Glebe Way lights, left into Wickham Court Road | 51.375731, -0.014413 | Red, then green | Mirrors, signal left, slow down; wait; look, go |

New examiner sentences: "When you're ready, drive on, turn right at the end of the road, and at the roundabout take
the second exit, please." and "At the mini-roundabout, go straight ahead, please." (voice clips:
`node tools/voice/make_voice.mjs`).

**Different from routes 1 and 2**: east, on Croydon Road, Coney Hill Road, Bourne Way, Station Hill, Warren Road and
Prestons Road, which neither drives. Shared: the way out to Glebe Way and Glebe Way east (route 1, which pulls up on
it); the Glebe Way roundabout, where route 1 takes the third exit into Addington Road and route 3 the second, and comes
back into it from Croydon Road (route 1 does not); the Glebe Way lights, met from Glebe Way and left into Wickham Court Road
(route 1 turns right out of Wickham Court Road, route 2 goes straight across from it). **The mix**: a roundabout (1), a
signal crossing (2), a mini-roundabout (3), a right turn across oncoming traffic (4), the pull-up and move-off (5, 6),
emerging right (7) and traffic lights (8). No emerging left: routes 1 and 2 have it.

**Known junctions** (2 of 8, by the checker): the Glebe Way roundabout (1) and the Glebe Way lights (8). **Overlap**:
77% of 5.7 km on likely roads (Glebe Way, Croydon Road, Addington Road, Coney Hill Road, Wickham Court Road and Rose
Walk). Not named in the lists: Bourne Way (the lists' Bourne Way is in Hayes, further east), Station Hill, Warren Road
and Prestons Road. Map: `content/sources/pass2/west-wickham-london/west-wickham-london-route-3.png`. Evidence: the sources
above; routepov, fskdriving and YouTube not searched again this pass.

### Checker

`node tools/centres/check_route.mjs west-wickham-london-3`: passes (5.7 km, 77% on likely roads, 2 of 8 at known
junctions, spacing met); not in the mix: emerging left, as above.

### Choices

- **Why this loop.** The east side beyond the Glebe Way roundabout, which routes 1 and 2 leave out: Croydon Road towards
  Hayes (on the lists) and the estate roads north of it.
- **The second exit, not the first.** The first exit, Addington Road north, was tried first: its mouth is too narrow in
  the scene between the kerb's corner and the splitter island's bollard (the line passes 1.5 m from the bollard), and
  in traffic the car touched one or the other. The route goes round by Croydon Road and Coney Hill Road instead.
- **Bourne Way from Coney Hill Road.** Coney Hill Road ends on Addington Road 10 m short of Bourne Way: the car turns
  right and right again, driven, not a challenge.
- **Driven, not challenges.** The right turn into Station Hill and the turn on to Warren Road (under 300 m from the
  mini-roundabout and the right turn), and the Glebe Way roundabout coming back.

### Found on the map

- **The scene** is 2.5 km square, from a fresh download round the centre (`HOW_WE_BUILT_IT.md`); no map fixes.
- **Coming back into the Glebe Way roundabout from Addington Road** the planned line ran over the splitter island's
  bollard, with the kerb too close to move it clear (moved, it ran on to the kerb): the route comes back by Croydon
  Road and Glebe Way into the roundabout from the south-east instead.
- **The line** is pulled in to the kerb on Prestons Road for the pull-up; the grey car passing moves out round the car.

### Drives

`ROUTES=west-wickham-london-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring
rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip
ahead). Earlier runs failed: the car touched the splitter islands' bollards at the Glebe Way roundabout, leaving it on to
Addington Road north and coming into it from Addington Road south, and its line ran on to the pavement there when moved
clear; the route now uses the other arms, as above.

## Route 4: South Eden Park Road and High Street (scene `west-wickham-london-route-4`, 4.4 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out along Rose Walk and left on to Glebe Way, right at the Glebe
Way lights into Station Road, ahead at the West Wickham station lights on to Beckenham Road, South Eden Park Road (pulling
up and moving off past St David's Close), the first exit at the South Eden Park Road roundabout on to Monks Orchard
Road, left at the Wickham Road lights, ahead at the Wickham Road roundabout, High Street over its signal crossing by
Surrey Road, straight on at the Glebe Way lights and right into Rose Walk. Departure 51.374389, -0.010992 (Rose Walk,
as routes 1 and 3); return 51.374416, -0.010915, where it began.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre: Rose Walk, left on to Glebe Way | 51.374873, -0.010554 | A pedestrian crossing Glebe Way where the car turns in | Mirrors, signal left; wait; look right and left, left mirror, go |
| 2 | Glebe Way at the Glebe Way lights, right into Station Road | 51.375748, -0.014552 | Green; a blue car coming along High Street the other way, going ahead | Mirrors, signal right, position; wait in the junction; look into Station Road, go |
| 3 | Station Road at the West Wickham station lights, ahead on to Beckenham Road | 51.379545, -0.014414 | Red, then green | Interior mirror, slow down, no signal; wait; look, go |
| 4 | Pull up on South Eden Park Road, past St David's Close | 51.383404, -0.019787 | The side road behind | Choose the straight clear of the side road, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | 51.383404, -0.019787 | A cyclist coming along South Eden Park Road from behind | Mirror and blind spot, wait; again, go |
| 6 | South Eden Park Road roundabout, first exit on to Monks Orchard Road | 51.386233, -0.023656 | A black car coming round from South Eden Park Road north, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | High Street, the signal crossing by Surrey Road | 51.377255, -0.021747 | Red; a pedestrian crossing from the left | Interior mirror, slow down, wait at the line; check both ways, go on green |
| 8 | High Street at the Glebe Way lights, straight on to Glebe Way | 51.375808, -0.014814 | Red, then green | Interior mirror, slow down; wait; look both ways, go |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning in, wait for the person crossing the road the car turns into (1).

New examiner sentence: "At the traffic lights, go straight ahead, please." (voice clip:
`node tools/voice/make_voice.mjs`).

**Different from routes 1 to 3**: north-west, on Beckenham Road, South Eden Park Road (on the lists), Monks Orchard
Road, Wickham Road and High Street, which none drives. Shared: Rose Walk out, here left on to Glebe Way (routes 1 and 3
turn right); the Glebe Way lights, met from Glebe Way turning right and from High Street going straight on (route 1
turns right out of Wickham Court Road, route 2 goes straight across from it, route 3 turns left from Glebe Way); Station
Road north (route 2, which turns right at the station lights into Red Lodge Road, where route 4 goes ahead).
**The mix**: emerging left (1), traffic lights (2, 3, 8), a right turn across oncoming traffic (2, at the lights), the
pull-up and move-off (4, 5), a roundabout (6) and a signal crossing (7). No mini-roundabout and no emerging right:
routes 2 and 3 have both.

**Known junctions** (2 of 8, by the checker): the Glebe Way lights (2, 8). **Overlap**: 62% of 4.4 km on likely roads
(South Eden Park Road, High Street, Glebe Way, Station Road, Rose Walk). Not named in the lists: Beckenham Road,
Monks Orchard Road and Wickham Road. Map: `content/sources/pass2/west-wickham-london/west-wickham-london-route-4.png`.
Evidence: the sources above; routepov, fskdriving and YouTube not searched again this pass.

### Checker

`node tools/centres/check_route.mjs west-wickham-london-4`: passes (4.4 km, 62% on likely roads, 2 of 8 at known
junctions, spacing met); not in the mix: mini-roundabout and emerging right, as above.

### Choices

- **Why this loop.** The west and north-west: South Eden Park Road and High Street are on the lists and on none of
  routes 1 to 3.
- **Through the Glebe Way lights both ways.** The Station Road arm of the lights has no stop line in the scene (it is
  driven through), so the loop leaves through the lights from Glebe Way and comes back through them from High Street.
- **Driven, not challenges.** The Station Road signal crossing (route 2's), the Wickham Road lights and roundabout,
  and the High Street crossings nearer the Glebe Way lights (under 300 m apart).
- **Left out.** The Langley Park one-way system on Hawksbrook Lane (the lists' known junction): at the north edge of
  any scene that also holds the Glebe Way lights.

### Found on the map

- **The scene** is 1.8 km square, from route 3's download; no map fixes.
- **The lights from High Street**: the car stops 7.6 m short of the stop line's point taken from the map; the pause is
  put where it stops.
- **Leaving the Wickham Road roundabout on to High Street** the planned line passed 1.6 m from the splitter island's
  bollard and the car touched it in every drive: kept 0.6 m left of it (a `shift`).
- **The line** is pulled in to the kerb on South Eden Park Road for the pull-up; the cyclist moves out round the car.

### Drives

`ROUTES=west-wickham-london-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring
rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip
ahead). Earlier runs failed: the drive stood for good at the Glebe Way lights from High Street (the pause was 2 m past
where the car stops) and touched the bollard leaving the Wickham Road roundabout; each is fixed as above.

## Open items

- The Corkscrew Hill roundabout's exit is narrow between the kerb and the splitter bollard (about 0.7 m each side of
  the car).
- Where tests start and finish at the centre (Rose Walk or the parade's service road); the address on gov.uk's centre
  finder.
- A first-hand source for the test roads (the learner's account names only the Langley Park one-way system).
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked (camera angles are first choices); then staging and the owner's
  drive.
