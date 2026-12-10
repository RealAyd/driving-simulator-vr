# Chadderton decision routes

Two "Decisions only" practice routes from the Chadderton test centre at 9 Broadgate, Broadway Business Park,
Chadderton, Oldham OL9 9XA (gov.uk's Find a driving test centre, searched for OL9 9XA on 10 December 2026: car and ADI
part 3 tests). Two routes per centre (the owner's decision, 8 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/chadderton-evidence.json`, December 2026. Practice routes, not confirmed
test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**The address.** Pass 1 noted pages giving OL9 0HX as well as OL9 9XA. OL9 0HX comes only from passrates.uk's location
line (a point about 3 km north-east, towards Oldham); the same pages give OL9 9XA as the address. gov.uk, Drive
Johnson's, drivingtesttips.biz, intensivelessons.co.uk and Total Drive all give 9 Broadgate, OL9 9XA. Not moved.

**Start and finish.** gov.uk's map pin is the OL9 9XA postcode point, on a unit 25 m west of Broadgate. OpenStreetMap has
the centre itself ("Chadderton Test Centre", DVSA, node 13321618148, mapped November 2025) about 210 m further
south-south-east, on the west side of Broadgate, with its car park and a one-way loop in and out off Broadgate (way
167003769). Both routes start on that loop and finish on the aisle round the car park (way 167003770); both are named
"Driving Test Centre" in `osm-patches.json`. *Which building, and where tests wait to leave, are to confirm.*

**Evidence.** No free route lists exist for Chadderton (intensivelessons.co.uk's route page has none; the only lists
found are a paid pack, not used). The evidence is two school publishers' general naming and a generated guide:
drivingtesttips.biz's centre guide (dual carriageways such as the A663, multi-lane roundabouts, mini-roundabouts in
residential streets), Drive Johnson's article on Oldham's test routes (Broadway's junctions, Chadderton Way's
roundabouts, Rochdale Road, Lees Road) and its Chadderton tip (watch for drivers jumping the lights at crossroads), and
passrates.uk's generated guide (the A669 and the A627). Broadway (the A663) is confirmed; Broadgate, the centre's only
way in and out, is recorded as likely from the address. 2 confirmed and 6 likely roads, 5 likely junctions (Broadway's
lights, by our reading of "Broadway's junctions").

## Route 1: Lydia Becker Way and Broadway (scene `chadderton-route-1`, 5.6 km)

North: left out of the test centre on to Broadgate, north to its bend at Grimshaw Lane, right towards Foxdenton Lane,
Foxdenton Lane to Lydia Becker Way, right into Cavalier Square and round its loop, right out on to Lydia Becker Way, ahead
at the Lydia Becker Way roundabout, Lydia Becker Way to the Broadway lights, right on to Broadway (the A663), south
through the Canon Dolan Way, Eaves Lane and Foxdenton Lane, Whitegate Lane and Gorse Street lights to junction 21, right
on to Broadgate, ahead at the Broadgate roundabout, north up Broadgate and left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the way out, left on to Broadgate | A white car coming up Broadgate from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Broadgate, north of the business park | None close | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | A cyclist coming up Broadgate from behind, past the car | Mirror and blind spot, wait; again, go |
| 4 | The end of Broadgate, right towards Foxdenton Lane, across traffic coming round the bend from Grimshaw Lane | A silver car coming round the bend towards the car | Mirrors, signal right; wait; look both ways, go |
| 5 | The end of Cavalier Square, right on to Lydia Becker Way | A blue car coming along Lydia Becker Way from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Lydia Becker Way, the signal crossing at the Broadway lights | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 7 | Broadway, the signal crossing at the Eaves Lane and Foxdenton Lane lights (a crossroads) | Red; a pedestrian crossing Broadway from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 8 | The Broadgate roundabout from junction 21, ahead on Broadgate | A black car coming round from Gateway Crescent, on the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix** (rule 4): traffic lights with a pedestrian crossing (6, 7), a large roundabout (8), emerging left (1)
and right (5), a right turn across oncoming traffic (4) and the pull-up and move-off pair (2, 3). No mini-roundabout:
route 2 has it (the Eaves Lane mini-roundabout); none lies on route 1's roads.

