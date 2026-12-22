# Stafford decision routes

Four "Decisions only" practice routes from the Stafford test centre at Unit 7, Greyfriars Business Park, Frank Foley Way,
Stafford ST16 2RF (gov.uk's Find a driving test centre, searched for ST16 2RF on 9 December 2026; matched by DVSA's
centre data on passrates.uk, drivingtesttips.biz's centre page and Drive Johnson's). Two routes per centre (the owner's
decision, 8 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/stafford-evidence.json`, December 2026. Practice routes, not confirmed test routes. How they were
chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**The address.** Pass 1 found pages giving Weston Road (ST16 3RS) or Beaconside (ST18 0BF). Neither is on gov.uk: both
come from generated directory pages, and ST18 0BF is the Beaconside Health Centre's postcode. gov.uk, DVSA's data, Drive
Johnson's and drivingtesttips.biz all give Greyfriars Business Park, and the free route lists start and end at "DTC,
Greyfriars Way", the business park's road: the same site.

**Start and finish.** The centre's unit is not marked on the map. The route starts on the service road past the units
on the east side of the business park (way 708453440, named "Driving Test Centre" in `osm-patches.json`), where the
centre's postcode falls, and comes back to it. Both routes leave along Greyfriars Way and come back along it. *Which
unit, and where tests wait to leave the park, are to confirm.*

**Evidence.** One route-list publisher (drivingtesttips.biz, car routes 1 to 8, with intensivelessons.co.uk carrying the
same lists word for word, so counted once) and one instructor's tip (Drive Johnson's: tests very often go out on to the
A34 at Greyfriars, with roundabouts at both ends). 1 confirmed and 40 likely roads, 3 confirmed and 14 likely junctions.

## Route 1: Stone Road and Beaconside (scene `stafford-route-1`, 8.0 km)

Out along Greyfriars Way and the short arm of Greyfriars Place, left on to Greyfriars (the A34), ahead at the
Greyfriars roundabout on to Stone Road, north through the North Avenue lights, pulling up and moving off past Gordon
Avenue, through the Balfour Grove lights to the Beaconside roundabout, right on to Beaconside, right into Parkside
Avenue at the Andrus Way crossroads, round the Parkside Avenue loop, right out on to Beaconside, east and south to the
Sandon Road lights, right down Sandon Road through the Astonfields Road lights to the Browning Street mini-roundabout,
right along Browning Street, right at the lights on to Greyfriars, left into the arm of Greyfriars Place, and back along
Greyfriars Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the end of Greyfriars Place, left on to Greyfriars (the A34) | A white car coming up Greyfriars from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Stone Road, the signal crossing at the North Avenue and Holmcroft Road lights | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 3 | Pull up on Stone Road, past Gordon Avenue | None close | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming up Stone Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Beaconside roundabout from Stone Road, third exit, right on to Beaconside | A black car coming round from Beaconside, on the right, off on the A34 | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Beaconside, right into Parkside Avenue at the crossroads with Andrus Way | A silver car coming along Beaconside towards the car | Mirrors, signal right; wait; look into Andrus Way and Parkside Avenue, go |
| 7 | The end of Parkside Avenue, right on to Beaconside | A blue car coming along Beaconside from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Sandon Road at the Browning Street mini-roundabout, right into Browning Street | A yellow car coming along Browning Street from the right, round on to Gaol Road | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4), all of it: traffic lights with a pedestrian crossing (2), a large roundabout (5) and a
mini-roundabout (8), emerging left (1) and right (7), a right turn across oncoming traffic (6) and the pull-up and
move-off pair (3, 4). The route also drives through the Greyfriars roundabout, the Balfour Grove, Paton Drive, Sandon
Road and Astonfields Road lights and the Browning Street lights between the challenges.

**Known junctions** (rule 3): the checker counts 4 of 8: Greyfriars Place at Greyfriars, the way on to the A34 (1, s1
and s2), the North Avenue lights (2), the Beaconside roundabout (5) and the Browning Street mini-roundabout (8). The
route also drives the lists' Greyfriars roundabout, the Beaconside and Sandon Road lights, and the Browning Street lights.

**Overlap** (rule 3): 82% of 8.0 km on confirmed or likely roads (Beaconside 2.02 km, Stone Road 1.91, Sandon Road 1.58,
Greyfriars Way 0.44, Greyfriars 0.29, Browning Street 0.19). Not named by any source: Parkside Avenue (1.01 km), the
centre's service road and the roundabout's ring.

**Not copied.** The lists' roads are joined here in an order of our own: no list goes round Parkside Avenue, and none
pulls up on Stone Road.

### Checker

`node tools/centres/check_route.mjs stafford-1`: passes (8.0 km, 82% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met, the whole mix).

### Choices

- **Why this route.** Drive Johnson's tip says tests very often go out on to the A34 at Greyfriars; the lists then take
  Stone Road north through the North Avenue lights to the Beaconside roundabout, Beaconside to Sandon Road, and Sandon
  Road back to the Browning Street mini-roundabout. Parkside Avenue, a loop off Beaconside, gives the right turn across
  oncoming traffic and the emerging right turn the main roads lack.
- **Leaving.** The end of Greyfriars Way runs straight on into the short arm of Greyfriars Place, so the first give way
  is on to Greyfriars, one way north with two lanes, 45 m on. The Greyfriars roundabout, 130 m further, is too close to
  be a challenge of its own (rule 4 spacing): it is driven through, straight on.
- **The crossing at the North Avenue lights.** The signal crossing on Stone Road on the car's side of the junction,
  shown red with someone crossing; the whole set is held green otherwise, since the crossing is mapped as part of the
  junction's set.
- **The pull-up.** Stone Road north of the lights has two lanes each way at 30 mph and nothing parked; the car pulls up
  about 80 m past Gordon Avenue, shifted 0.5 m to the kerb, and the cyclist passes in the second lane. (Parkside Avenue
  was tried first: its closes come every 50 to 60 m, with cars parked opposite.)
- **Parkside Avenue.** A crossroads with Andrus Way opposite, so the look into Andrus Way is asked as well as the look
  into Parkside Avenue. The car waits 0.9 m left of its line (as planned, the oncoming car passed too close).

### Found on the map

- **The centre's unit is not marked**: the business park (way 549573266) is at the south end of Greyfriars Way, with
  the service road past its east units (way 708453440) named "Driving Test Centre" in `osm-patches.json`.
- **Greyfriars is a dual carriageway**, one way each side, with a link from the southbound side into Greyfriars Place.
- **Crossroads drawn as one way through another** (Freemen Street and Henry Street across Oxford Gardens) are not joined
  in the scene, so the planner cannot turn there: routes avoid them.
- **The Beaconside roundabout** is drawn as several ways round a ring; through points on the ring are not counted by the
  planner, so road users' paths are planned from the roads before and after it.

### Drives

`CENTRE=stafford ROUTES=stafford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: 6 of 6
pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14,
and with Skip ahead), 22 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its
point, nothing hit, nothing off the road, no red light run.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the car waiting to turn right into Parkside Avenue moved left, the
corner into the way in at the end, and the mouth of Wogan Street kept clear with traffic.

