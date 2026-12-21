# Tottenham decision routes

Two "Decisions only" practice routes from the Tottenham test centre at the Annex Building, Selby Centre, Selby Road,
N17 8JL (DVSA's opening bulletin of 2 December 2016, and DVSA's centre data as quoted in 2026; gov.uk not reachable
from the build machine, *to recheck*). Two routes per centre (the owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/tottenham-evidence.json`, November 2026 (route 2: December 2026). Practice routes, not confirmed test routes. How they
were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** Selby Road is a short cul-de-sac north off White Hart Lane, ending at the Selby Centre's gate.
The route starts on it by the gate, facing south, and comes back up it, finishing about 70 m short of the gate (the
planner will not end a route on the stretch it starts on). *To confirm: where tests start and finish within the Selby
Centre.*

**Evidence.** Thin. The only junction named first-hand is the Great Cambridge roundabout (A10 / A406, confirmed by two
learners' own accounts); the only roads named are Selby Road, the A10 Great Cambridge Road and the A406 North
Circular (likely, from one editorial page). No free source gives the residential streets, so they rest on the map.

## Route 1: the A10 and Wilbury Way (scene `tottenham-route-1`, 3.7 km)

Down Selby Road, right into Oak Avenue, right out of Weir Hall Road on to White Hart Lane, right at the lights on to
the A10 Great Cambridge Road (northbound), right at the Wilbury Way lights over the crossing into Wilbury Way (pulling
up and moving off), right into Weir Hall Road, ahead at the Amersham Avenue mini-roundabout, right at the Weir Hall
Avenue roundabout, ahead at the next roundabout, left out of Weir Hall Avenue on to the A10 (southbound), left at the
lights on to White Hart Lane, left at the Creighton Road mini-roundabout, and up Selby Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Selby Road, right into Oak Avenue | A blue car coming up Selby Road towards the centre | Mirrors, signal right, position; wait; look into Oak Avenue, go |
| 2 | Weir Hall Road, right on to White Hart Lane | A orange car coming along White Hart Lane from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | The A10 at the Wilbury Way lights, right over the crossing into Wilbury Way | Green; a pedestrian still on the crossing over the mouth of Wilbury Way, in the car's lane | Mirrors, signal right; look into Wilbury Way, give way; look again, go |
| 4 | Pull up on Wilbury Way, between Pentyre Avenue and Plowman Close, past the school bus stops | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past, on into Plowman Close | Mirror and blind spot, wait; again, go |
| 6 | Weir Hall Avenue roundabout, right (third exit) on to Weir Hall Avenue | A black car coming round from Weir Hall Road south, from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Weir Hall Avenue, left on to the A10 | A grey car coming down the A10's nearside lane from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Creighton Road mini-roundabout, left towards Selby Road | A green car coming along Creighton Road from the right, turning right round the mini-roundabout | Mirrors, signal left; look right, give way; look right again, go |

**The mix** (rule 4), all on this route: traffic lights (3), a roundabout (6; the nearest kind to a large one that the
engine drives as depicted, see below) and a mini-roundabout (8), emerging right (2) and left (7), a right turn across
oncoming traffic (1), a pedestrian crossing (3, the signal crossing at the Wilbury Way lights), and the pull-up and
move-off pair (4, 5). The right turn on to the A10 at the White Hart Lane lights (a dual carriageway crossed at the
lights) is driven without a challenge: it is under 300 m from challenge 2.

## Checker

`node tools/centres/check_route.mjs tottenham-1`: 3.7 km; 8 challenges, spacing met, nothing missing from the mix;
**two rules NOT MET, both ones the area cannot meet with a good route:**

- **On confirmed or likely roads: 37%** (rule 3 asks for more than half). The A10 Great Cambridge Road 1.2 km and
  Selby Road 0.17 km are the evidence's roads on the route; the rest (White Hart Lane 0.87 km, Weir Hall Road, Wilbury
  Way, Weir Hall Avenue, Oak Avenue) are named by no source. The evidence names only three roads, two of them trunk
  dual carriageways. Over half could be reached only by driving the A10 up and back (a weaker test, with the eight
  challenges squeezed into what is left) or by going round the Great Cambridge roundabout (below).
- **At known junctions: 0 of 8** (rule 3 asks for 3). The only known junction is the Great Cambridge roundabout, and
  it is left out (below). The owner's exception (`../ROUTE_TEMPLATE_RULES.md` section 3) covers this rule.

## Choices

- **The Great Cambridge roundabout left out.** It is the one place the evidence confirms, 1.1 km north of the centre.
  On the map it is a signal-controlled four-lane gyratory on trunk roads, with the A406 passing under it and slip
  roads and signals on the ring: in the scene a set of one-way roads with lights, as Morden's Rosehill roundabout was,
  not a give way roundabout. A challenge there would not drive as depicted. Not tried in a drive.
- **The A10 kept.** It is the evidence's road within reach, and teaches the most: a right turn across a dual
  carriageway at the White Hart Lane lights, the right-turn lane and the crossing at the Wilbury Way lights, and
  joining its nearside lane from Weir Hall Avenue.
- **The way out by Oak Avenue.** Selby Road meets White Hart Lane at a fork on a bend, where the way south is
  straight on; going out by Oak Avenue and Weir Hall Road gives a right turn across oncoming traffic on a quiet road
  first, then a proper emerging right turn on to White Hart Lane.
- **Left out.** The A406 (trunk, three lanes each way, 40 mph); the Bull Lane and Plowman Close mini-roundabouts and
  the zebras on Wilbury Way and Bull Lane (too close to the challenges round them for the 300 m spacing).

## Found on the map

- **Weir Hall Avenue's last stretch to the A10 is unnamed**, in two pieces, one 23 m long: the planner will not turn
  on to a short unnamed road. Named Weir Hall Avenue in `osm-patches.json`.
- **The turn from Oak Avenue into Weir Hall Road has a square corner** in the scene: the car's line is kept 1 m wide
  of it.
- **The Weir Hall Avenue roundabouts' arms have splitter islands with bollards on their noses**, leaving lanes about
  2.3 m wide beside them; the first drive touched three. The car's line is kept 0.5 to 1 m to the left past each.
- **Leaving the first roundabout west**, the exit's inside kerb corner and a bollard 6 m on (in the middle of Weir
  Hall Avenue) leave little room: the car cut the corner. Its line is kept 2 m in towards the island round the ring
  before the exit and 0.9 m to the left past the bollard, so it passes the corner 1.55 m off (from 0.98) and the
  bollard 1.15 m off (from 1.05).

## Drives

First drive without traffic (as authored): 16 of 16 pauses as depicted, a pass, but it touched the splitter bollards at
both roundabouts and crossed two kerb corners. The main session's full run (after the first shifts) failed all four
drives at the first roundabout's west exit (the corner, 9 samples), and pattern 4 had a background car face to face
with the car at the second roundabout's entry on Weir Hall Avenue (both waiting). Fixed with the exit shifts above, and
Weir Hall Avenue and the second roundabout's arms kept quiet from the first roundabout until the car is past
(`quietUntil` on challenge 6).

After the fixes, one drive without traffic: 16 of 16 pauses as depicted, passed with no faults, nothing off the road,
nothing hit, no red light run, closest scripted road user 2.9 m (the oncoming car at challenge 1), finished 11.4 m
short of the line's end. The drives with traffic and with Skip ahead are still to run
(`ROUTES=tottenham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`).

## Route 2: The Roundway and the High Road (scene `tottenham-route-2`, 4.0 km)

Down Selby Road, right at the Creighton Road mini-roundabout on to White Hart Lane, west over the signal crossing,
left at the lights on to the A10 Great Cambridge Road (southbound), ahead at the lights on to The Roundway (pulling up
and moving off short of Fryatt Road), over the signal crossing by Flexmere Road, left into All Hallows Road and left on
to Church Lane, right along Church Road, left into Brereton Road, left out of it on to the High Road, left into White
Hart Lane, left at the mini-roundabout into Creighton Road, over its zebra, and right at the Creighton Road
mini-roundabout back up Selby Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the Creighton Road mini-roundabout, right on to White Hart Lane | An orange car coming along White Hart Lane from the right, ahead into Creighton Road | Mirrors, signal right; look right, give way; look right again, go |
| 2 | White Hart Lane at the A10 lights, left over the crossing on to the A10 | Green; a pedestrian still on the crossing over the A10's southbound side, in the car's lane | Mirrors, signal left; look into the A10, give way; look again, go |
| 3 | Pull up on The Roundway, past the A10 lights, short of Fryatt Road | A cyclist behind | Choose the straight clear of the lights and Fryatt Road, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, into Fryatt Road | Mirror and blind spot, wait; again, go |
| 5 | The Roundway, the signal crossing by Flexmere Road | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 6 | Brereton Road, left on to the High Road | A grey car coming up the High Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Creighton Road, the zebra past the White Hart Lane mini-roundabout | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 8 | Creighton Road mini-roundabout, right towards Selby Road | A green car coming down White Hart Lane from the right, turning right round it | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: traffic lights (2, and 5), a mini-roundabout (1, 8), emerging left (6), a pedestrian crossing (5, 7) and
the pull-up and move-off pair (3, 4). **Not on this route: a roundabout, emerging right and a right turn across
oncoming traffic** (route 1 has all three: the Weir Hall Avenue roundabout, Weir Hall Road on to White Hart Lane, and
Selby Road into Oak Avenue). South and east of the centre none fits the loop: the only roundabouts are the small ones
on Risley Avenue and Waltheof Gardens, off it (and Wood Green's route uses them); Fryatt Road's end at The Roundway is
left in, left out; Church Lane's south end is one way.

**Two routes together**: route 1 goes west and north (the A10 north, Wilbury Way, Weir Hall Avenue), route 2 south
and east (the A10 south, The Roundway, Church Road, the High Road). They share Selby Road, the Creighton Road
mini-roundabout (route 1 turns left there from White Hart Lane; route 2 turns right from Selby Road and right from
Creighton Road) and White Hart Lane between it and the A10 lights. 16 different challenges.

### Checker

`node tools/centres/check_route.mjs tottenham-2`: 4.0 km; 8 challenges, spacing met; **two rules NOT MET, as for route
1, both ones the area cannot meet:**

- **On confirmed or likely roads: 12%** (Great Cambridge Road 0.26 km, Selby Road 0.17 km). The Roundway (0.78 km) is
  the A10 too (OpenStreetMap ref A10 east of the Great Cambridge Road lights), but the evidence names the A10 only as
  Great Cambridge Road, so the checker does not count it; with it, 31%. The evidence names three roads in all.
- **At known junctions: 0 of 8**: the only one, the Great Cambridge roundabout, is a signal-controlled gyratory the
  engine cannot drive as depicted (route 1's reasons). The owner's exception covers this rule.

### Found on the map

- **Beaufoy Road and Fryatt Road are closed to through traffic** (a gap between their pieces on the map, a modal
  filter), so neither links White Hart Lane with Church Road or The Roundway; Fryatt Road is entered from The Roundway
  only, and The Roundway has no right turn into it.
- **The way into All Hallows Road from The Roundway** is a narrow one-way slip: the car's line is kept 0.8 m to the
  outside of its bend (it crossed the kerb).
- **The corner from the High Road into White Hart Lane**: the car's line is kept 0.8 m out from it (it crossed the
  kerb).
- **The A10 lights at White Hart Lane** are one set with the crossings on the A10 southbound: the car turning left
  meets the crossing's stop line just after the turn, so the whole set is held green while challenge 2 is in hand.
- **Brereton Road meets the High Road 25 m short of a signal crossing**: held green while challenge 6 is in hand, so
  the grey car goes on past.

### Drives

`ROUTES=tottenham-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, the drive without traffic, traffic patterns 4 and 14, and Skip ahead with 4 skips). Without
traffic: a pass with no faults, 16 of 16 pauses as depicted, nothing hit, no red light run. Fixed on the way: the
cyclist passing the car pulled up (0.4 m: now 2.3 m out round it, and set going only as the car pulls in), the two
kerbs above, a red light just past the High Road junction (challenge 6 now held green to beyond it), a car coming out
of Brereton Road close to the car turning in (its mouth kept quiet from challenge 5), and a car waiting in the
mini-roundabout's north arm with Skip ahead (kept quiet from challenge 7). The last fix was checked with the Skip ahead
drive only; the drives with traffic passed just before it.

## Open items

- Route 2: whether tests use Church Road and the High Road by the stadium (no source names them).

- The address on gov.uk, and where tests start and finish within the Selby Centre.
- A first-hand source (instructor video, learner account) naming the residential roads round the centre.
- Whether the Great Cambridge roundabout can be driven as depicted, should the owner want the confirmed junction in.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
