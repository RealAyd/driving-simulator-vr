# Upton decision routes

Two "Decisions only" practice routes from the Upton (Wirral) test centre on Arrowe Park Road, Upton, CH49 0UF (DVSA's
centre data as quoted on passrates.uk, and drivingtesttips.biz's centre page, checked 17 November 2026; gov.uk's
centre finder could not be reached from this machine). Two routes per centre (the owner's decision, 8 December 2026),
each carrying the whole mix where the area has it (`../ROUTE_TEMPLATE_RULES.md` sections 4 and 5). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/upton-evidence.json`, November 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** In OpenStreetMap the centre is a building ("Driving Test Centre", way 236784217) on the west
side of Arrowe Park Road (A551, 40 mph), reached by a 48 m service road (way 888517464) that runs west off Arrowe Park
Road beside it. The service road is not a normal road in the map: it was added to the scene by its id. The route
starts on it 44 m in, facing Arrowe Park Road, leaves left (as every listed route does), and comes back from Leeswood
Road, opposite, with a right turn on to Arrowe Park Road and a left turn into the service road, the drive ending at
its west end (the car stops 12 m short, east of the start). *To confirm: where tests start and finish at the centre.*

**Evidence.** Every road and junction in the evidence file is *likely*: the route lists (intensivelessons.co.uk and
drivingtesttips.biz, the same lists, counted once) reproduce DVSA's old published routes, which all leave left on to
Arrowe Park Road, so they fit the current site; one Wirral instructor's blog (2010 to 2011) names the Sainsbury's
roundabout and "a busy roundabout between Greasby and Upton" from pupils' Upton tests.

## The Greasby Road roundabout and Leeswood Road (scene `upton-route-1`, 3.0 km)

Out of the test centre, left on to Arrowe Park Road, second exit at the Upton roundabout on to the Upton Bypass, fourth
exit at the Greasby Road roundabout into Old Greasby Road, right at the Arrowe Park Road lights, back down Arrowe Park
Road, first exit at the Upton roundabout on to Upton Road, right at the Houghton Road lights, Houghton Road, third exit
at the small Leeswood Road roundabout, Leeswood Road (pulling up and moving off), right on to Arrowe Park Road and left
into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Arrowe Park Road | A orange car coming up Arrowe Park Road from the right | Look right, signal left, give way; look right and left, go |
| 2 | Greasby Road roundabout, fourth exit into Old Greasby Road (from the Upton Bypass) | A black car coming round from Old Greasby Road, from the right, on its way out to Greasby Road | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Old Greasby Road at the Arrowe Park Road and Ford Road lights, right over the crossing on to Arrowe Park Road | Green; a pedestrian still on the crossing over Arrowe Park Road, in the car's lane | Mirrors, signal right; look, give way; check the crossing again, go |
| 4 | The Upton roundabout by Sainsbury's, first exit on to Upton Road (from Arrowe Park Road) | A brown car coming round from the Upton Bypass, from the right, past the Upton Road exit | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Upton Road at the Houghton Road and Salacre Lane lights, right into Houghton Road | Green; a blue car coming along Upton Road the other way, going ahead | Mirrors, signal right, position; wait in the junction; look into Houghton Road, go |
| 6 | Pull up on Leeswood Road, between Big Meadow Road and Northbrook Way | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past, on into Northbrook Way | Mirror and blind spot, wait; again, go |
| 8 | Leeswood Road, right on to Arrowe Park Road | A grey car coming down Arrowe Park Road from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix** (rule 4): traffic lights (3, 5), a large roundabout (2, 4), emerging left (1) and right (8), a right turn
across oncoming traffic (5, and 3 across the crossing), a pedestrian crossing (3) and the pull-up and move-off pair (6,
7). **No mini-roundabout**: OpenStreetMap has none within 1.4 km of the centre (the nearest, Carr Bridge Road / New Hey
Road, is 1.6 km east, beyond a route that leaves west). The nearest kind is the small Leeswood Road roundabout
(Houghton Road / New Hey Road / Leeswood Road, a ring about 15 m across), which the route drives through, third exit,
180 m after the Houghton Road lights: too close for both to be challenges (the spacing rule), and the lights carry the
right turn across oncoming traffic, which the route needs more.

**Known junctions** (5 of 8): the test centre's way out (1) and, at 25 m from it, the end of Leeswood Road (8); the
Greasby Road roundabout, the instructor's "roundabout between Greasby and Upton" (2); the Arrowe Park Road / Ford Road /
Moreton Road / Old Greasby Road lights, on the listed routes (3); the Upton roundabout by Sainsbury's, the instructor's
"Sainsbury's roundabout" (4). The Upton roundabout is also driven through at the start (second exit), 160 m from the
way out, too close to be a challenge there.

**Overlap** (rule 3): 2.1 km of 3.0 km (69%) on likely roads (Arrowe Park Road, the Upton Bypass, Upton Road, Old
Greasby Road). Not named in the evidence: Leeswood Road (0.44 km), Houghton Road (0.18 km), the service road and the
roundabouts' rings.

## Checker (route 1)

`node tools/centres/check_route.mjs upton-1`: passes (3.0 km, 69% on likely roads, 5 of 8 at known junctions, spacing
met; not on the route: a mini-roundabout, above).

## Choices (route 1)

- **Why this route.** Out the way the listed routes go (left, then the Upton roundabout on to the Upton Bypass, as
  their route 7), the two roundabouts the instructor names, the Arrowe Park Road lights the lists use, then back east
  along Upton Road for a right turn at lights and a quiet residential street (Leeswood Road) for the pull-up, ending
  with a right turn out on to the 40 mph Arrowe Park Road opposite the centre.
- **The Upton roundabout twice.** Passed at the start (south entry to the bypass, second exit) and as challenge 4 (north
  entry to Upton Road, first exit): the two use different quarters of the ring, so no point is shared.
- **The pull-up** is on Leeswood Road midway between Big Meadow Road (opposite) and Northbrook Way (on the left), 10 m clear of
  each: between Kiln Road and Big Meadow Road there is a side road on each side, with no 10 m clear of both. So the move-off
  is 253 m before the direction for challenge 8, less than the usual 300 m. The cars parked along Leeswood Road are all on
  the far kerb.
- **Left out.** Ford Road and Salacre Lane (listed; a loop through them, considered first, could not keep the pull-up 300 m from
  the challenges either side), Greasby Road and Frankby Road further west (listed; a longer route beyond the scene), the A5027 north to
  Moreton.

## Found on the map (route 1)

- **The test centre's service road** (way 888517464) is added to the scene by its id; it is only 48 m long, so the
  way back enters it from the east and ends at its west end, the car stopping 12 m short (9 m east of the start).
- **Houghton Road's entry to the Leeswood Road roundabout** is narrow: a car parked at the west kerb 20 m short of it
  (1.7 m from the planned line otherwise), then a splitter island with a bollard on its nose, the entry lane beside it
  about 2.5 m wide. The line is kept 0.65 m right past the parked car, then 0.8 m left past the bollard (in the first
  drives the car touched it).
- **The roundabout's Leeswood Road exit** swings north and then sharply west into a lane about 3 m wide between a
  splitter bollard and the kerb: in the first drives the car cut the inside corner on to the pavement. The line is
  kept 1.6 m right round the corner, then 1.4 m left past the bollard and 0.8 m right again along the lane (`shifts`).
- **The Upton roundabout's Arrowe Park Road entry** is a one-way curve joining the ring at its north-east, next to the
  Upton Road exit: the first exit is a short sweep, and the brown car coming round from the bypass crosses both.
- No map fixes were needed (no `osm-patches.json`).

## Drives (route 1)

`ROUTES=upton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`. The first run failed all four drives on the
Leeswood Road roundabout (the car on the pavement at its exit, then touching the splitter bollards at its Houghton Road
entry and Leeswood Road exit); fixed by the shifts above. After them all six pass (as authored, the plan clear of parked cars, the drive
without traffic, patterns 4 and 14, Skip ahead; 408 s): a pass with no faults, every pause as depicted, nothing hit,
nothing off the road. The closest scripted road user is the blue car passing the car waiting at the Houghton Road
lights (3.09 m); the longest stand is 12 s at the pull-up, waiting for the cyclist.


## Ford Road and Upton Road (route 2, scene `upton-route-2`, 2.8 km)

Out of the test centre left on to Arrowe Park Road, ahead through the Upton roundabout, the signal crossing on Arrowe
Park Road by Sullivan Avenue, right at the Ford Road lights, Ford Road east (pulling up and moving off), right at the
Upton Road lights on to the A5027, back south-west along Upton Road, ahead at the Houghton Road and Salacre Lane lights,
the first exit at the Upton roundabout on to Arrowe Park Road, and right into the test centre's way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Arrowe Park Road | A blue van coming up Arrowe Park Road from the right | Look right, signal left, give way; look right and left, go |
| 2 | Arrowe Park Road, the signal crossing by Sullivan Avenue | Red; a pedestrian crossing from the right into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 3 | Arrowe Park Road at the Ford Road lights, right into Ford Road | Green; a grey car coming down Moreton Road, going ahead | Mirrors, signal right, position; wait in the junction; look into Ford Road, go |
| 4 | Pull up on Ford Road, between Church Road and Hannay Close | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past, on along Ford Road | Mirror and blind spot, wait; again, go |
| 6 | Ford Road, right at the lights on to Upton Road (traffic lights, emerging right, across the dual carriageway) | Red | Mirrors, signal right, stop at the line; on green, look both ways, go |
| 7 | Upton Road at the Salacre Lane and Houghton Road lights, ahead | Red | Interior mirror, slow down, stop; on green, look across, go |
| 8 | The Upton roundabout, first exit on to Arrowe Park Road (from Upton Road) | A black car coming round from Arrowe Park Road, from the right, on its way to the Upton Bypass | Mirrors, signal left; look right, give way; look right again, go |

**The mix** (rule 4): traffic lights (3, 6, 7), a large roundabout (8), emerging left (1) and right (6), a right turn
across oncoming traffic (3), a pedestrian crossing (2) and the pull-up and move-off pair (4, 5). **No mini-roundabout**,
as route 1 (none within 1.4 km on roads a route can join up).

**Different from route 1.** Route 1 goes west (the Upton Bypass, the Greasby Road roundabout, Old Greasby Road) and
comes back by Houghton Road and Leeswood Road; route 2 goes north and east (Arrowe Park Road north, Ford Road, the
A5027) and comes back along Upton Road. They share the way out (left, then the Upton roundabout) and Arrowe Park Road
between the roundabout and the centre. No challenge is repeated: route 2's way out has a van from the right (route 1:
an orange car); at the Ford Road lights route 1 comes out of Old Greasby Road and turns right on to Arrowe Park Road,
route 2 comes up Arrowe Park Road and turns right into Ford Road; at the Upton roundabout route 1 comes in from Arrowe
Park Road (north) to Upton Road, route 2 from Upton Road to Arrowe Park Road (south); at the Houghton Road lights route 1
turns right, route 2 goes ahead.

**Known junctions** (rule 3): 3 of 8, the checker's count: the test centre's way out (1), the Arrowe Park Road / Ford
Road / Moreton Road / Old Greasby Road lights (3) and the Upton roundabout, the instructor's "Sainsbury's roundabout"
(8). The other two known junctions (the Greasby Road roundabout and Leeswood Road) are route 1's; the evidence names
no junction on Ford Road or the A5027.

**Overlap** (rule 3): 93% of 2.8 km on likely roads (Upton Road 1.00 km, Ford Road 0.83, Arrowe Park Road 0.75). Not
named: the service road and the roundabout's ring.

### Checker (route 2)

`node tools/centres/check_route.mjs upton-2`: passes (2.8 km, 93% on likely roads, 3 of 8 at known junctions, spacing
met; mini-roundabout not on the route, as above).

### Choices (route 2)

- **Why this route.** The way out is fixed (left, as every listed route); from the Upton roundabout route 2 goes on
  north instead of west, so it meets Arrowe Park Road's crossing and the Ford Road lights from the south, then Ford Road
  (a list road) to the A5027 and Upton Road (both list roads) back to the roundabout.
- **Considered first and dropped.** South, right out of the centre to the Arrowe Brook Road lights: Brookdale Avenue
  does not go through (two dead ends in the map), so a loop back means Greasby, beyond the test area's reach in one
  scene. Salacre Lane, Shortfield Road and Shortfield Way: too short between the Ford Road lights and Upton Road to
  space eight challenges 300 m apart.
- **The pull-up** is on Ford Road 60 m past the last car parked on the far kerb and 40 m short of the next, so the
  cyclist passes the car with room.
- **The A5027 lights** are a crossroads with Manor Drive across a dual carriageway: the car crosses the north-east
  half and turns into the south-west half, all on one set of lights, held green together (`lightsAll`).

### Found on the map (route 2)

- **Ford Road east of Hannay Close** is narrow, with cars parked along both kerbs: with traffic (pattern 4 and 14) a
  car coming the other way met the car face to face there, and one waited in the A5027 junction's middle. Ford Road and
  the junction are kept clear of background traffic from the move-off until the car is on Upton Road (`quietUntil`).
- **The Houghton Road lights' crossing** stands 7 m before the junction's own stop line: the car stops before the
  crossing.
- No map fixes were needed (no `osm-patches.json`).

### Drives (route 2)

`ROUTES=upton-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way clear
of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead).

## Open items

- The Leeswood Road roundabout's exit lane is narrow: the line has about 1.4 m to the kerb and the bollard.
- Where tests start and finish at the centre; the address on gov.uk's centre finder.
- A second first-hand source to confirm any road; the instructor blog is from 2010 to 2011.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