## Route 2: Chell Road and Doxey Road (scene `stafford-route-2`, 4.3 km)

South and west, where route 1 goes north and east: along Greyfriars Way, right down Greyfriars Place, left at the Pans
Road lights, right on to Foregate Street (the A34 south), round the Gaol Square one-way system on to Chell Road, right
at the Broad Eye roundabout, over Broad Eye Bridge and along Doxey Road, right into Timberfields Road, round Mahogany
Drive (pulling up and moving off), right out of Timberfields Road on to Doxey Road, round the Unicorn Way roundabout and
back along Doxey Road, left at the Doxey roundabout on to Pans Road, left at the Pans Road lights into Greyfriars Place,
left at its end into Greyfriars Way, and back to the centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the end of Greyfriars Way, right into Greyfriars Place | A white car coming out of the arm of Greyfriars Place towards the car, turning left into Greyfriars Place | Mirrors, signal right; wait; look into Greyfriars Place, go |
| 2 | Greyfriars Place at the Pans Road lights, left on to Pans Road over the crossing at its mouth | Green; a pedestrian late on the crossing in front of the car | Mirrors, signal left; look left, give way; look left again, go |
| 3 | Broad Eye roundabout from Chell Road, third exit, right on to Broad Eye | A black car coming round from Broad Eye, on the right, off on Broad Street | Mirrors, signal right; look right, give way; look right again, go |
| 4 | Pull up on Mahogany Drive, past Spruce Way | None close | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming along Mahogany Drive from behind, past the car | Mirror and blind spot, wait; again, go |
| 6 | The end of Timberfields Road, right on to Doxey Road | A blue car coming along Doxey Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Doxey roundabout from Doxey Road, first exit, left on to Pans Road | A silver car coming round from Doxey Road (from Broad Eye), on the right, off up Pans Road | Mirrors, signal left; look right, give way; look right again, go |
| 8 | The end of Greyfriars Place, left into Greyfriars Way | A yellow car coming along the arm of Greyfriars Place from the right, into Greyfriars Way | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: traffic lights with a pedestrian crossing (2), roundabouts (3, 7), emerging right (6) and left (8), a right
turn across oncoming traffic (1) and the pull-up and move-off pair (4, 5). **Not on this route: a mini-roundabout**
(route 1 has it, at Browning Street). South of the centre the mini-roundabouts are on Tenterbanks and Broad Street in
the town centre's one-way streets: the one at Victoria Road can be reached from Broad Eye only by coming back the wrong
way along Railway Street, and the others are within 300 m of the Broad Eye roundabout.

