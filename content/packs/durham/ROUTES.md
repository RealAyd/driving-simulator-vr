# Durham decision routes

Two Scenarios practice routes from the Durham test centre at 1st Floor Enna House, Whitfield Court Industrial
Estate, St Johns Rd, Meadowfield, DH7 8XL (gov.uk's find-driving-test-centre service, checked 5 December 2026; the
centre has not moved or closed since). Two routes per centre (the owner's decision, 8 December 2026), the whole mix
across them. Built from OpenStreetMap data and the published evidence in `content/sources/pass2/durham-evidence.json`,
December 2026. Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The
format: `../ROUTE_FORMAT.md`.

**Start and finish.** The postcode's centroid is 2 m from the position we were given, beside Whitfield Court, the
estate's own road (service way 96238267) off St. John's Road; the centre's building is not named on the map. Whitfield
Court was added to the scene by its id and keeps its own name. Both routes start on it 70 m from St. John's Road,
facing out. Route 1 turns right, comes back by Browney Lane and finishes on St. John's Road 80 m past the Browney Lane
junction, about 250 m short of Whitfield Court: the route planner always runs a route on 80 m past its last junction,
and a turn into Whitfield Court passes the start point again. Route 2 turns left, comes back down St. John's Road from
the north and turns into Whitfield Court, finishing 10 m short of where it began, in the other lane (each of its
points near the start is placed in the lane it belongs to, so neither end is mistaken for the other). *To confirm: where tests start and finish (the
estate's car park, or the kerb on St. John's Road).*

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz,
routes 1 to 13; intensivelessons.co.uk copies it word for word). All its lists start and end at the old centre in
Durham city (off Hallgarth Street), which the centre left for Meadowfield in about 2010. By the rules they are used for
roads further out from the old site only, which the Meadowfield, Brandon and Langley Moor roads are, and never for how
a route leaves and returns: that is from the map. Nothing first-hand was found.

## Route 1: Langley Moor and Brandon (scene `durham-route-1`, 6.4 km)

Out of Whitfield Court right on to St. John's Road, north to its end, right on to the A690 through Meadowfield to
Langley Moor (High Street), ahead over the signal crossing by Black Road, left into Sleetburn Lane, left on to Brandon
Lane, over Black Road and west along Brandon Lane through Brandon, pulling up and moving off between Church Square and
Carr Avenue, left at the end of Brandon Lane down to Sawmill Lane, along Sawmill Lane, left on to the A690, right into
Browney Lane, and left into St. John's Road towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right out of Whitfield Court on to St. John's Road | An orange car coming up St. John's Road from the left, in the lane the car joins | Look right and left, signal right, give way; look right and left, go |
| 2 | St. John's Road, right on to the A690 | A black car coming along the A690 from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | High Street, Langley Moor, the signal crossing by Black Road | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 4 | Pull up on Brandon Lane, between Church Square and Carr Avenue | The junctions behind and ahead | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming along Brandon Lane from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | Brandon Lane, left at its end towards Sawmill Lane | A grey car coming down Pit Lane from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Sawmill Lane, left on to the A690 | A blue car coming along the A690 from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | The A690, right into Browney Lane | A white car coming along the A690 towards the car; the crossing before the turn at green | Mirrors, signal right, position; wait in the road; look into Browney Lane, go |

**The mix** (rule 4): traffic lights (the crossing's at 3), emerging right (1, 2) and left (6, 7), a right turn across
oncoming traffic (8), a pedestrian crossing (3) and the pull-up and move-off pair (4, 5).
**No roundabout and no mini-roundabout**: the area lacks both in reach. No mini-roundabout is mapped in the 4 km
square round the centre. Three roundabouts are, none of them on a loop of this length: Stone Bridge on the A690, 2.4 km
north; the roundabout where Browney Lane meets the A167, 1.8 km south-east, at the far end of Browney Lane; and Cock o'
the North on the A167, 1.4 km east across the railway and the river, which only the A167 reaches. From the Browney Lane
roundabout the way on is the A167 (a 60 and 70 mph dual carriageway) north by Neville's Cross and back down the A690
through Stone Bridge, over 10 km; the way back is Browney Lane again, 2 km of the same road each way. **No junction
traffic lights** either: the nearest are on the A167 at Lowes Barn Bank, 2.5 km north-east, so the lights are the
signal crossing's. Four emerging turns carry the give way work a roundabout would: two right, two left, each with the
hazard from a different side or on a different kind of road.

**Known junctions** (rule 3): the checker counts 3 of 8: the A690 / Black Road junction in Langley Moor (3: the
crossing is 20 m from it), the A690 / Sawmill Lane junction (7) and the A690 / Browney Lane junction (8). Also on the
route, driven: the Black Road / Brandon Lane junction and the Sawmill Lane junctions with Lowland Road and Grove Road.
Not used: the Stone Bridge roundabout, the A690 / Lowes Barn Bank junction, and the A167's lights and roundabouts, which
a second, longer route could take.

**Overlap** (rule 3): 78% of 6.4 km on likely roads (Brandon Lane 2.13 km, Browney Lane 0.85, Sawmill Lane 0.77, the
A690 1.28 as High Street and its unnamed stretches). Not named: St. John's Road (0.94 km, the centre's own road, which
the lists from the old site never reach), Whitfield Court, the road from the end of Brandon Lane to Sawmill Lane
(0.21 km) and Sleetburn Lane (0.13 km).

