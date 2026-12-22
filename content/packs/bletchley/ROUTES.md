# Bletchley decision routes

Four "Decisions only" practice routes from the Bletchley test centre, Block 4, Government Buildings, Wilton Hostel, Wilton
Avenue, Bletchley, Milton Keynes MK3 6DH (DVSA's centre data as quoted on passrates.uk, captured May 2026, and
drivingtesttips.biz's centre page; gov.uk could not be opened from this machine: *to recheck on the gov.uk centre
finder*). A driving school's news post of 13 August 2026 describes new test programmes there into 2027, so the centre is
open and not moving. Two routes per centre (the owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/bletchley-evidence.json`, November 2026. Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format:
`../ROUTE_FORMAT.md`.

**Start and finish.** The centre's building is in OpenStreetMap ("Driving test centre", way 226765740) on the east side
of Wilton Avenue, just north of Church Green Road. Its car park is reached by a narrow service road (way 226765734) that
leaves Wilton Avenue 38 m north of Church Green Road and runs round the building's north and east sides to the car park
south of it. The route starts in the car park, at the end of the service road, drives out round the building and turns
left on to Wilton Avenue. It comes back up Wilton Avenue past the way in and finishes about 30 m beyond it: the route
planner always runs a route on 80 m past its last junction, and 80 m into the service road would pass the start point
again (a point passed twice is matched to the wrong end of the drive). *To confirm: where tests start and finish.*

**Evidence.** Wilton Avenue and the centre's way out are *confirmed* (every route list starts and ends on them, and a
driving school's own advice to its instructors names Wilton Avenue, the narrow way in and the mirror on its corner).
Everything else is *likely*: one route-list publisher (drivingtesttips.biz, 15 routes and two extended ones, with a
motorcycle list in the same format; intensivelessons.co.uk copies 13 of them word for word). Every list leaves left on
to Wilton Avenue and returns right into the centre, so they fit the current address.

## Route 1: Whalley Drive and Sherwood Drive (scene `bletchley-route-1`, 4.4 km)

Out of the test centre left on to Wilton Avenue, right on to Church Green Road, ahead at the Rickley Lane
mini-roundabout, right into Whalley Drive, pulling up and moving off on Whalley Drive, right off Whalley Drive into
Sherwood Drive, south down Sherwood Drive over the signal crossing by Jemima Way and the one by Selwyn Grove, right at
the Sherwood Drive roundabout on to Buckingham Road, left into Cottingham Grove and round it, right out of it on to
Buckingham Road, left into Church Green Road and right into Wilton Avenue, past the test centre's way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Wilton Avenue | A brown car coming down Wilton Avenue from the right | Look right, signal left, give way; look right and left, go |
| 2 | Church Green Road at the Rickley Lane mini-roundabout, ahead into Rickley Lane | A red car coming down Rickley Lane, from the right, going round to Church Green Road west | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Pull up on Whalley Drive | A cyclist behind | Choose the straight clear of the side road, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, on up Whalley Drive | Mirror and blind spot, wait; again, go |
| 5 | Whalley Drive, right into Sherwood Drive | A grey car coming down Whalley Drive towards the car | Mirrors, signal right, position; wait in the road; look into Sherwood Drive, go |
| 6 | Sherwood Drive, the signal crossing by Jemima Way (traffic lights) | Red; a pedestrian crossing from the far side into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 7 | Sherwood Drive roundabout, right (third exit) on to Buckingham Road | A black car coming round from Buckingham Road west, on its way east | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Cottingham Grove, right on to Buckingham Road | A blue car coming along Buckingham Road from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix** (rule 4): traffic lights (6), a roundabout (7), a mini-roundabout (2), emerging left (1) and right (8), a
right turn across oncoming traffic (5), a pedestrian crossing (6) and the pull-up and move-off pair (3, 4). The lights
and the crossing are one challenge, a signal-controlled crossing met on red, as Kettering's and Chesterfield's: there
are no junction lights within reach (the nearest are on Saxon Street and in central Bletchley, 1 km east). The
roundabout is the small one where Sherwood Drive, Buckingham Road and Water Eaton Road meet (a ring about 20 m across;
the route lists call it a mini or double mini-roundabout); the large Brunel and Princes Way roundabouts are 300 m and
600 m further east, off the loop.

**Known junctions** (rule 3): 5 of 8 by the checker, each at a junction the lists name: the centre's way out (1,
confirmed), the Church Green Road / Rickley Lane mini-roundabout (2), Whalley Drive / Sherwood Drive (5), the Sherwood
Drive roundabout (7), and the east end of Cottingham Grove on Buckingham Road (8). Not used: the Brunel and Princes Way
roundabouts and the central Bletchley mini-roundabouts (Princes Way / Queensway, Water Eaton Road / Brooklands Road),
all 1 km or more east, for a second route that way.

**Overlap** (rule 3): 97% of 4.4 km on confirmed or likely roads (Sherwood Drive 1.17 km, Whalley Drive 0.89,
Cottingham Grove 0.87, Buckingham Road 0.64, Church Green Road 0.40, Rickley Lane 0.20, Wilton Avenue 0.12). Not named:
the centre's own service road and the roundabout's ring.

## Checker

`node tools/centres/check_route.mjs bletchley-1`: passes (4.4 km, 97% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met, the whole mix).

## Choices

- **Why this route.** The lists' nearest roads make a loop west and north of the centre: Church Green Road, Rickley
  Lane, Whalley Drive, Sherwood Drive and Buckingham Road. Driven anticlockwise it gives the mini-roundabout close to
  the start, the long quiet straight of Whalley Drive for the pull-up, a right turn across Whalley Drive into Sherwood
  Drive, Sherwood Drive's signal crossing and its roundabout. Cottingham Grove (in one list) adds the emerging right
  turn on to Buckingham Road. Some lists drive parts of this loop (Rickley Lane into Whalley Drive, then Sherwood Drive
  to the roundabout); the route copies none of them, and the order is the one the loop allows.
- **Leaving.** The first challenge is the centre's own way out on to Wilton Avenue, with the mirror on its corner (the
  driving school's page); the turn on to Church Green Road 40 m on is driven through, too close for a challenge of its
  own. The car starts at the far end of the car park so that the mini-roundabout, 350 m on, keeps the spacing rule.
- **The pull-up** is on Whalley Drive, a 30 mph road with no cars parked along it, 45 m past the last side road.
- **Left out.** Central Bletchley (Saxon Street, Princes Way, Queensway, Water Eaton Road), 1 km east: a loop there and
  back would double the length. Water Eaton Road's signal-controlled one-way stretch under the railway, single lane with
  traffic both ways, which the engine does not stage reliably.

## Found on the map

- **The centre's way in** is a service road (way 226765734), added to the scene by its id. It is unnamed; the route only
  starts on it, so no name was needed.
- **The signal crossing on Sherwood Drive by Jemima Way** sits 5 m from the end of its way, and the scene generator
  leaves out a crossing within 8 m of a way's end: the node is moved 4.5 m back along the road (`osm-patches.json`) so
  the crossing is drawn.
- **Sherwood Drive's other signal crossing**, 70 m before the roundabout, is driven over (it may hold the car at red on
  the way to challenge 7).
- **Cottingham Grove** has cars parked along it; the car's way passes them.

## Drives

`ROUTES=bletchley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip ahead, 4 skips).
Without traffic: a pass with no faults, every pause as depicted, nothing hit, nothing off the road, no red light run.
In traffic the closest background car came 1.07 m (pattern 4) and a bus 0.79 m (pattern 14), both passing on Whalley
Drive; the longest stand was 11.3 s, at the pull-up waiting for the cyclist.