**Known junctions** (rule 3): 2 of 8, the Lydia Becker Way lights (6) and the Eaves Lane and Foxdenton Lane lights (7).
Not met, and not to be met here: the evidence names no junction at all, only "Broadway's junctions" in general, so the
known junctions are Broadway's lights by our reading (junction 21, Whitegate Lane, Eaves Lane and Foxdenton Lane, Lydia
Becker Way). Route 1 drives through all four; Whitegate Lane is 290 m from Eaves Lane and junction 21 290 m from the
Broadgate roundabout, so spacing (rule 4) leaves two of them as challenges. Published by the owner's rule for a route
the area cannot bring to 3 known junctions.

**Overlap** (rule 3): 60% of 5.6 km on confirmed or likely roads (Broadgate 1.74 km, Broadway 1.65 km). Not named by
any source: Lydia Becker Way (0.94 km), Cavalier Square (0.47 km), Foxdenton Lane (0.41 km), Grimshaw Lane, the
centre's loop and the junction 21 link.

### Checker

`node tools/centres/check_route.mjs chadderton-1`: 5.6 km, 60% on confirmed or likely roads, spacing met; reports two
rules: 2 of 8 at known junctions (above) and no mini-roundabout (route 2 has it).

### Choices

- **Why this route.** Broadway is the one road the evidence confirms, and it starts at junction 21, 400 m from the
  centre: route 1 takes its whole length between Lydia Becker Way and junction 21 southbound, through five sets of
  lights, after a loop north by Broadgate and Lydia Becker Way that gives the junctions Broadway lacks.
- **Leaving.** The centre's loop meets Broadgate on its west side; turning left goes north.
- **The bend at Grimshaw Lane.** Broadgate and Grimshaw Lane west are the main road there (the map puts the give way on
  the arm towards Foxdenton Lane), so turning right towards Foxdenton Lane is a right turn off a bending main road,
  across the traffic coming round the bend.
- **Cavalier Square** is a loop with one way in, off Lydia Becker Way: in by a right turn, round, and out by the
  emerging right turn. Its mouth is 210 m from the Lydia Becker Way roundabout, so the roundabout is driven through,
  and route 1's roundabout challenge is the Broadgate roundabout on the way back.
- **The crossroads at Eaves Lane.** Drive Johnson's tip for Chadderton is about crossroads at lights, with drivers going
  through on amber and red: the first plan had a car crossing from Foxdenton Lane on its green while the car waited at
  red. The engine cannot stage it (holding the car's light red holds the whole set red, so the crossing car waited at
  its own red for good), so the challenge is the crossing over Broadway at those lights, and the tip is in the advice
  on green: check the crossing and the crossroads both ways before going.
- **The Broadgate roundabout.** The scene leaves out the M60 slip roads (motorways are not built), so from junction 21
  Broadgate is the first way off on the scene, straight ahead: the instruction is "go straight ahead" rather than an
  exit number.

### Found on the map

- **Thatch Leach**, a loop off Broadway, is drawn as one way that runs round and back on itself: the planner cannot
  come back out of it, so it could not give the emerging right turn on to Broadway.
- **Derwent Drive** and Mill Fold Gardens are not joined on the map (a path between them), so a loop from Lydia Becker
  Way to Broadway by them was dropped.
- **The Eaves Lane crossroads** is drawn as one-way pieces, and the link from Foxdenton Lane across Broadway into Eaves
  Lane is too short for the planner: the red car's path is laid along those pieces by hand.

### Drives