**Spacing** (rule 2): 300 m or more between challenges (the closest are 7 and 8, 304 m), the pull-up and move-off pair
apart.

### Checker

`node tools/centres/check_route.mjs durham-1`: passes (6.4 km, 78% on likely roads, 3 of 8 at known junctions, spacing
met; roundabout and mini-roundabout not on the route, as above).

### Choices

- **Why this route.** St. John's Road is the centre's only way out, north to the A690 or south to Browney Lane. Going
  out north and back from the south uses both ends once. Between them the lists' roads make one loop: the A690 through
  Langley Moor, Brandon Lane the length of Brandon, Sawmill Lane back down to the A690, and Browney Lane.
- **Two right turns out, two left.** Leaving Whitfield Court the hazard comes from the left, in the lane the car joins;
  at the A690 it comes from the right, in the lane the car crosses. At the end of Brandon Lane the car joins a minor
  road on a bend; at the end of Sawmill Lane it joins the A690 at a give way line.
- **The crossing.** Three signal crossings are on the A690 in the scene. The one in Langley Moor, by Black Road, is the
  challenge. The one 35 m before Browney Lane is held green for the right turn there, so the decision is the oncoming
  car. The third is between Browney Lane and the end of St. John's Road, a stretch the route does not drive.
- **The pull-up.** Brandon Lane between Church Square and Carr Avenue: a straight 30 mph stretch, about 110 m after Church
  Square and 100 m before Carr Avenue, with no cars parked at the kerb in the scene; the cyclist passes 2.9 m from the
  car's middle.
- **Left out.** Black Road and the Brandon estate roads the lists name (Grove Road, Lowland Road, Briar Avenue, Lime
  Park), the A690 north to Stone Bridge and Neville's Cross, and the A167.

### Found on the map

- **Whitfield Court** is the estate's road, a service way; added to the scene by its id.
- **The end of St. John's Road** on the A690 has no give way tag on the map; the challenge is authored as an emerging
  turn at the edge of the A690 all the same.
- **Brandon Lane crosses Black Road** by a short stretch the map names Whitwell Villas.
- **Brandon Lane's 40 mph stretch** (between Langley Moor and Brandon) is driven; the challenges are on its 30 mph
  parts.
- **The road from the end of Brandon Lane to Sawmill Lane** has no name on the map (tertiary way 39791066); the route
  calls it "towards Sawmill Lane", and the road to its right Pit Lane, as the map does.
- No map fixes were needed (no `osm-patches.json`).

### Drives