The first run failed pattern 4 only: a background car met the car face to face in Cottingham Grove (narrow, cars
parked) and neither could pass. Cottingham Grove is now kept quiet from the Sherwood Drive roundabout until the car is
near its end (`quietUntil` on challenge 7: a challenge's quiet circles apply only from its direction on, so they could
not sit on challenge 8).

## Route 2: Princes Way and Findlay Way (scene `bletchley-route-2`, 3.6 km)

East into central Bletchley, where route 1 goes west and north. Out of the test centre left on to Wilton Avenue, left
along Church Green Road and left out of it on to Buckingham Road, ahead at the Sherwood Drive roundabout, ahead at the
Brunel roundabout on to V7 Saxon Street, right at the Princes Way roundabout, along Princes Way over its signal
crossing, ahead at the Queensway mini-roundabout into Findlay Way (pulling up and moving off), Oliver Road, Osborne
Street, right out on to Duncombe Street, Locke Road, the Brunel roundabout on to Buckingham Road west, right into
Church Green Road and right into Wilton Avenue, past the test centre's way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Church Green Road, left on to Buckingham Road | A blue car coming along Buckingham Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Princes Way roundabout, right (second exit; three arms) from V7 Saxon Street on to Princes Way | A black car coming round from Princes Way, from the right, out on Saxon Street north | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Princes Way, the signal crossing by North Street (traffic lights) | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 4 | Queensway mini-roundabout, ahead from Princes Way into Findlay Way | A red car coming out of Elizabeth Square, from the right, across on to Queensway | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Pull up on Findlay Way, between Westfield Road and Brooklands Road | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Findlay Way | Mirror and blind spot, wait; again, go |
| 7 | Osborne Street, right on to Duncombe Street | A grey car coming down Duncombe Street from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Buckingham Road, right into Church Green Road | An orange car coming along Buckingham Road towards the car | Mirrors, signal right, position; wait; look into Church Green Road, go |

