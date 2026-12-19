# Bodmin decision routes

Four "Decisions only" practice routes from the Bodmin test centre at Units 32 - 36, Walker Lines Offices, Beatrice Road,
Bodmin, PL31 1RD (gov.uk's find-driving-test-centre service, checked 5 December 2026; the centre has not moved or closed
since). Four routes per centre (the owner's decisions, 8 and 11 December 2026), each carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bodmin-evidence.json`, December 2026. Practice
routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The postcode's centroid is the position we were given, 78 m from Beatrice Road. The centre's
building is not named on the map; the service road off Beatrice Road beside it (way 791283981) is taken as its way
out and keeps the map's (lack of a) name. Both routes start on it 25 m from Beatrice Road, facing out, and turn right.
Route 1 comes back by Normandy Way from Carminow Road and finishes on Normandy Way 125 m short of Beatrice Road: the route
planner runs a route on past its last junction, and a turn back into the centre would pass the start point again.
Route 2 comes back along Castle Canyke Road and right into Beatrice Road, finishing on it about 80 m short of the way in.
*To confirm: where tests start and finish at Walker Lines (the bays outside, or the service road).*

**Evidence.** Every road and junction in the evidence file is *likely*. The route lists (intensivelessons.co.uk, and
drivingtesttips.biz with the same lists, counted once) all start and end at the old centre on Dennison Road, which
closed for roadworks in August 2016 (DVSA's bulletin). By the rules they count for roads further out only, never for
how a route leaves and returns. Leaving is from the one first-hand, post-move account found: a parent's question on
drivingtesttips.biz (2023) about turning right out of the test centre, down the hill and right again. By the map that is
right on to Beatrice Road, down to Normandy Way and right into it (our judgement), which is how this route leaves.

## Route 1: Castle Canyke, Priory Road and Carminow Cross (scene `bodmin-route-1`, 5.2 km)

Out of the test centre right on to Beatrice Road, right into Normandy Way, right into Omaha Road, left at its end on to
Castle Canyke Road, north-west to its end, right on to St Nicholas Street, pulling up and moving off past St. Petroc's
Close, right at the Turf Street mini-roundabout on to Priory Road, ahead over the signal crossing, through the
Launceston Road and Gilbert Road roundabouts, on to the A38 at Tollgate House and south to Carminow Cross, right
(second exit) on to Carminow Road, and right into Normandy Way towards Beatrice Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right out on to Beatrice Road | An orange car coming down Beatrice Road from the left, in the lane the car joins | Look right and left, signal right, give way; look right and left, go |
| 2 | Omaha Road, left at its end on to Castle Canyke Road | A red car coming along Castle Canyke Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Castle Canyke Road, right at its end on to St Nicholas Street | A black car coming down St Nicholas Street from the right, on into Lostwithiel Road | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on St Nicholas Street, past St. Petroc's Close | The junction behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming up St Nicholas Street from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | Priory Road, the signal crossing past the Turf Street mini-roundabout | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 7 | Carminow Cross, second exit on to Carminow Road | A blue car coming round from Carminow Road, on the right, out to the A38 east | Mirrors, signal right; look right, give way; look right, go |
| 8 | Carminow Road, right into Normandy Way | A white car coming along Carminow Road towards the car | Mirrors, signal right, position; wait in the road; look into Normandy Way, go |

**The mix** (rule 4): traffic lights (the crossing's at 6), a large roundabout (7), emerging right (1, 3) and left (2),
a right turn across oncoming traffic (8), a pedestrian crossing (6) and the pull-up and move-off pair (4, 5).
**No mini-roundabout challenge.** The route drives the Turf Street mini-roundabout (a known junction, right on to
Priory Road), but it is 105 m before the signal crossing, too close for two challenges (rule 4 wants about 300 m), and
the crossing carries both the lights and the pedestrian crossing. The other minis in the scene are off any loop of this
length: Lostwithiel Road / College Lane (on the old lists' roads, but a dead end for a loop back north without
repeating Lostwithiel Road), two in the Helman Tor View estate, and one on a service road off Cooksland Road. Two
small roundabouts on Priory Road (Launceston Road and Gilbert Road, known junctions) are driven: a challenge there was
tried and dropped for the Omaha Road emerge, which the mix needed more (a second left emerge was otherwise missing).
**No junction traffic lights** in the scene: the only signals mapped are the crossing's on Priory Road.

**Known junctions** (rule 3): the checker counts 6 of 8: the test centre's way out (1), Omaha Road / Castle Canyke
Road (2), Castle Canyke Road / St Nicholas Street (3), the Turf Street mini-roundabout (6: the crossing's direction is
given 26 m past it), Carminow Cross (7) and Carminow Road / Normandy Way (8). Also on the route, driven: Beatrice Road /
Normandy Way, Normandy Way / Omaha Road, and the Launceston Road and Gilbert Road roundabouts. Not used: the Lostwithiel
Road / College Lane mini-roundabout.

**Overlap** (rule 3): 96% of 5.2 km on likely roads (Priory Road 1.41 km, Carminow Road 0.74, Normandy Way 0.63, the
A38 0.63 as its unnamed way, St Nicholas Street 0.56, Castle Canyke Road 0.54, Turf Street 0.15, Omaha Road 0.12). Not
named: the centre's service road and the A38's way into Carminow Cross from the north (recorded by way id).

**Spacing** (rule 2): 300 m or more between challenges (the closest are 6 after 5, 325 m), the pull-up and move-off
pair apart. Between 6 and 7 the route drives 2.1 km of Priory Road and the A38 with no challenge.

## Route 2: Carminow Cross and Priory Road (scene `bodmin-route-2`, 5.2 km)

Out of the test centre right on to Beatrice Road, Normandy Way, left out of it on to Carminow Road, first exit at
Carminow Cross on to the A38 north, Priory Road west through the Gilbert Road roundabout (ahead), the Launceston Road
roundabout and over the signal crossing, left at the Turf Street mini-roundabout on to Turf Street, St Nicholas Street,
Castle Canyke Road south-east (pulling up and moving off), and right into Beatrice Road towards the test centre.

**Route 1's loop the other way round.** Bodmin's roads near Walker Lines make one loop into town and back (route 1);
route 2 drives it anticlockwise, without Omaha Road, and its challenges are at other junctions or the same junctions
from other arms: emerging left on to Carminow Road (route 1 turns right off it), the first exit at Carminow Cross from
Carminow Road (route 1 comes in from the A38), the Gilbert Road roundabout, the Turf Street mini-roundabout as a
challenge (route 1 only drives it), the pull-up on Castle Canyke Road and a right turn into Beatrice Road. The roads
are largely route 1's. A loop on other roads (Lostwithiel Road, the Westheath estate, Launceston Road and the A30)
would rest on the old lists alone, which start at the closed Dennison Road centre, or run past 8 km. *For the owner to
confirm: whether a reversed loop counts as a second route here.*

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Beatrice Road | An orange car coming up Beatrice Road from the right | Mirrors, signal right, give way; look right and left, go |
| 2 | Emerging left out of Normandy Way on to Carminow Road | A red car coming along Carminow Road from the right | Mirrors, signal left; give way; look right and left, go |
| 3 | Carminow Cross, first exit on to the A38 north | A blue car coming round from the A30, on the right | Mirrors, signal left; give way; look right again, go |
| 4 | Gilbert Road roundabout, ahead on Priory Road | A black car coming round from Priory Road, off along Gilbert Road | Interior mirror, no signal; give way; look right again, go |
| 5 | Turf Street mini-roundabout, left on to Turf Street | A green car coming down Turf Street, on the right, across in front | Mirrors, signal left; give way; look right again, go |
| 6 | Pull up on Castle Canyke Road, south-east of St Nicholas Street | A cyclist behind | Choose the straight clear of the junction and the parked cars, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Castle Canyke Road, right into Beatrice Road | A white car coming along Castle Canyke Road towards the car | Mirrors, signal right, position; wait; check Beatrice Road, go |

**The mix** (rule 4): roundabouts (3, 4), the mini-roundabout route 1 lacks as a challenge (5), emerging left (2) and
right (1), a right turn across oncoming traffic (8), and the pull-up and move-off pair (6, 7). **Not on this route:
traffic lights and a pedestrian crossing.** The one set of signals in the scene is the crossing on Priory Road, 105 m
past the Turf Street mini-roundabout from route 1's side and 100 m before it from route 2's: too close to the
mini-roundabout for two challenges, and route 1 has it.

**Known junctions** (rule 3): 5 of 8 (the way out, 1; Carminow Road / Normandy Way, 2; Carminow Cross, 3; the Gilbert
Road roundabout, 4; the Turf Street mini-roundabout, 5). **Overlap**: 96% of 5.2 km on likely roads (Priory Road 1.42
km, Castle Canyke Road 1.02, Carminow Road 0.74, the A38 0.62, St Nicholas Street 0.55, Normandy Way 0.35).

## Checker

`node tools/centres/check_route.mjs bodmin-1`: passes (5.2 km, 96% on likely roads, 6 of 8 at known junctions, spacing
met; mini-roundabout not on the route, as above). `node tools/centres/check_route.mjs bodmin-2`: passes (5.2 km, 96%,
5 of 8, spacing met; lights and a crossing not on it, as above).

## Choices

- **Why this route.** The first-hand account has tests turning right out of the centre, down the hill and right
  again: Beatrice Road and Normandy Way. From there the old lists' roads make one loop north-west and back: Omaha Road
  and Castle Canyke Road into town, St Nicholas Street, Turf Street and Priory Road, out to the A38 and Carminow Cross,
  and back along Carminow Road to Normandy Way, the reverse of one old list's way in (Omaha Road, Normandy Way,
  Beatrice Road). No road is driven twice.
- **Two right turns out, one left.** Leaving the centre the hazard comes from the left, in the lane the car joins; at
  the end of Castle Canyke Road it comes from the right, in the lane the car crosses. At the end of Omaha Road the car
  turns left into the near lane of Castle Canyke Road with the red car coming from the right.
- **The roundabout.** Carminow Cross is the big A38 / A30 junction the old lists use. From the A38 the second exit,
  Carminow Road, is to the right of straight ahead, so the direction is the plain "second exit" and the answer is a
  right signal; the blue car comes round from Carminow Road over the roundabout's north side, across the car's way in,
  and out to the A38 east.
- **The crossing.** The one signal crossing in the scene, on Priory Road, 105 m past the Turf Street mini-roundabout.
- **The pull-up.** St Nicholas Street 95 m past St. Petroc's Close: a straight 30 mph stretch, no cars parked at the
  kerb in the scene; the cyclist passes 3.5 m from the car's middle.
- **The A38 at Tollgate House.** Priory Road meets the A38 at a shallow fork (Cooksland Road goes north). The car's
  way runs nearly straight on, so an "emerging" challenge there would not show a real turn; it is driven.
- **Left out.** The old town centre roads (Fore Street, the Bore Streets, Dennison Road), Lostwithiel Road, the
  Westheath and Boundary Road estates, Launceston Road and the A30, which a longer route could take.

## Found on the map

- **The centre's service road** (way 791283981) has no name on the map and keeps none.
- **The corner from Omaha Road on to Castle Canyke Road** is tight: the car is moved 1.3 m out from the kerb round it
  (a shift), or its inside wheels cross the pavement.
- **Splitter islands** on Priory Road at the Launceston Road and Gilbert Road roundabouts carry bollards: the car is
  kept to the left on each way in (0.6 m at Launceston Road, 1 m at Gilbert Road, where the car can wait at the line in traffic).
- **The A38 at Tollgate House** has no give way tagged on the map.
- No map fixes were needed (no `osm-patches.json`).

## Drives

`ROUTES=bodmin-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), about 6 minutes on a shared machine, on the engine at commit 927949b. Without traffic: a pass with no
faults, every pause as depicted (the car within 0.5 m of each pause point, each road user within 0.4 m of its point),
nothing hit, nothing off the road, no red light run, the closest scripted road user 3.4 m (the white car passing the
car waiting to turn right).

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the tight left corner from Omaha Road (a shift out from the kerb),
the splitter bollards into the two Priory Road roundabouts (shifts to the left), and a background car meeting the white
car at the end of Respryn Road (the white car now starts just past it).

`CENTRE=bodmin ROUTES=bodmin-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all six pass. Fixed on the way
(`HOW_WE_BUILT_IT.md`, route 2): the Gilbert Road splitter bollards and the corner into Normandy Way (shifts), the
cyclist and the white car kept clear of the parked cars on Castle Canyke Road, and the side road before Carminow Cross
kept quiet in traffic.

## Route 3: Dennison Road and Westheath (scene `bodmin-route-3`, 7.7 km)

West, on the roads routepov.com's 38 recorded tests from Walker Lines use most (s6: Lostwithiel Road 34, Beatrice Road
28, Normandy Way 26, Higher Bore Street 25, St Leonards 25, Dennison Road 24, St Nicholas Street 22): right out of the
test centre on to Beatrice Road, Normandy Way to its end, right on to Lostwithiel Road, St Nicholas Street and Turf
Street, ahead at the Turf Street mini-roundabout, Dennison Road west through the Berrycoombe Road mini-roundabout and
the signal crossing, Higher Bore Street, St Leonards and its two mini-roundabouts, Westheath Avenue over its signal
crossing, the Boundary Road mini-roundabouts, Westheath Road, left at its mini-roundabout on to St Mary's Road, pulling
up and moving off on St Mary's Road, back through the St Leonards mini-roundabouts, Barn Lane, Beacon Road, Crinnick's
Hill, St Nicholas Street south and Lostwithiel Road, and left into Normandy Way, finishing on it 160 m short of
Beatrice Road.

**Departure**: the way out off Beatrice Road, as the other routes (waiting at its edge at 50.459846, -4.705932).
**Return**: Normandy Way from Lostwithiel Road, ending at 50.460772, -4.708195.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Beatrice Road (50.459846, -4.705932) | A cyclist coming up Beatrice Road from the right | Look right, signal right, give way; look right and left, go | s4 (first-hand: right out); s6: Beatrice Road 28 of 38 |
| 2 | Emerging, right turn | The end of Normandy Way, on to Lostwithiel Road (50.462229, -4.712605) | A red car coming down Lostwithiel Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s6: Normandy Way 26, Lostwithiel Road 34 |
| 3 | Mini-roundabout, ahead | Turf Street at its mini-roundabout with Priory Road (50.471213, -4.717723) | A black car coming along Priory Road, on the right, round towards Tower Hill | Interior mirror, no signal; look right, give way; look right again, go | s1 (the Turf Street mini-roundabout) |
| 4 | Mini-roundabout, ahead | Dennison Road at Berrycoombe Road (50.472403, -4.721429) | A blue car coming down Berrycoombe Road, on the right, round and west | Interior mirror, no signal; look right, give way; look right again, go | s6: Dennison Road 24; s1: Berrycombe Road |
| 5 | Pedestrian crossing at the traffic lights | Westheath Avenue past St Marys Gardens (50.469272, -4.735230) | Red; a pedestrian crossing from the car's left | Interior mirror, slow down, stop; on green, check the crossing, go | s1: Westheath Avenue |
| 6 | Mini-roundabout, turn left | Westheath Road, left on to St Mary's Road (50.462381, -4.737574) | An orange car coming up Blowinghouse Lane, on the right, ahead up St Mary's Road | Mirrors, signal left; look right, give way; look right again, go | s1: Westheath Road, St Mary's Road |
| 7 | Pulling up on the left | St Mary's Road, between Trelawney Road and Rock Lane (50.466739, -4.735007) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s1: St Mary's Road |
| 8 | Moving off | St Mary's Road, from the kerb (50.466739, -4.735007) | A silver car coming up from behind | Mirror and blind spot, wait; again, go | s1: St Mary's Road |

**The mix** (rule 4): three mini-roundabouts (3, 4, 6; routes 1 and 2 have one between them), traffic lights with a
pedestrian crossing (5), emerging right (1, 2) and the pull-up and move-off pair (7, 8). Not on this route: a main
roundabout, emerging left and a right turn across oncoming traffic (routes 1, 2 and 4 have them). The St Leonards and
Boundary Road mini-roundabouts come in pairs 25 m apart, driven without a challenge: one direction would need a new
sentence ("at the first, then at the second"). The Dennison Road signal crossing is 140 m past challenge 4, too close
for a second challenge.

**Known junctions**: 2 of 8 (the way out, 1; the Turf Street mini-roundabout, 3). No source names a junction west of
the town centre; the roads there are s1's (before the move) and s6's (after). **Overlap**: 92% of 7.7 km on confirmed
or likely roads (St Nicholas Street 1.08 km both ways, St Mary's Road 0.91, Lostwithiel Road 0.87, Westheath Avenue
0.76, Dennison Road 0.72, Normandy Way 0.69, Barn Lane 0.67, Westheath Road 0.48). Not named by any source:
Crinnick's Hill (0.29 km, a bus stop in s1's list only).