`ROUTES=durham-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), 10 minutes on a shared machine, on the engine at commit 0ba9fb2. Without traffic: a pass with no faults,
every pause as depicted (the car within 0.25 m of each pause point, each road user within 0.8 m of its point), nothing
hit, nothing off the road, no red light run, the closest scripted road user 2.8 m (the pedestrian, back on the kerb, as
the car goes over the crossing).

Nothing needed fixing after the first run (`HOW_WE_BUILT_IT.md` section 5).

## Route 2: the A167 and Stone Bridge (scene `durham-route-2`, 9.6 km)

Out of Whitfield Court left on to St. John's Road, south to Browney Lane, east along Browney Lane to the A167, the first
exit at the Browney Lane roundabout, north up the A167 dual carriageway, the first exit at the Cock o' the North
roundabout, on up the A167 (Douglas Gardens and Elvet Moor), left at the Lowes Barn Bank and Potters Bank lights, along
Lowes Barn Bank, the first exit at the Stone Bridge roundabout down the A690 (pulling up and moving off), through Langley
Moor and Meadowfield, left into St. John's Road and left into Whitfield Court, where the drive ends.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left out of Whitfield Court on to St. John's Road | An orange car coming down St. John's Road from the right, in the lane the car joins | Look right, signal left, give way; look right and left, go |
| 2 | The Browney Lane roundabout on the A167, first exit north | A black car coming round from the A167 south, from the right, going north | Mirrors, signal left; look right, give way; look right again, go |
| 3 | The Cock o' the North roundabout, first exit, on north up the A167 | A red car coming round from South Road, from the right, going north | Mirrors, signal left; look right, give way; look right again, go |
| 4 | The A167 at the Lowes Barn Bank lights, left into Lowes Barn Bank | Green; a pedestrian on the crossing in Lowes Barn Bank | Mirrors, signal left; wait for the pedestrian; check the crossing both ways, go |
| 5 | The Stone Bridge roundabout, first exit down the A690 | A blue car coming round from Broom Lane, from the right, signalling right for the A690 | Mirrors, signal left; look right, give way; look right again, go |
| 6 | Pull up on the A690 between Stone Bridge and Langley Moor | A cyclist behind | Choose a straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | St. John's Road, left into Whitfield Court (the test centre) | A pedestrian crossing the mouth of Whitfield Court | Mirrors, signal left; wait for the pedestrian; look into Whitfield Court, go |

**The mix** (rule 4): large roundabouts (2, 3, 5), traffic lights (4), emerging left (1), the pull-up and move-off pair
(6, 7), and two left turns with a pedestrian in the road turned into (4, 8). Not on this route, and on route 1: emerging
right, a right turn across oncoming traffic and a pedestrian crossing. **No mini-roundabout**: none is mapped in reach
(route 1's notes). Route 1 has no roundabout and no junction lights; route 2 brings both. The loop runs clockwise, so
its turns are left turns: the right turns are route 1's.

**Known junctions** (rule 3): 4 of 8. The Browney Lane / A167 roundabout (2), Cock o' the North (3), the A167 / Lowes
Barn Bank / Potters Bank lights (4) and the Stone Bridge roundabout (5, with the A690 / Lowes Barn Bank junction 40 m
before it). These are the ones route 1's notes left for a second, longer route.

**Overlap** (rule 3): 83% of 9.6 km on likely roads (Browney Lane 2.13 km, the A167 2.8 km, High Street 0.81, Lowes Barn
Bank 0.48, the A690). Not named: St. John's Road (1.41 km, out and back), Whitfield Court.

**The two routes together**: route 1 goes north-west (Langley Moor, Brandon Lane, Brandon, Sawmill Lane) and back by
Browney Lane's west end; route 2 goes east and north (Browney Lane's east end, the A167, Lowes Barn Bank, Stone Bridge)
and back down the A690. They share St. John's Road, and the A690 between St. John's Road and Langley Moor, which route 2
drives the other way, through route 1's crossing without a challenge there. 16 different scenarios.

### Checker

`node tools/centres/check_route.mjs durham-2`: passes (9.6 km, 83% on likely roads, 4 of 8 at known junctions, spacing
met; not on the route: mini-roundabout, emerging right, right turn, crossing, as above).

### Choices

- **Why this route.** The only ways from St. John's Road to anywhere else are the A690 (north-west of the railway) and
  Browney Lane (south-east, to the A167). Route 1 takes the A690 out; route 2 takes Browney Lane out to the A167, the
  only road across the river and the railway short of Neville's Cross, and comes back by Lowes Barn Bank, Stone Bridge
  and the A690.
- **Clockwise.** At the Browney Lane roundabout, the way on to the ring from Browney Lane and the way off north to the
  A167 meet at one point; the other way round, the route would drive out along the A690 as route 1 does. Clockwise, the
  first exit north is planned cleanly.
- **The pull-up.** On the A690 (40 mph) about 400 m south of Stone Bridge: straight, with no junction and no cars parked
  in the scene; the cyclist passes 2.5 m from the car's middle.
- **The way back.** Through Langley Moor and Meadowfield on the A690, left into St. John's Road and left into Whitfield
  Court, where the drive ends, 10 m short of where it began, in the other lane. (The planner runs a route 80 m past its
  last turn: a turn into Whitfield Court is the last.)
- **Left out.** The A167 north of the lights (Neville's Cross, Potters Bank), Broom Lane, and the crossing in Langley Moor
  (route 1's challenge 3; driven the other way here, without a challenge).

### Found on the map

- **Short unnamed links**: the A690 through Langley Moor and the A167 at its roundabouts are split into short ways, some
  under 40 m with no name, and the route planner does not take a short unnamed way (it reads one as a slip or a stub).
  Thirteen are named in `osm-patches.json` (the A690's and A167's by their road numbers, the two links between Browney
  Lane and its roundabout as Browney Lane); their street plates read so.
- **Three roundabouts of three sizes**: Browney Lane's is small (a ring about 15 m across) on a dual carriageway;
  Cock o' the North is drawn as its separate ring ways, with South Road; Stone Bridge is small, with three arms (the
  A690 north and south and Broom Lane), Lowes Barn Bank joining the A690's arm 40 m out. Its splitter islands' bollards
  came within reach of the car's side on the planned line, on the way on from Lowes Barn Bank and the way off down the
  A690: the line is kept 0.6 m and 0.35 m left past them (`shifts`), 1.95 m and 1.55 m from the line; kept further left
  leaving, the car's middle went over the kerb.

### Drives

`ROUTES=durham-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all six pass (as authored, the plan clear of
parked cars, the drive without traffic, patterns 4 and 14, Skip ahead), after the tuning in `HOW_WE_BUILT_IT.md`: a
pass with no faults, every pause as depicted, nothing hit, nothing off the road, no red light run.

## Open items

- Where tests start and finish at Whitfield Court.
- A first-hand source (instructor video, learner account) for the Meadowfield site; every list found predates the move.
- Seven road names in Ushaw Moor and Bearpark from the lists were not placed (the name search was refusing requests
  from this machine); they are 4 km away and not on this route.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