**The mix**, all of it: a large roundabout (2; the Brunel roundabout is driven through too), a mini-roundabout (4),
emerging left (1) and right (7), a right turn across oncoming traffic (8), traffic lights with a pedestrian crossing
(3, a signal crossing met on red: there are no junction lights on the loop) and the pull-up and move-off pair (5, 6).

**Known junctions**: 4 of 8 by the checker: Church Green Road / Buckingham Road (1, and 8 coming back), the Princes Way
roundabout (2) and the Princes Way / Queensway / Findlay Way mini-roundabout (4). Route 1 uses the Rickley Lane
mini-roundabout, Whalley Drive / Sherwood Drive, the Sherwood Drive roundabout and Cottingham Grove; together the two
routes use 7 of the 11 likely junctions (not used: Rickley Lane / Whalley Drive, the Brunel roundabout as a challenge,
and the Water Eaton Road / Brooklands Road mini-roundabout, 400 m south of the loop).

**Overlap**: 90% of 3.6 km on likely roads (Buckingham Road 0.93 km, Princes Way 0.60, Findlay Way 0.51, Church Green
Road 0.35, V7 Saxon Street 0.28, Duncombe Street, Oliver Road, Osborne Street). Not named: the centre's service road,
Locke Road and the roundabouts' rings.

**Two routes together**: they share the centre's way out on to Wilton Avenue and the end of it (route 1 turns right on
to Church Green Road, route 2 left), the Sherwood Drive roundabout (driven through by route 2, a challenge on route
1) and Buckingham Road between Church Green Road and Sherwood Drive. 16 different challenges.

### Checker

`node tools/centres/check_route.mjs bletchley-2`: passes (3.6 km, 90% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met, the whole mix).

### Found on the map

- **Princes Way's signal crossing**: the car stops for the red 1.3 m short of the crossing's stop point, so the pause
  is set where it stops.
- **Findlay Way west of Brooklands Road** has cars parked along its south kerb; the pull-up is east of Brooklands
  Road, where there are none.
- **The Princes Way roundabout's ring** and **Duncombe Street past Osborne Street**: the planner takes another exit
  (the ring) or turns off (Duncombe Street), so the black and grey cars follow the roads' own lines.
- **V7 Saxon Street and Princes Way are dual carriageways** near the roundabout; where Princes Way's two carriageways
  meet, a car coming the other way met the car in traffic, so it is kept quiet until the car is past.

### Drives

`ROUTES=bletchley-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, the drive without traffic, traffic patterns 4 and 14, and Skip ahead). Without traffic: a pass
with no faults, 16 of 16 pauses as depicted, nothing hit, nothing off the road, no red light run; closest scripted road
user 2.8 m (the cyclist passing the car at the kerb). Fixed on the way: the crossing pause (above), and two meetings
face to face in traffic, where Princes Way's carriageways meet and on Findlay Way's bend past the mini-roundabout (both
kept quiet until the car is past).

## Route 3: Church Green Road and Shelley Drive (scene `bletchley-route-3`, 2.9 km)

West and south-west, where route 1 goes north and route 2 east. Out of the test centre left on to Wilton Avenue, right
on to Church Green Road, left at the Rickley Lane mini-roundabout, Church Green Road west, left on to Shenley Road, through
the two mini-roundabouts at Buckingham Road and Newton Road, left into Shelley Drive, Milton Grove, right on to
Buckingham Road (pulling up and moving off), left into Church Green Road and back up Wilton Avenue past the way in.
Route map: `content/sources/pass2/bletchley/bletchley-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Wilton Avenue (51.994080, -0.742887) | A white van coming down Wilton Avenue from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Church Green Road at the Rickley Lane mini-roundabout, left on to Church Green Road west (51.994682, -0.745870) | A red car coming down Rickley Lane, from the right, round on to Church Green Road west | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Church Green Road, left on to Shenley Road (51.993290, -0.753609) | A blue car coming down Shenley Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 4 | Newton Road, left into Shelley Drive (51.990187, -0.754235) | A pedestrian walking along the footway across its mouth | Mirrors, signal left; give way; look into the road, turn |
| 5 | Milton Grove, right on to Buckingham Road (51.991359, -0.750210) | A grey car coming along Buckingham Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Pull up on Buckingham Road, west of Church Green Road (51.992113, -0.746274) | | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | A cyclist coming along Buckingham Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 8 | Buckingham Road, left into Church Green Road (51.992691, -0.741235) | A pedestrian walking along the footway across its mouth | Mirrors, signal left; give way; look into the road, turn |