**Different from routes 1 and 2**: everything west of St Nicholas Street is route 3's alone. Shared: Beatrice Road and
Normandy Way (the way out; route 3 goes on to Lostwithiel Road, which routes 1 and 2 only cross), St Nicholas Street
(route 1 north with its pull-up, route 2 south; route 3 both ways with no challenge on it) and the Turf Street
mini-roundabout (route 2 comes in from Priory Road and turns left with traffic from Turf Street; route 3 comes up Turf
Street and goes ahead with traffic from Priory Road).

### Checker

`node tools/centres/check_route.mjs bodmin-3`: 7.7 km, 92% on confirmed or likely roads, 2 of 8 at known junctions
(met), spacing met (closest pair 3 and 4, 340 m apart); note: no roundabout, emerging left or right turn (other routes
have them).

### Choices

- **Why this route.** s6 counts Higher Bore Street, St Leonards and Dennison Road on two-thirds of recorded tests, and no
  route went west. Lower Bore Street and Fore Street are one-way westbound, so the route goes out by Dennison Road and
  comes back by Barn Lane and Beacon Road (Beacon Road's east end is one-way westbound too, so Crinnick's Hill takes the
  car back to St Nicholas Street).
- **The pull-up** is on St Mary's Road 55 m past Trelawney Road and 50 m short of Rock Lane: Whitestone Road meets St
  Mary's Road further south, where a first choice of spot was. Lamp posts stand every 30 m along the kerb; no cars are
  parked there in the scene.
