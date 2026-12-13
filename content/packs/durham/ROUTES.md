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

**More evidence (11 December 2026, for routes 3 and 4).** routepov.com's centre page (s3) counts the roads used by 30
GPS traces of real tests from Meadowfield: Browney Lane 29 of 30, St. John's Road 29, High Street 25, Whitfield Court
21, Grove Terrace 19, Neville's Cross Bank 19, Cock o' the North 15, Newcastle Road 12 (the traces themselves are closed
to automated reading by the site's robots file). FSK Driving has no Durham page. YouTube's search listing gave the
chapters of a recorded test (s4, Only Automatic Video Productions, "Durham Driving Test Route Friday 1238 REAL TIME
Full"): St Johns Road (0:13), A690 to Nevilles Cross Junction (3:10), Nevilles Cross Junction to Southfield Way (9:28),
Southfield Way to A690 (15:24), A690 to A177 (18:38), A177 to Elvet Hill Road (20:33), Elvet Hill Road (24:31), Potters
Bank to Lowes Barn Bank (25:44), Lowes Barn Bank to Stonebridge (29:31), Pull Over On the Right (30:12), Stonebridge back
to the Test Centre (31:37). steerclear's guide (s5) names the roundabouts most met: B6300 / A167 (the Browney Lane
roundabout), South Road / A167 (Cock o' the North) and Milburngate. Every video page answered this machine with
YouTube's bot check: chapters and titles only, nothing watched (other titles in s6). Now 13 confirmed roads and
junctions (`content/sources/pass2/durham-evidence.json`). Route maps for routes 3 and 4:
`content/sources/pass2/durham/durham-route-N.png`.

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

## Route 3: Neville's Cross and South Road (scene `durham-route-3`, 11.9 km)

North-east into the city by the roads s4's recorded test takes, and back from the south: right out of Whitfield Court on
to St. John's Road, the A690 north-east through Meadowfield, the second exit at the Stone Bridge roundabout, Neville's
Cross Bank, ahead at the Neville's Cross lights into Crossgate Peth, right at the Margery Lane lights, Margery Lane and
Quarry Heads Lane (pulling up and moving off), through the Quarryheads Lane roundabout, Quarryheads Lane, right on to
South Road (the A177), south to the Cock o' the North roundabout (first exit), the A167 south, round the Browney Lane
roundabout, west along Browney Lane, and right into St. John's Road.

**Departure**: Whitfield Court, as routes 1 and 2 (the car starts at 54.746746, -1.610001 and waits at the edge of St.
John's Road at 54.746727, -1.610869). **Return**: up St. John's Road from Browney Lane, ending at 54.743831, -1.613482,
about 300 m short of Whitfield Court, as route 1 does (from this side the planner will not turn into the short dead
end).

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | Whitfield Court, right on to St. John's Road (54.746727, -1.610869) | A white van coming down St. John's Road from the right, in the near lane | Mirrors, signal right; look right, give way; look right and left, go | s2; s3: St. John's Road 29 of 30; s4 0:13 |
| 2 | Roundabout, ahead (second exit) | The A690 at the Stone Bridge roundabout, on to Neville's Cross Bank (54.766962, -1.600261) | A black car coming down Neville's Cross Bank and round to Broom Lane, on the right | Interior mirror, no signal; look right, give way; look right again, go | s1, s4 (Stonebridge): confirmed |
| 3 | Pedestrian crossing at the traffic lights: Neville's Cross, ahead | Neville's Cross Bank at the Neville's Cross lights, into Crossgate Peth (54.771852, -1.594823) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, check the crossing, go | s4: A690 to Nevilles Cross Junction; s3: Neville's Cross Bank 19 of 30 |
| 4 | Pulling up on the left | Quarry Heads Lane, past Pimlico (54.769930, -1.580855) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Map only (Quarry Heads Lane is named by no source) |
| 5 | Moving off | Quarry Heads Lane, from the kerb (54.769930, -1.580855) | A silver car coming along from behind | Mirror and blind spot, wait; again, go | Map only |
| 6 | Emerging, right turn | Quarryheads Lane, right on to South Road (54.768731, -1.574264) | A blue car coming up South Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s4: A690 to A177 (our reading: the A177 reached this way); s5 |
| 7 | Roundabout, first exit | South Road at the Cock o' the North roundabout, on to the A167 south (54.752965, -1.590296) | A red car coming down the A167 and round, on the right | Mirrors, signal left; look right, give way; look right again, go | s1, s3 (15 of 30), s5: confirmed |
| 8 | Right turn across oncoming traffic | Browney Lane, right into St. John's Road (54.743571, -1.614657) | A grey car coming along Browney Lane towards the car | Mirrors, signal right; wait; look into St. John's Road, go | s3: Browney Lane and St. John's Road on 29 of 30 tests |

**The mix** (rule 4): traffic lights with a pedestrian crossing (3), large roundabouts (2, 7), emerging right (1, 6), a
right turn across oncoming traffic (8) and the pull-up and move-off pair (4, 5). Not on this route: emerging left (route
1 has two) and a mini-roundabout (none in reach: route 1's notes).

**Known junctions** (rule 3): 3 of 8: the Stone Bridge roundabout (2), the Neville's Cross junction (3) and Cock o' the
North (7). Driven, not challenges: the Margery Lane lights (860 m after challenge 3, a right turn at lights with no
oncoming traffic to judge), the Quarryheads Lane roundabout (140 m after the move-off) and the Browney Lane roundabout
(route 2's challenge).

**Overlap** (rule 3): 87% of 11.9 km on confirmed or likely roads (Browney Lane 2.13 km, South Road 2.08 km, the A167,
St. John's Road 0.94 km, the A690 through Meadowfield, Neville's Cross Bank). Not named by any source: Crossgate Peth,
Margery Lane, Quarry Heads Lane and Quarryheads Lane.

**Different from routes 1 and 2** (the owner's rule on shared roads). Shared, in the opposite direction: the A690 from
St. John's Road to Stone Bridge (route 2 comes down it), the A167 from Cock o' the North to the Browney Lane roundabout
and Browney Lane (route 2 goes out that way). The decisions differ: route 3 joins Stone Bridge from the A690 (route 2
from Lowes Barn Bank), joins Cock o' the North from South Road (route 2 from the A167 south), goes round the Browney Lane
roundabout without a challenge (route 2's challenge 2), and turns right into St. John's Road from Browney Lane (route 1
turns left into it from Browney Lane's other end). Neville's Cross, the city's south side and South Road are route 3's
alone; route 3 leaves right with a van from the right (route 1 leaves right with traffic from the left).

### Checker

`node tools/centres/check_route.mjs durham-3`: 11.9 km, 94% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met; notes: no mini-roundabout, no emerging left (above).

### Choices

- **Why this route.** s4's recorded test goes from St. John's Road by the A690 to the Neville's Cross junction and, later,
  by the A177 and Elvet Hill Road; s3 counts Neville's Cross Bank and Cock o' the North on half or more of the tests.
  Route 3 drives Neville's Cross, the city's south side and South Road, and comes back by the A167 and Browney Lane.
- **The Neville's Cross junction** is mapped as a dual junction with short unnamed links. Three on the eastbound way
  into Crossgate Peth were named A690 in `osm-patches.json` (as route 2's other A690 and A167 links) so the planner
  drives through.
- **The crossing at Neville's Cross** is at the stop line on Neville's Cross Bank; the junction's set is held green for
  the car but for the crossing's red.
- **The Quarryheads Lane and South Road junction** has signal crossings in the map, on South Road and Church Street
  Head, but no junction lights, so it is an emerging right turn (as route 1's end of St. John's Road). *To confirm on
  the ground.*
- **The pull-up** is on Quarry Heads Lane between Pimlico (110 m behind) and the Quarryheads Lane roundabout (140 m
  ahead): no cars parked along it.
- **The right turn into St. John's Road** waits on Browney Lane short of the turn; the grey car passes 3.5 m from the
  car's middle. Its path is Browney Lane's own line offset into its lane (one road, no junction to decide at).

### Drives

`CENTRE=durham ROUTES=durham-3 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 passed (13 December, run
in parts): the rules; the path and every actor clear of the parked cars; driven with the right answers with no traffic
(561 s), with traffic patterns 4 (1015 s; closest 0.44 m, longest stand 30.1 s) and 14 (1004 s; closest 0.45 m, longest
stand 30.1 s), and with Skip ahead (6 skips).

### Examiner sentences

No new sentences: every instruction is already recorded. "When you're ready, drive out of the test centre and turn
right, please.", "At the roundabout, take the second exit, please.", "Follow the road ahead, please.", "Pull up on the
left at a convenient place, please.", "Move off when you're ready, please.", "At the end of the road, turn right,
please.", "At the roundabout, take the first exit, please.", "Take the next road on the right, please."

## Route 4: Broom Lane and Ushaw Moor (scene `durham-route-4`, 10.8 km)

North-west, out along Broom Lane, where no other route goes: right out of Whitfield Court on to St. John's Road, the A690
north-east through Meadowfield and Langley Moor, the first exit at the Stone Bridge roundabout on to Broom Lane, west
through Bearpark (pulling up and moving off) to Ushaw Moor, right into Valley View, round Broom Crescent, Oakridge Road
and Breckon Hill, left out of Valley View back on to Broom Lane, east to the Stone Bridge roundabout again, the A690
south-west over the signal crossing by Black Road, and left into St. John's Road towards the test centre.

Re-routed on 12 December 2026 to meet the evidence bar for new routes (OWNER_REVIEW_STANDARD.md point 7): the first
version went on from Ushaw Moor over Deerness Bridge and along Sleetburn Lane (3.1 km no source names, 55% on evidenced
roads). Sleetburn Lane is the only road from Ushaw Moor to Langley Moor, so the route now turns round in the estate the
old lists name (Valley View, Broom Crescent) and comes back along Broom Lane.

**Departure**: Whitfield Court, as the other routes (waiting at the edge of St. John's Road at 54.746727, -1.610871).
**Return**: down the A690 and left into St. John's Road, ending at 54.752763, -1.615345, about 700 m short of Whitfield
Court (the route planner runs on 80 m past its last junction, and Whitfield Court cannot be turned into from this side,
as route 3 found).

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | Whitfield Court, right on to St. John's Road (54.746727, -1.610871) | A cyclist coming up St. John's Road from the left, in the lane the car joins | Look both ways, signal right, give way; look right and left, go | The test centre's way out (s2, s3, s4) |
| 2 | Roundabout, first exit | The A690 at the Stone Bridge roundabout, on to Broom Lane (54.766952, -1.600268) | A green car coming down Neville's Cross Bank and round, on the right | Mirrors, signal left; look right, give way; look right again, go | s1, s4 (Stonebridge): confirmed; s1: Broom Lane |
| 3 | Pulling up on the left | Broom Lane, at the start of the 30 mph stretch in Bearpark (54.769948, -1.618740) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s1: Broom Lane |
| 4 | Moving off | Broom Lane, from the kerb (54.769948, -1.618740) | A silver car coming along from behind | Mirror and blind spot, wait; again, go | s1: Broom Lane |
| 5 | Right turn across oncoming traffic | Broom Lane in Ushaw Moor, right into Valley View (54.774261, -1.633625) | A grey car coming along Broom Lane towards the car | Mirrors, signal right, position; wait; look along Broom Lane and into Valley View, go | s1: Broom Lane, Valley View |
| 6 | Emerging, left turn | The end of Valley View, on to Broom Lane (54.774445, -1.633806) | A red car coming along Broom Lane from the right | Mirrors, signal left; look right, give way; look right and left, go | s1: Valley View, Broom Lane |
| 7 | Pedestrian crossing at the traffic lights | High Street, the signal crossing by Black Road (54.758621, -1.609446) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, check the crossing, go | s1 (the A690 / Black Road junction); s3 |
| 8 | Left turn, someone crossing the road turned into | The A690, left into St. John's Road (54.753312, -1.616158) | A pedestrian crossing the mouth of St. John's Road | Mirrors, signal left; wait for the pedestrian; look into St. John's Road, go | s4 (our reading: St Johns Road to the A690 here); s3 |

**The mix** (rule 4): a large roundabout (2), traffic lights with a pedestrian crossing (7), emerging left (6) and right
(1), a right turn across oncoming traffic (5), the pull-up and move-off pair (3, 4), and a left turn with someone
crossing the road turned into (8). Not on this route: a mini-roundabout (none in reach).

**Known junctions** (rule 3 and the bar): 4 of 8: the test centre's way out (1), the Stone Bridge roundabout (2), the
A690 / Black Road junction by the crossing (7) and the St. John's Road / A690 junction (8; our reading of s4's chapters,
recorded as likely in the evidence file). No source names a junction on Broom Lane or in Ushaw Moor.

**Overlap** (rule 3 and the bar): 84% of 10.8 km on confirmed or likely roads (Broom Lane 3.58 km both ways, High Street
1.63 km, St. John's Road 0.94 km, the A690, Broom Crescent). Not named by any source: Front Street through Bearpark
(0.66 km, the planner's way past the village green both ways), Oakridge Road and Breckon Hill (0.5 km, the estate's
loop) and two short A690 links.

**Different from routes 1 to 3** (the owner's rule on shared roads). Shared, the same way: St. John's Road north and the
A690 to Stone Bridge (route 1 as far as Sleetburn Lane, route 3 all of it), and the A690 from Stone Bridge back to St.
John's Road (route 2's way home). The decisions differ: route 4 leaves right with a cyclist from the left, takes Stone
Bridge's first exit (route 3 its second), crosses the Black Road crossing south-west (route 1's challenge is the same
crossing north-east) and turns into St. John's Road from the A690 with someone crossing its mouth (no other route has
that turn as a challenge; route 2 turns into Whitfield Court). Broom Lane and Ushaw Moor are route 4's alone. Broom Lane
is driven both ways within this route: west with the pull-up, the move-off and the right turn, east with no challenge.

### Checker

`node tools/centres/check_route.mjs durham-4`: 10.8 km, 84% on confirmed or likely roads, 4 of 8 at known junctions,
spacing met (the closest pair, 7 and 8, 698 m apart; 3 and 4 are the pull-up and move-off pair); note: no
mini-roundabout (above).

### Choices

- **Why this route.** The old lists name Broom Lane, the Stone Bridge roundabout and the Ushaw Moor estate's Valley View
  and Broom Crescent (routes 4 and 11), and s4's recorded test passes Stone Bridge twice: out along Broom Lane and back
  is the side of the centre no other route uses, all of it on named roads but for the estate's loop.
- **Turning round.** The estate off Valley View has one way in; Broom Crescent, Oakridge Road and Breckon Hill make a
  loop inside it, so the car turns round without a manoeuvre and comes out the way it went in.
- **The pull-up** is at the start of Broom Lane's 30 mph stretch into Bearpark: no side roads within 40 m, no cars
  parked.
- **Ending.** Whitfield Court cannot be turned into from this side, so the drive ends on St. John's Road after the left
  turn.
- **Left over from the first version**: the 17 m link named Station Road in `osm-patches.json` (south of Ushaw Moor) is
  no longer on the route; the patch stays (it is correct, and harmless).

### Drives

`CENTRE=durham ROUTES=durham-4 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **3 of 6** (13 December, last run
before routes 3 and 4 were paused): the rules, the plan and Skip ahead (6 skips) pass. **Open:** (1) driven with no traffic
and with patterns 4 and 14, the car leaves the Stone Bridge roundabout on to High Street over the pavement at (1594.3,
-521.7) for 9 frames: the bump off the A690 arm's splitter bollard (left 0.8) is too much there (the run before it hit
that bollard and the Broom Lane one); (2) long stands on Breckon Hill where it meets Broom Crescent (-622, -1497): 66 s
(pattern 4, held by the bend) and 238 s (pattern 14, the car and a background car each waiting for the other), against
47 s. The keep-clear circle at the Broom Crescent / Valley View corner (-519, -1447) cleared the stand there.

### Examiner sentences

No new sentences: every instruction is already recorded. "When you're ready, drive out of the test centre and turn
right, please.", "At the roundabout, take the first exit, please.", "Pull up on the left at a convenient place,
please.", "Move off when you're ready, please.", "Take the next road on the right, please.", "At the end of the road,
turn left, please.", "Follow the road ahead, please.", "Take the next road on the left, please."

## Open items

- Where tests start and finish at Whitfield Court.
- A first-hand source (instructor video, learner account) for the Meadowfield site; every list found predates the move.
- Seven road names in Ushaw Moor and Bearpark from the lists were not placed (the name search was refusing requests
  from this machine); they are 4 km away and not on this route.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