**The mix**: a mini-roundabout (2), emerging left (1, 3) and right (5), turning left into a side road with a pedestrian
(4, 8) and the pull-up and move-off pair (6, 7). Not on route 3: a roundabout, traffic lights, a crossing and a right
turn across oncoming traffic; routes 1 and 2 have them.

**Known junctions**: 3 of 8 by the checker: the centre's way out (1), the Rickley Lane mini-roundabout (2) and Church
Green Road / Buckingham Road (8).

**Overlap**: 96% of 2.9 km on likely roads (Buckingham Road, Church Green Road, Shenley Road, Newton Road, Shelley
Drive, Milton Grove and Wilton Avenue are all on the lists).

**Different from routes 1 and 2**:
- **The way out and Church Green Road to the Rickley Lane mini-roundabout**: route 1 comes the same way and goes ahead at
  the mini-roundabout into Rickley Lane; route 3 turns left (2), with the car coming from Rickley Lane.
- **Church Green Road / Buckingham Road**: route 2 leaves by it (left on to Buckingham Road) and comes back into it from
  the east (a right turn across oncoming traffic); route 3 comes into it from the west (8, a left turn).
- **Buckingham Road**: route 1 drives it from Cottingham Grove to Church Green Road and route 2 east of Church Green Road;
  route 3 drives it from Milton Grove to Church Green Road, the pull-up on the stretch west of Cottingham Grove's end.
- Everything else is route 3's alone: Church Green Road west of the mini-roundabout, Shenley Road, the two
  mini-roundabouts at Buckingham Road and Newton Road (driven), Newton Road, Shelley Drive and Milton Grove.

### Checker

`node tools/centres/check_route.mjs bletchley-3`: 2.9 km, 96% on likely roads, 3 of 8 at known junctions, spacing met;
one note: no lights, roundabout, right turn or crossing (routes 1 and 2 have them).

### Choices

- **Why this route.** Shenley Road, Newton Road, Shelley Drive and Milton Grove are on the lists and on no route yet,
  and they close a loop with Buckingham Road and Church Green Road back to the centre.
- **The two mini-roundabouts at Buckingham Road and Newton Road**, 38 m apart, are driven, not a challenge: one
  direction would have to cover both.
- **The pull-up** is on Buckingham Road, the straight east of Milton Grove, 0.5 m in to the kerb; the turn into Church
  Green Road is directed 48 m before it, the nearest the spacing rule allows after the move-off.

### Drives

`ROUTES=bletchley-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (21 December, 203 s): the rules; the path and every actor clear of the parked
cars; driven with the right answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Route 4: Rickley Lane and Whaddon Way (scene `bletchley-route-4`, 3.9 km)

North-west, round Far Bletchley: out of the test centre left on to Wilton Avenue, right on to Church Green Road, ahead at
the Rickley Lane mini-roundabout into Rickley Lane (pulling up and moving off), Rickley Lane north past Whalley Drive and
over the zebra, left at the Whaddon Way mini-roundabout, Whaddon Way south-west through the two mini-roundabouts at
Shenley Road, left into Warwick Road, right into Lancaster Gate, Tattenhoe Lane, left on to Buckingham Road, left through
the mini-roundabouts at Newton Road and Shenley Road, Shenley Road north, right on to Church Green Road, right at the
Rickley Lane mini-roundabout and back up Wilton Avenue past the way in. Route map:
`content/sources/pass2/bletchley/bletchley-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left on to Wilton Avenue (51.994080, -0.742881) | A silver van coming down Wilton Avenue from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Rickley Lane, between the mini-roundabout and Corrigan Close (51.995137, -0.746665) | | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | A cyclist coming along Rickley Lane from behind, past the car | Mirror and blind spot, wait; again, go |
| 4 | Rickley Lane at the Whaddon Way mini-roundabout, left on to Whaddon Way (51.998784, -0.752145) | A red car coming down Whaddon Way, from the right, on south-west ahead of the car | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Whaddon Way, left into Warwick Road (51.993333, -0.761390) | A pedestrian walking along the footway across its mouth | Mirrors, signal left; give way; look into the road, turn |
| 6 | Tattenhoe Lane, left on to Buckingham Road (51.990361, -0.759848) | A blue car coming along Buckingham Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Shenley Road, right on to Church Green Road (51.993299, -0.753560) | A grey car coming along Church Green Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Church Green Road at the Rickley Lane mini-roundabout, right on to Church Green Road east (51.994682, -0.745870) | A white car coming along Church Green Road from the east, across in front of the car | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: mini-roundabouts (4, 8), emerging left (1, 6) and right (7), turning left into a side road with a pedestrian
(5) and the pull-up and move-off pair (2, 3). Not on route 4: a roundabout, traffic lights, a crossing as a challenge (the
Rickley Lane zebra is driven over) and a right turn across oncoming traffic; routes 1 and 2 have them.

