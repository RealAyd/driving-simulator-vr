# Bletchley decision routes

Two "Decisions only" practice routes from the Bletchley test centre, Block 4, Government Buildings, Wilton Hostel, Wilton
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
| 2 | Princes Way roundabout, right (third exit) from V7 Saxon Street on to Princes Way | A black car coming round from Princes Way, from the right, out on Saxon Street north | Mirrors, signal right; look right, give way; look right again, go |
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

## Open items

- Route 2: the Princes Way roundabout is driven as a give way roundabout; its lights on the ring (if any) are not
  modelled.

- The address on gov.uk's centre finder; where tests start and finish in the car park.
- A second first-hand source (instructor video, learner account) for any road beyond Wilton Avenue.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