`CENTRE=chadderton ROUTES=chadderton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns
4 and 14, and with Skip ahead), 22 minutes. Without traffic: a pass with no faults, every pause as depicted, each road
user at its point, nothing hit, nothing off the road, no red light run; the cyclist passes 2.6 m from the car's middle.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the lamp column at the Lydia Becker Way lights, the Eaves Lane
challenge (a car crossing on its green cannot be staged), and junction 21 kept clear with traffic.

## Route 2: Whitegate Lane and Foxdenton Lane (scene `chadderton-route-2`, 4.6 km)

South and east, where route 1 goes north and comes back from the south: right out of the test centre on to Broadgate,
ahead at the Broadgate roundabout (the second exit), east to junction 21, left on to Broadway (the A663), north through
the Gorse Street lights, right at the Whitegate Lane lights, along Whitegate Lane, left at the Eaves Lane mini-roundabout,
north-west up Eaves Lane to the Broadway lights, across into Foxdenton Lane, north-west along Foxdenton Lane (pulling up
and moving off), left at Lydia Becker Way on to Foxdenton Lane west, Grimshaw Lane, left into Broadgate, south down
Broadgate and right into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the way out, right on to Broadgate | A white car coming up Broadgate from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | The Broadgate roundabout from Broadgate north, second exit, ahead towards junction 21 | A black car coming round from junction 21, on the right, off into Gateway Crescent | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Whitegate Lane at the Eaves Lane and Thompson Lane mini-roundabout, left into Eaves Lane | A yellow car coming along Thompson Lane, on the right, round into Eaves Lane | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Eaves Lane, the signal crossing at the Broadway lights | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 5 | Pull up on Foxdenton Lane | None close | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | A cyclist coming along Foxdenton Lane from behind, past the car | Mirror and blind spot, wait; again, go |
| 7 | The end of Foxdenton Lane, left at Lydia Becker Way on to Foxdenton Lane west | A blue car coming down Lydia Becker Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Broadgate, right into the test centre | A silver car coming up Broadgate towards the car | Mirrors, signal right; wait; look into the way in, go |

**The mix** (rule 4), all of it: traffic lights with a pedestrian crossing (4), a large roundabout (2) and a
mini-roundabout (3), emerging left (7) and right (1), a right turn across oncoming traffic (8) and the pull-up and
move-off pair (5, 6).

**Different from route 1.** It leaves the other way (right, south), and no challenge is repeated: the Broadgate
roundabout is taken from its other arm (from Broadgate north towards junction 21, with traffic from junction 21), the
Eaves Lane lights from Eaves Lane (the crossing over Eaves Lane, where route 1 has the crossing over Broadway), and
Foxdenton Lane is driven its whole length, where route 1 drives only its west end, the other way. Both routes share
Broadgate and the stretch of Broadway between junction 21 and Whitegate Lane (route 1 southbound, route 2
northbound), the roads every route from the centre needs.

**Known junctions** (rule 3): 1 of 8, the Eaves Lane and Foxdenton Lane lights (4). Not met, as for route 1: the
evidence names Broadway's junctions only in general. Route 2 drives through junction 21 and the Whitegate Lane lights
too; Whitegate Lane is 180 m from the mini-roundabout, which no other route has, so it is driven through.

**Overlap** (rule 3): 52% of 4.6 km on confirmed or likely roads (Broadgate 1.78 km, Broadway 0.65 km). Not named by
any source: Foxdenton Lane (1.40 km), Eaves Lane (0.32 km), Whitegate Lane (0.19 km), Grimshaw Lane and the centre's
loop.

### Checker

`node tools/centres/check_route.mjs chadderton-2`: 4.6 km, 52% on confirmed or likely roads, spacing met, the whole mix;
reports one rule: 1 of 8 at known junctions (above).

### Choices

- **Leaving right.** The way out meets Broadgate 20 m north of the way in; the route turns right out of it and drives
  past the way in, south to the roundabout.
- **The right turn back in.** Coming down Broadgate the car passes the way out before the way in, and the stretch
  between them is the one the route leaves along. The car waits to turn just north of the way out (engine limit: a stop
  on a stretch the route drives twice can land on the other pass), with the way in 25 m ahead.
- **The pull-up** is on Foxdenton Lane north-west of the Broadway lights: no side roads along this stretch, 20 mph,
  and room for the cyclist to pass. Pulling up on Broadway (40 mph, dual carriageway in stretches) was not considered.
- **The emerging left** is at the end of Foxdenton Lane's east arm, which the map has give way to Lydia Becker Way and
  Foxdenton Lane west, the main road.

### Drives

`CENTRE=chadderton ROUTES=chadderton-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`:
6 of 6 pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns
4 and 14, and with Skip ahead), 13 minutes. Without traffic: a pass with no faults, every pause as depicted, each road
user at its point, nothing hit, nothing off the road, no red light run; the cyclist passes 2.6 m from the car's middle.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the turn into the way in at the end, and the Whitegate Lane lights,
Broadway by Gorse Street and the Eaves Lane crossroads kept clear with traffic.

## Sentences needing a voice clip

"At the roundabout, go straight ahead, please." (route 1, challenge 8). Every other instruction is already said by
another route.
