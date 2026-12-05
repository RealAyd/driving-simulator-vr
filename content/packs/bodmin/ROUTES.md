# Bodmin decision route

One "Decisions only" practice route from the Bodmin test centre at Units 32 - 36, Walker Lines Offices, Beatrice Road,
Bodmin, PL31 1RD (gov.uk's find-driving-test-centre service, checked 5 December 2026; the centre has not moved or closed
since). One route per centre, carrying the whole mix (`../ROUTE_TEMPLATE_RULES.md` section 5). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bodmin-evidence.json`, December 2026. A practice
route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The postcode's centroid is the position we were given, 78 m from Beatrice Road. The centre's
building is not named on the map; the service road off Beatrice Road beside it (way 791283981) is taken as its way
out and keeps the map's (lack of a) name. The route starts on it 25 m from Beatrice Road, facing out, and turns right.
It comes back by Normandy Way from Carminow Road and finishes on Normandy Way 125 m short of Beatrice Road: the route
planner runs a route on past its last junction, and a turn back into the centre would pass the start point again.
*To confirm: where tests start and finish at Walker Lines (the bays outside, or the service road).*

**Evidence.** Every road and junction in the evidence file is *likely*. The route lists (intensivelessons.co.uk, and
drivingtesttips.biz with the same lists, counted once) all start and end at the old centre on Dennison Road, which
closed for roadworks in August 2016 (DVSA's bulletin). By the rules they count for roads further out only, never for
how a route leaves and returns. Leaving is from the one first-hand, post-move account found: a parent's question on
drivingtesttips.biz (2023) about turning right out of the test centre, down the hill and right again. By the map that is
right on to Beatrice Road, down to Normandy Way and right into it (our judgement), which is how this route leaves.

## Castle Canyke, Priory Road and Carminow Cross (scene `bodmin-route-1`, 5.2 km)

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

## Checker

`node tools/centres/check_route.mjs bodmin-1`: passes (5.2 km, 96% on likely roads, 6 of 8 at known junctions, spacing
met; mini-roundabout not on the route, as above).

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

## Open items

- Where tests start and finish at Walker Lines.
- A second first-hand source (instructor video, learner account) for the Walker Lines site; every route list found
  predates the move.
- Fourteen names from the old lists were not placed (Priors Barn Road, Berrycombe Hill, Bugle Road, Luxulyan Road and
  others); none is on this route.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