**Known junctions**: 5 of 8: the end of Greyfriars Way (1 and 8, the lists' first and last instruction), the Pans Road
and Foregate Street lights (2, one set of lights with the Greyfriars Place arm), the Broad Eye roundabout (3, the lists'
"Tenterbanks roundabout") and the Doxey Road roundabout (7). The route also drives through the lists' Foregate Street
lights, the Gaol Square roundabout and the Doxey Road crossing.

**Overlap**: 60% of 4.3 km on confirmed or likely roads (Doxey Road 0.92 km, Greyfriars Place 0.68, Greyfriars Way 0.44,
Chell Road 0.35, Foregate Street 0.19). Not named: Pans Road (0.49), Timberfields Road and Mahogany Drive (0.70), the
Gaol Square one-way system and the Broad Eye and Unicorn Way roundabouts.

**Two routes together**: they share only Greyfriars Way, out and back. No challenge
is repeated: route 1 leaves on to Greyfriars, route 2 turns right into Greyfriars Place at the end of Greyfriars Way and
comes back out of it there, turning left.

### Checker

`node tools/centres/check_route.mjs stafford-2`: passes (4.3 km, 60% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met); the mix as above.

### Choices

- **Why this route.** The lists come back from the south by Doxey Road, Chell Road, Gaol Square and Foregate Street;
  route 2 goes out that way instead, by Greyfriars Place and Pans Road (the lists' own way out of the centre runs right
  down Greyfriars Place), and comes back up Pans Road. The Timberfields estate off Doxey Road gives a quiet pull-up and
  the emerging right turn.
- **The crossing at the Pans Road lights** is on the Greyfriars Place arm, between its stop lines: the car waits at the
  first, on green, for someone late across.
- **Unicorn Way.** Out of Timberfields Road the car turns right, goes round the Unicorn Way roundabout and comes back
  along Doxey Road: the right turn out is the emerging right, and the Doxey roundabout is then 650 m on.
- **The Doxey roundabout** is met only once as a roundabout: on the way out the car reaches Doxey Road from Broad Eye by
  the one-way link past the roundabout's south side.

### Found on the map

- **The Greyfriars Place arm crosses Pans Road's two carriageways** as one way through another: the planner cannot turn
  right from it on to Pans Road west (a first plan went round the Foregate Street junction and back), so route 2 turns
  left there and goes south by Foregate Street.
- **Gaol Square** is a one-way loop drawn as a roundabout ring; the car goes round it from Foregate Street to Chell Road.
- **Doxey Road between Timberfields Road and the Doxey roundabout** is driven both ways (out and back): nothing is shifted
  to the kerb there, and every point on it is on the line of the pass it belongs to.

### Drives

`CENTRE=stafford ROUTES=stafford-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: 6 of 6
pass (the authoring rules, the way clear of parked cars, the drive without traffic, traffic patterns 4 and 14, and Skip
ahead), 10 minutes. Without traffic: a pass with no faults, every pause as depicted, nothing hit, nothing off the road,
no red light run.

Fixed on the way (`HOW_WE_BUILT_IT.md`, route 2): the corners into Greyfriars Place and the way in, the chevron board at
the end of Foregate Street, and traffic kept off Foregate Street and Gaol Square, the Timberfields estate and Pans Road
while the challenges before them are in hand.

## Evidence read for routes 3 and 4 (21 December 2026, the owner's standard point 1)

routepov.com/centres/stafford: 12 GPS traces of real tests from this centre (6.4 to 11 miles, about 21 minutes, updated
13 November 2026); the roads they use most: Frank Foley Way and Greyfriars Way 12 of 12, Beaconside 9, Greyfriars 9,
Queensway 8, Foregate Street 7, Sandon Road 6, Stone Road 6 (single traces not read). fskdriving.co.uk/test-routes/stafford:
no page (404). YouTube: the search results could not be read from this machine, so no video is counted. What it adds:
every test leaves and comes back by Greyfriars Way, and Queensway, the town's ring road, is used on most.

## Route 3: Queensway and Corporation Street (scene `stafford-route-3`, 4.4 km)

South-east round the ring road and back from the north-east. Out along Greyfriars Way, Greyfriars Place and Pans Road,
Foregate Street, ahead at the Gaol Square lights, Queensway east over the Saint Georges Parkway lights, the first exit at
the Lammascote Road roundabout lights, left at the Weston Road lights into Corporation Street (pulling up and moving off),
Corporation Street north-west to its end, left on to Sandon Road, Browning Street, right at the Greyfriars lights, left
into Greyfriars Place and Greyfriars Way back. Route map: `content/sources/pass2/stafford/stafford-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Foregate Street, ahead at the Gaol Square lights (52.810030, -2.119675) | Red | Interior mirror, slow down, stop at the line; on green, look across the square, go |
| 2 | Queensway, ahead at the Saint Georges Parkway lights (52.809591, -2.115852) | Red | Interior mirror, slow down, stop at the line; on green, look into Saint Georges Parkway, go |
| 3 | Queensway at the Lammascote Road roundabout lights, first exit, on to Lammascote Road (52.807001, -2.109745) | Red | Mirrors, signal left, stop at the line; on green, look right round the roundabout and check the left side, go |
| 4 | Lammascote Road, left at the Weston Road lights into Corporation Street (52.806155, -2.106104) | Red | Mirrors, signal left, stop at the line; on green, check the crossing and the left side, go |
| 5 | Pull up on Corporation Street, north of Weston Road (52.808406, -2.105450) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past, on along Corporation Street | Mirror and blind spot, wait; again, go |
| 7 | The end of Corporation Street, left on to Sandon Road (52.814887, -2.116828) | A blue car coming down Sandon Road from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 8 | Greyfriars, left into Greyfriars Place (52.814393, -2.122683) | A pedestrian walking across the mouth of Greyfriars Place | Mirrors, signal left; give way to them; check and go |

**The mix**: traffic lights (1 to 4: ahead twice, the first exit at a roundabout's lights, a left turn), the pull-up and
move-off pair (5, 6), emerging left (7) and a left turn into a side road with someone crossing its mouth (8). **Not on
route 3: a mini-roundabout, emerging right, a right turn into a side road and a pedestrian crossing** (route 1 has the
mini-roundabout, emerging right out of Parkside Avenue, the right turn into Parkside Avenue and the signal crossing on
Stone Road). The ring road's roundabouts are all on traffic lights, so route 3 meets them as lights.

**Known junctions**: 3 of 8 by the checker: Gaol Square (1), the Weston Road lights (4) and Greyfriars Place at
Greyfriars (8).

**Overlap**: 91% of 4.4 km on likely roads (Corporation Street 1.31 km, Queensway 0.78, Greyfriars Way 0.45, Greyfriars
Place 0.39, Lammascote Road 0.25, Sandon Road 0.23, Foregate Street 0.19, Browning Street 0.19).

**Different from routes 1 and 2**:
- **Leaving**: as route 2 (Greyfriars Way, Greyfriars Place and Pans Road to Foregate Street), with no challenge there.
- **Coming back**: route 1 comes back down Sandon Road and right into Browning Street at its mini-roundabout; route 3
  joins Sandon Road from Corporation Street, and turns left off Greyfriars into Greyfriars Place where route 1 comes out.
- Route 3's alone: Queensway, the Lammascote Road roundabout, the Weston Road lights and Corporation Street.

### Checker (route 3)

`node tools/centres/check_route.mjs stafford-3`: passes (4.4 km, 91% on likely roads, 3 of 8 at known junctions, spacing
met); not on the route: a mini-roundabout, emerging right, a right turn and a crossing, as above.

### Drives (route 3)

`ROUTES=stafford-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (22
December, 1210 s, the fifth run): the rules; the way and every road user clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead. Listed: "Stafford route 3" on the decision
routes screen.

## Route 4: Eccleshall Road and Holmcroft Road (scene `stafford-route-4`, 4.8 km)

North-west and back down Stone Road. Out along Greyfriars Way and Greyfriars Place, left on to Greyfriars, the first exit
at the Greyfriars roundabout on to Eccleshall Road, over its zebra crossing, along it (pulling up and moving off), right
into Crab Lane, Carder Avenue and Woodlands Road, right out on to First Avenue, Holmcroft Road, right at the North Avenue
lights on to Stone Road, south over its signal crossing, ahead at the Greyfriars roundabout, Greyfriars, left into
Greyfriars Place and Greyfriars Way back. Route map: `content/sources/pass2/stafford/stafford-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Greyfriars at the Greyfriars roundabout, first exit, on to Eccleshall Road (52.815542, -2.123300) | A blue car coming round from Stone Road | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Eccleshall Road, the zebra crossing (52.818391, -2.130447) | A pedestrian stepping on from the car's side | Interior mirror, slow down; give way; look both ways along it, go |
| 3 | Pull up on Eccleshall Road, between Holmcroft Road and Meakin Grove (52.821317, -2.135776) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, on along Eccleshall Road | Mirror and blind spot, wait; again, go |
| 5 | Eccleshall Road, right into Crab Lane (52.824632, -2.141390) | A grey car coming along Eccleshall Road the other way | Mirrors, signal right, position; give way; check Crab Lane, go |
| 6 | The end of Woodlands Road, right on to First Avenue (52.826303, -2.132204) | A red car coming up First Avenue from the right, out round the parked cars | Mirrors, signal right; look both ways, give way; look both ways again, go |
| 7 | Holmcroft Road, right at the North Avenue lights on to Stone Road (52.823348, -2.127893) | Red | Mirrors, signal right, stop at the line; on green, look across to North Avenue and along Stone Road, go |
| 8 | Stone Road, the signal crossing by Tillington Street (52.817160, -2.123771) | Red; a pedestrian crossing from the far kerb into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |

**The mix**: a roundabout (1), a zebra crossing (2), the pull-up and move-off pair (3, 4), a right turn into a side road
(5), emerging right (6), a right turn at lights (7) and a pedestrian crossing at lights (8). **Not on route 4: a
mini-roundabout and emerging left** (route 1 has the Browning Street mini-roundabout, and routes 1 and 3 emerge left).

**Known junctions**: 3 of 8 by the checker: Greyfriars Place at Greyfriars, by the Greyfriars roundabout (1), the
Eccleshall Road and Crab Lane junction (5) and the Stone Road, North Avenue and Holmcroft Road lights (7).

**Overlap**: 72% of 4.8 km on likely roads (Eccleshall Road 1.56 km, Stone Road 0.90, Greyfriars Way 0.44, Greyfriars
0.20, Crab Lane 0.14, Holmcroft Road). Not named by any source: Woodlands Road (0.43 km), First Avenue (0.42) and Carder
Avenue (0.21), the way across from Crab Lane to Holmcroft Road.

**Different from routes 1 to 3**:
- **The Greyfriars roundabout**: route 1 goes ahead on to Stone Road; route 4 takes the first exit on to Eccleshall Road,
  and comes back into it from Stone Road.
- **The North Avenue lights**: route 1 drives through them north on Stone Road with a crossing challenge; route 4 comes to
  them along Holmcroft Road and turns right.
- **Stone Road**: route 1 drives it north; route 4 south, with its own crossing challenge further south.
- Route 4's alone: Eccleshall Road, Crab Lane, Carder Avenue, Woodlands Road, First Avenue and Holmcroft Road.

### Checker (route 4)

`node tools/centres/check_route.mjs stafford-4`: passes (4.8 km, 72% on likely roads, 3 of 8 at known junctions, spacing
met); not on the route: a mini-roundabout and emerging left, as above.

### Drives (route 4)

`ROUTES=stafford-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (21
December, 555 s, the third run): the rules; the way and every road user clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead. Listed: "Stafford route 4" on the decision
routes screen.

## Open items

- Which unit of the business park is the centre, and where tests wait to leave it.
- A second first-hand source (an instructor's or a learner's account) for the roads beyond Greyfriars.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