- **The Turf Street mini-roundabout from Turf Street**: Turf Street north is the road ahead (the first exit, 25 degrees
  left of straight); the black car comes from Priory Road, on the right, and round in front.

### Drives

`ROUTES=bodmin-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (19 December 2026). Fixed on the
way: the road users' paths planned clear of the cars parked at the kerbs; the red car on Lostwithiel Road ended before
the College Lane mini-roundabout (background traffic met it there); each road user set going about 150 m from where it
meets the car (the orange car at the Westheath Road mini-roundabout had 380 m to come, and the car stood waiting);
background traffic kept off Blowinghouse Lane's end and St Mary's Road, and off Dennison Road between the Turf Street
and Berrycoombe Road mini-roundabouts until the car is there (narrow, with cars parked along it).

### Examiner sentences

No new sentences; all are recorded: "When you're ready, drive out of the test centre and turn right, please.", "At the
end of the road, turn right, please.", "At the mini-roundabout, follow the road ahead, please.", "Follow the road ahead,
please.", "At the mini-roundabout, turn left, please.", "Pull up on the left at a convenient place, please.", "Move off
when you're ready, please."

## Route 4: Carminow Cross and Respryn Road (scene `bodmin-route-4`, 3.7 km)

South and east, on roads the other routes drive the other way or not at all: right out of the test centre on to
Beatrice Road, Normandy Way, Omaha Road, right at its end on to Castle Canyke Road, pulling up and moving off on Castle
Canyke Road, Carminow Road east, round Carminow Cross and back (the third exit), Carminow Road west, right at its end
on to Respryn Road, right at its end on to Lostwithiel Road, through the College Lane mini-roundabout, and right into
Normandy Way, finishing on it 90 m in.

**Departure**: the way out off Beatrice Road (50.459845, -4.705933). **Return**: Normandy Way from Lostwithiel Road,
ending at 50.461909, -4.711513.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The way out, right on to Beatrice Road (50.459845, -4.705933) | A white van coming down Beatrice Road from the left | Look both ways, signal right, give way; look right and left, go | s4; s6: Beatrice Road |
| 2 | Emerging, right turn | The end of Omaha Road, on to Castle Canyke Road (50.463004, -4.709584) | A red car coming along Castle Canyke Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s1 (Omaha Road / Castle Canyke Road) |
| 3 | Pulling up on the left | Castle Canyke Road, between Roman Drive and Beatrice Road (50.461079, -4.705308) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s1, s2: Castle Canyke Road |
| 4 | Moving off | Castle Canyke Road, from the kerb (50.461079, -4.705308) | A silver car coming along from behind | Mirror and blind spot, wait; again, go | s1, s2 |
| 5 | Roundabout, right turn (third exit) | Carminow Cross from Carminow Road, back along Carminow Road (50.459703, -4.695390) | A blue car coming round off the A30, on the right | Mirrors, signal right; look right, give way; look right again, go | s1 (Carminow Cross); s6: 24 of 38 |
| 6 | Emerging, right turn | The end of Carminow Road, on to Respryn Road (50.456550, -4.705117) | A green car coming along Respryn Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s1: Carminnow Road, Respryn Road |
| 7 | Emerging, right turn | The end of Respryn Road, on to Lostwithiel Road (50.459773, -4.710487) | A black car coming down Lostwithiel Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s1: Respryn Road; s6: Lostwithiel Road 34 |
| 8 | Right turn across oncoming traffic | Lostwithiel Road, right into Normandy Way (50.462053, -4.712619) | An orange car coming down Lostwithiel Road towards the car | Mirrors, signal right, position; wait; check Normandy Way, go | s6: Lostwithiel Road, Normandy Way |

**The mix** (rule 4): a main roundabout (5), emerging right (1, 2, 6, 7), a right turn across oncoming traffic (8) and
the pull-up and move-off pair (3, 4). Not on this route: lights, a pedestrian crossing, a mini-roundabout and emerging
left (routes 1 to 3 have them). The College Lane mini-roundabout is 110 m before challenge 8 and 180 m after 7: too
close for a challenge of its own, so it is driven.

**Known junctions**: the checker counts 4 of 8: the way out (1), Omaha Road / Castle Canyke Road (2), Carminow Cross
(5) and, for 6, Carminow Road / Normandy Way, 65 m from the end of Carminow Road where challenge 6 is. Strictly 3 of 8.
**Overlap**: 94% of 3.7 km (Castle Canyke Road 1.05 km, Carminow Road 0.93, Respryn Road 0.54, Normandy Way 0.50,
Lostwithiel Road 0.29).

**Short, and why.** Spacing (300 m between challenges) and the roads south of the centre leave room for one loop: west
of Lostwithiel Road and south of Respryn Road there is no way back without driving route 3's roads or the A30. At 3.7 km
it is the shortest Bodmin route; the eight decisions are spaced as the rules ask.

**Different from routes 1 to 3**: Castle Canyke Road south-east of Omaha Road is driven the other way by route 2 (its
pull-up is further north-west); route 4 turns right out of Omaha Road where route 1 turns left. Carminow Cross is
entered from Carminow Road as in route 2, but route 4 goes all the way round (route 2 takes the first exit); Carminow
Road is driven west as in route 1, which turns off at Normandy Way. Respryn Road and the College Lane mini-roundabout
are route 4's alone; Lostwithiel Road north of Respryn Road is route 3's road, there driven the other way with no
challenge.

### Checker

`node tools/centres/check_route.mjs bodmin-4`: 3.7 km, 94%, 4 of 8 at known junctions by the checker (3 strictly),
spacing met (closest pair 7 and 8, 305 m apart); note: no lights, mini-roundabout, emerging left or crossing.

### Choices

- **Carminow Cross, all the way round.** Its exits from Carminow Road, clockwise: the A38 north, the A38 and A30 east,
  then Carminow Road: the third. The blue car comes off the A30's way in and round to the A38 north, across the car's
  entry.
- **The pull-up** is on Castle Canyke Road 90 m past Roman Drive and 105 m short of Beatrice Road.
- **The right turn into Normandy Way** is 110 m past the College Lane mini-roundabout; the direction is given after it.

### Drives

`ROUTES=bodmin-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (19 December 2026). Fixed on the way: the stop at the
end of Respryn Road moved 23 m back (Respryn Road meets Lostwithiel Road at a shallow angle: the first stop was in
the black car's lane); the green car on Respryn Road set going as the car nears the line; background traffic kept off
the side road on Carminow Road on the way back (it queued there).

### Examiner sentences

No new sentences. "At the roundabout, take the third exit, please." (5) is used on other routes and recorded; "Take the
next road on the right, please." (8) likewise.

## Open items

- Where tests start and finish at Walker Lines.
- A second first-hand source (instructor video, learner account) for the Walker Lines site; every route list found
  predates the move.
- Fourteen names from the old lists were not placed (Priors Barn Road, Berrycombe Hill, Bugle Road, Luxulyan Road and
  others); none is on this route.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
