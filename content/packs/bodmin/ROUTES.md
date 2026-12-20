# Bodmin decision routes

Four "Decisions only" practice routes from the Bodmin test centre at Units 32 - 36, Walker Lines Offices, Beatrice Road,
Bodmin, PL31 1RD (gov.uk's find-driving-test-centre service, checked 5 December 2026; the centre has not moved or closed
since). Two routes per centre (the owner's decision, 8 December 2026), each carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from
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

## Route 3: Lostwithiel Road and Beacon Road (scene `bodmin-route-3`, 4.6 km)

Built 20 December 2026 (`../ROUTE34_BUILD_BRIEF.md`). Out of the test centre right on to Beatrice Road, left into
Normandy Way and south to its end, right on to Carminow Road and along Respryn Road, left at its end on to Lostwithiel
Road, all the way round the small roundabout at Halgavor Park (third exit) and back north up Lostwithiel Road, ahead at
the College Lane mini-roundabout, left into Beacon Road, west and north along it, pulling up and moving off north of
Bosvenna View, up Crinnick's Hill, right at its end on to St Nicholas Street, then down St Nicholas Street and
Lostwithiel Road and left into Normandy Way, finishing on it short of Omaha Road.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre, right on to Beatrice Road | 50.459793, -4.705854 | An orange car coming up Beatrice Road from the right | Look right and left, signal right, give way; look right and left, go |
| 2 | Normandy Way, right at its end on to Carminow Road | 50.456709, -4.704353 | A red car coming along Carminow Road from Respryn Road, on the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Respryn Road, left at its end on to Lostwithiel Road | 50.459535, -4.710287 | A blue car coming down Lostwithiel Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | The Halgavor Park roundabout, third exit back up Lostwithiel Road | 50.455777, -4.708548 | A black car coming round from Halgavor Park, on the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | The College Lane mini-roundabout, ahead on Lostwithiel Road | 50.461216, -4.711930 | A green car coming down Lostwithiel Road, round into College Lane | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Pull up on Beacon Road, north of Bosvenna View | 50.466690, -4.720557 | The junction behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | 50.466690, -4.720557 | A cyclist coming up Beacon Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 8 | Crinnick's Hill, right at its end on to St Nicholas Street | 50.469990, -4.718768 | A white car coming up St Nicholas Street from the right, on to Turf Street | Mirrors, signal right; look right, give way; look right and left, go |

New examiner sentences: none; every direction is one recorded for other routes ("At the roundabout, take the third
exit, please.", "At the mini-roundabout, follow the road ahead, please.").

**Different from routes 1 and 2.** Its main road is Lostwithiel Road (34 of the 38 recorded tests on routepov), which
neither earlier route drives, with Respryn Road, Beacon Road and Crinnick's Hill, also new. Shared: the way out and
Beatrice Road (the only way out); Normandy Way south as route 2, but route 2 turns left at its end and route 3 right;
St Nicholas Street, driven south here after the last challenge, with no decision on it. Mix: lights, a crossing and a
right turn across traffic are not on it (route 1 has the Priory Road crossing, routes 2 and 4 the right turns, route 4
the Westheath Avenue crossing). Map: `content/sources/pass2/bodmin/bodmin-route-3.png`.

## Route 4: Fore Street and Westheath Avenue (scene `bodmin-route-4`, 6.4 km)

Built 20 December 2026. Out of the test centre right on to Beatrice Road, right into Normandy Way and west to its end,
right on to Lostwithiel Road, ahead up St Nicholas Street and Turf Street, left into Fore Street (one way), Lower Bore
Street, pulling up and moving off on Higher Bore Street, St Leonards and through the two Dunmere Road mini-roundabouts on
to Westheath Avenue, the signal crossing, Vivian Road, Queen's Crescent and St Mary's Road, right into Rock Lane, Barn
Lane and Beacon Road, Harleigh Road, right at its end on to St Nicholas Street, then Lostwithiel Road and Normandy Way.

| # | Challenge | Where (lat, lon) | Road users | Right answer |
|---|---|---|---|---|
| 1 | Leaving the test centre, right on to Beatrice Road | 50.459793, -4.705851 | An orange car coming up Beatrice Road from the right | Look right and left, signal right, give way; look right and left, go |
| 2 | Normandy Way, right at its end on to Lostwithiel Road | 50.462230, -4.712657 | A blue car coming down Lostwithiel Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Turf Street, left into Fore Street | 50.470473, -4.718366 | A pedestrian crossing the mouth of Fore Street | Mirrors, signal left; look left, give way; look left, go |
| 4 | Pull up on Higher Bore Street | 50.471308, -4.729070 | The side roads behind | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | 50.471308, -4.729070 | A cyclist coming along Higher Bore Street from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | Westheath Avenue, the signal crossing | 50.469272, -4.735229 | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 7 | St Mary's Road, right into Rock Lane | 50.467122, -4.734856 | A white car coming down St Mary's Road towards the car | Mirrors, signal, position; wait; look into Rock Lane, go |
| 8 | Harleigh Road, right at its end on to St Nicholas Street | 50.466413, -4.716980 | A red car coming up St Nicholas Street from the right | Mirrors, signal right; look right, give way; look right and left, go |

New examiner sentences: none.

**Different from routes 1 to 3.** West of the town centre, where no other route goes: Fore Street, Higher Bore Street and
St Leonards (each on 25 of the 38 recorded tests), Westheath Avenue, St Mary's Road, Rock Lane and Barn Lane. Shared:
the way out; Normandy Way west as route 1, but route 1 turns off into Omaha Road and route 4 goes on to Lostwithiel
Road; Lostwithiel Road and St Nicholas Street (out north, back south after the last challenge, as route 3's way back);
Beacon Road, driven south here with no decision on it, where route 3 drives it north and pulls up. The Dunmere Road
mini-roundabouts are 150 m from the crossing, too close for both to be challenges: the crossing was chosen (lights are
on no other route but route 1). Mix: a roundabout, a mini-roundabout and emerging left are not on it (routes 1 to 3 have
them). Map: `content/sources/pass2/bodmin/bodmin-route-4.png`.

**Evidence for routes 3 and 4 (searched 20 December 2026).**
- routepov.com/centres/bodmin: 38 GPS traces of real tests from Walker Lines (5.2 to 18 miles, updated October 2026).
  The roads they use most: Lostwithiel Road 34, Beatrice Road 28, Normandy Way 26, Higher Bore Street 25, St Leonards
  25, Carminow Cross 24, Dennison Road 24, St Nicholas Street 22. The route pages load their traces by script and were
  not read.
- fskdriving.co.uk/test-routes/bodmin: no such page.
- YouTube test-route videos for Bodmin: not searched this pass.

## Checker

`node tools/centres/check_route.mjs bodmin-1`: passes (5.2 km, 96% on likely roads, 6 of 8 at known junctions, spacing
met; mini-roundabout not on the route, as above). `node tools/centres/check_route.mjs bodmin-2`: passes (5.2 km, 96%,
5 of 8, spacing met; lights and a crossing not on it, as above). `bodmin-3`: passes (4.6 km, 91%, 2 of 8 at known
junctions, spacing met). `bodmin-4`: passes (6.4 km, 90%, 2 of 8, spacing met).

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

## Open items

- Where tests start and finish at Walker Lines.
- A second first-hand source (instructor video, learner account) for the Walker Lines site; every route list found
  predates the move.
- Fourteen names from the old lists were not placed (Priors Barn Road, Berrycombe Hill, Bugle Road, Luxulyan Road and
  others); none is on this route.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