**Known junctions**: 3 of 8 by the checker: the centre's way out (1), the pull-up's direction given just past the
Rickley Lane mini-roundabout (2), and the Rickley Lane mini-roundabout (8).

**Overlap**: 92% of 3.9 km on likely roads (Church Green Road 1.00 km, Whaddon Way 0.83, Rickley Lane 0.63, Buckingham
Road 0.42, Shenley Road, Warwick Road, Tattenhoe Lane). Not named by any source: Lancaster Gate.

**Different from routes 1 to 3**:
- **The way out, Church Green Road and the Rickley Lane mini-roundabout going out**: as route 1 (ahead into Rickley Lane,
  route 1's challenge 2, driven here). Coming back, route 4 turns right at the mini-roundabout from Church Green Road west
  (8), a movement no other route makes.
- **Rickley Lane**: route 1 drives it from the mini-roundabout to Whalley Drive and turns off; route 4 pulls up on that
  stretch (route 1's pull-up is on Whalley Drive) and goes on north to Whaddon Way, which no other route reaches.
- **Church Green Road west and Shenley Road**: route 3 drives them the other way (Church Green Road west, left on to
  Shenley Road south); route 4 comes up Shenley Road and turns right on to Church Green Road (7).
- **Buckingham Road west of the Shenley Road mini-roundabout**: route 3 drives part of it east from Milton Grove further
  on; route 4 joins it from Tattenhoe Lane (6) and leaves it at the mini-roundabouts.
- Everything else is route 4's alone: Rickley Lane north of South Lawne, Whaddon Way, Warwick Road, Lancaster Gate and
  Tattenhoe Lane.

### Checker

`node tools/centres/check_route.mjs bletchley-4`: 3.9 km, 92% on likely roads, 3 of 8 at known junctions, spacing met;
one note: no lights, roundabout, right turn or crossing (routes 1 and 2 have them).

### Choices

- **Why this route.** Whaddon Way, Warwick Road, Tattenhoe Lane and Rickley Lane's north end are on the lists and on no
  route yet; with Shenley Road and Church Green Road they close a loop back to the centre, the other way round from
  route 3's.
- **The pull-up** is on Rickley Lane 73 m past the mini-roundabout and 38 m before Corrigan Close: further on, Whalley
  Drive and South Lawne's two ends leave no straight long enough before the Whaddon Way mini-roundabout's direction.
- **Two pairs of mini-roundabouts** (Whaddon Way at Shenley Road, and Buckingham Road at Newton Road and Shenley Road)
  are driven, not challenges: a direction for one would cover the other 40 m away.
- **The Whaddon Way and Rickley Lane zebras** are driven over: each is within 70 m of the Whaddon Way mini-roundabout,
  too close for a direction of their own.
- **Lines moved** (shifts): 1.4 m right at the corner from Tattenhoe Lane on to Buckingham Road (the line touched the
  pavement); 0.5 m to the kerb at the pull-up.

### Drives

`ROUTES=bletchley-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (21
December, 384 s): the rules; the path and every actor clear of the parked cars; driven with the right answers with no
traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Open items

- Route 2: the Princes Way roundabout is driven as a give way roundabout; its lights on the ring (if any) are not
  modelled.

- The address on gov.uk's centre finder; where tests start and finish in the car park.
- A second first-hand source (instructor video, learner account) for any road beyond Wilton Avenue.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
