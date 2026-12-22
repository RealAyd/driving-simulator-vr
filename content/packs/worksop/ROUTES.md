# Worksop decision routes

Four "Decisions only" practice routes from the Worksop test centre at Unit 4, The Point, Coach Road, Shireoaks, Worksop
S81 8BW (DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz's centre page, driveJohnson's and
Total Drive; gov.uk's centre finder could not be opened from this machine: *to recheck on the gov.uk centre finder*).
Two routes per centre (the owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`). Built from OpenStreetMap data
and the published evidence in `content/sources/pass2/worksop-evidence.json`, December 2026. Practice routes, not
confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The centre is one of the small units of The Point, on an unnamed service road off the south-east
side of Coach Road, about 290 m from Shireoaks Common. The service road (way 674709762) and its continuation past the
units (way 674709763) are named "Driving Test Centre" in `osm-patches.json` so the planner can use them. The route
starts outside the units facing the way out, drives to its end and turns right on to Coach Road; it comes back down
Shireoaks Common, turns right into Coach Road and left into the service road, and finishes past the units. *Map only:
no source describes how tests leave or return to Coach Road (to confirm).*

**Evidence.** One route-list publisher (drivingtesttips.biz: car routes 1 to 10, ADI routes 1 to 3 and its motorcycle
lists, with intensivelessons.co.uk carrying the car lists word for word, so counted once). Every list starts and ends at
Slack Walk in the town centre, an older site about 3.4 km south-east, so the lists are used only for the roads and
junctions further out. 0 confirmed and 67 likely roads, 0 confirmed and 12 likely junctions.

## Route 1: Claylands Avenue and Sandy Lane (scene `worksop-route-1`, 9.0 km)

Right out of the service road on to Coach Road, along to Shireoaks Common, ahead at the A57 roundabout into Claylands
Avenue, pulling up and moving off on Claylands Avenue, right at its end on to Gateford Road, south through the Turner
Road lights and the Babbage Way lights, right at the Sandy Lane mini-roundabout, along Sandy Lane to Babbage Way's end,
left on to Sandy Lane west, ahead at the Shireoaks Road roundabout, Shireoaks Road through Rhodesia and under the A57 to
Shireoaks, Shireoaks Row and Shireoaks Common, right into Coach Road and left into the service road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Coach Road | A white car coming down Coach Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | A57 roundabout on Shireoaks Common, second exit, ahead into Claylands Avenue | A black car coming round from the A57 (from the south), on the right, off on the A57 north | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Pull up on Claylands Avenue, on the long straight before Stadium Close | None close | Choose the straight clear of junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming along Claylands Avenue from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Gateford Road, the signal crossing at the Babbage Way lights | Red; a pedestrian crossing from the car's left | Interior mirror, slow down, wait; check both ways, go on green |
| 6 | Gateford Road at the Sandy Lane mini-roundabout, right into Sandy Lane | A red car coming along Sandy Lane from the right, round on to Gateford Road south | Mirrors, signal right; look right, give way; look right again, go |
| 7 | The end of the Sandy Lane arm, left on to Sandy Lane by Babbage Way | A blue car coming down Babbage Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Shireoaks Common, right into Coach Road | A silver car coming along Shireoaks Common towards the car | Mirrors, signal right, position; wait; look into Coach Road, go |

**The mix** (rule 4), all of it: a large roundabout (2), a mini-roundabout (6), emerging right (1) and left (7),
traffic lights with a pedestrian crossing (5), a right turn across oncoming traffic (8) and the pull-up and move-off
pair (3, 4). The route also runs through the Turner Road lights, a signal crossing on Gateford Road and the Shireoaks
Road roundabout between the challenges.

**Known junctions** (rule 3): the checker counts 4 of 8: the A57 roundabout at Shireoaks Common and Claylands Avenue
(2), the Gateford Road lights at Babbage Way (5), the Gateford Road mini-roundabout at Sandy Lane (6) and the junction
where Sandy Lane's two arms meet at Babbage Way (7). The route also passes the lists' Turner Road lights and Shireoaks
Road roundabout. Not used: the A57 Gateford and Sandy Lane roundabouts on the bypass, the Raymoth Lane lights, Gateford
Road at Claylands Avenue as a challenge, and the town-centre mini-roundabouts, which a second route north by Gateford
Road and Raymoth Lane could take.

**Overlap** (rule 3): 87% of 9.0 km on likely roads (Shireoaks Road 2.48 km, Claylands Avenue 1.83, Gateford Road 1.21,
Sandy Lane 1.17, Shireoaks Common 1.13, Shireoaks Row 0.27). Not named by any source: Coach Road (0.60 km, the centre's
road) and the service road.

**Not copied.** No list starts at Coach Road; the lists' roads are joined here in an order of our own.

## Checker

`node tools/centres/check_route.mjs worksop-1`: passes (9.0 km, 87% on likely roads, 4 of 8 at known junctions,
spacing met, the whole mix).

## Choices

- **Why this route.** The A57 roundabout on Shireoaks Common is the nearest of the lists' junctions to the centre and
  leads straight into Claylands Avenue, a long straight with nothing parked for the pull-up. Gateford Road then gives
  two sets of lights, a crossing and the Sandy Lane mini-roundabout, all on the lists, and Sandy Lane and Shireoaks Road
  bring the car back west through Rhodesia and Shireoaks to Shireoaks Common, ending with a right turn across oncoming
  traffic into Coach Road.
- **The roundabout's second exit.** Going ahead (no signal on the approach) into Claylands Avenue; the A57 north is the
  first exit.
- **The crossing at the Babbage Way lights.** The crossing on the car's side of the junction (signal stop line 10-1),
  shown red with someone crossing; the whole set is held green otherwise, since the far side of the junction is mapped
  as the same set.
- **The pull-up.** Claylands Avenue has no junction on either side from Tranker Lane to Stadium Close (900 m) and no
  cars parked; the pull-up is about 500 m past Tranker Lane. The car is shifted 0.5 m to the kerb, so the cyclist passes
  wide of it.
- **Left out.** Tranker Lane (the planner cannot turn from it into Claylands Avenue: a near hairpin), the bypass
  roundabouts at Gateford and Sandy Lane, and the town centre.

## Found on the map

- **The centre's way out is unnamed** on the map (ways 674709762 and 674709763); both are named "Driving Test Centre" in
  `osm-patches.json`, the owner's decision of 21 November 2026 for unnamed centre roads.
- **The A57 roundabout's arms are dual carriageways** (the A57 north and south each mapped as a pair of one-way ways),
  so Claylands Avenue is the second exit from Shireoaks Common.
- **Gateford Road at the Babbage Way lights is three lanes wide** with the signal crossing on the car's side of the
  junction just past the stop line.
- **The Gateford Road mini-roundabout has three arms** (Gateford Road north and south, Sandy Lane west); a pelican
  crossing on Gateford Road is 40 m before it, too close to use as a separate challenge.

## Drives

`CENTRE=worksop ROUTES=worksop-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=900000`: 6 of 6
pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14,
and with Skip ahead), 31 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its
point, nothing hit, nothing off the road, no red light run, the closest scripted road user 2.5 m (the silver car
passing the car waiting to turn right into Coach Road).

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the line over the middle of Shireoaks Common waiting to turn right
into Coach Road, and the corner cut over the middle of both roads turning right from Shireoaks Road into Shireoaks Row.

## Route 2: Gateford Road and Gateford Park (scene `worksop-route-2`, 6.8 km)

North, where route 1 goes south: right out of the service road on to Coach Road, Shireoaks Common, left at the A57
roundabout on to the A57, round the Gateford roundabout (signal-controlled) on to Gateford Road, east, right into Lady
Walk (pulling up and moving off), Fulmar Way and Kingfisher Walk through Gateford Park, right out on to Gateford Road,
through the Ashes Park Avenue and Raymoth Lane lights, south to Claylands Avenue, right into it, west along it, right
at the A57 roundabout on to Shireoaks Common, right into Coach Road and left into the service road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | A57 roundabout on Shireoaks Common, left on to the A57 north | A black car coming round from the A57 south, on the right, off on the A57 north | Mirrors, signal left; look right, give way; look right again, go |
| 2 | Gateford Road, right into Lady Walk | A silver car coming along Gateford Road towards the car | Mirrors, signal right, position; wait; look into Lady Walk, go |
| 3 | Pull up on Lady Walk, between Mosgrove Close and The Mallards | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, on down Lady Walk | Mirror and blind spot, wait; again, go |
| 5 | Fulmar Way, left on to Kingfisher Walk | A blue car coming up Kingfisher Walk from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Kingfisher Walk, right on to Gateford Road | A red car coming along Gateford Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 7 | Gateford Road, right into Claylands Avenue | An orange car coming up Gateford Road towards the car | Mirrors, signal right, position; wait; look into Claylands Avenue, go |
| 8 | A57 roundabout from Claylands Avenue, right on to Shireoaks Common | A white car coming round from the A57 north, on the right, off on the A57 south | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: roundabouts (1, 8), emerging left (5) and right (6), right turns across oncoming traffic (2, 7) and the
pull-up and move-off pair (3, 4). **Not on this route: traffic lights, a pedestrian crossing and a mini-roundabout**
(route 1 has all three: the Babbage Way lights and crossing and the Sandy Lane mini-roundabout). North of the centre
there is no mini-roundabout, and the lights on the way (Ashes Park Avenue, Raymoth Lane) run their crossings with the
junction as one set: the car stops at the junction's own line, so a crossing beyond it cannot be staged (tried at
Raymoth Lane: the car waited at the junction). Both sets are driven through.

**Known junctions**: 3 of 8: the A57 roundabout at Shireoaks Common (1, and 8 from Claylands Avenue) and Gateford Road
at Claylands Avenue (7). The route also drives through the Gateford roundabout and the Raymoth Lane lights.
Challenge 1 is at route 1's entry to the A57 roundabout (route 1 goes ahead into Claylands Avenue; route 2 turns left,
with another road user).

**Overlap**: 60% of 6.8 km on likely roads (Gateford Road 1.79 km, Claylands Avenue 1.83, Shireoaks Common 0.47).
Not named: Coach Road (0.61, the centre's road), the A57 (0.48, named only by its roundabouts), Lady Walk, Fulmar Way and
Kingfisher Walk (1.09, Gateford Park).

**Two routes together**: they share Coach Road and Shireoaks Common to the A57 roundabout, and Claylands Avenue (route
1 east, route 2 west). 16 different challenges.

### Checker

`node tools/centres/check_route.mjs worksop-2`: passes (6.8 km, 60% on likely roads, 3 of 8 at known junctions,
spacing met); the mix as above.

### Found on the map

- **The A57 Gateford roundabout** has lights on its ring and entries; the car drives round it on the lights (no
  challenge there).
- **Gateford Park is a loop** with two ways out on to Gateford Road (Lady Walk and Kingfisher Walk); its other roads are
  closes.
- **Lady Walk** has cars parked along its west side; the pull-up is on the east side, between Mosgrove Close and The
  Mallards.
- **The A57 roundabout's ring** is one closed way the planner does not route other road users round: challenge 8's
  white car follows the ring's own line. The car's line is kept out from the inside corner from Lady Walk into Fulmar
  Way (it crossed the kerb).

### Drives

`ROUTES=worksop-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring rules, the way
clear of parked cars, the drive without traffic, traffic patterns 4 and 14, and Skip ahead). Without traffic: a pass
with no faults, 16 of 16 pauses as depicted, nothing hit, nothing off the road, no red light run; closest scripted road
user 2.7 m (the cyclist passing the car at the kerb).

## Evidence read for routes 3 and 4 (21 December 2026, the owner's standard point 1)

routepov.com/centres/worksop: 25 GPS traces of real tests from this centre (6.4 to 20 miles, about 11 miles and 27
minutes on average, updated 19 October 2026); the roads they use most: Shireoaks Common 25 of 25, Gateford Road 21,
Coach Road 19, Tranker Lane 18, Retford Road 14, Cheapside 13, Claylands Avenue 13, Newcastle Avenue 13 (single traces
not read). These are recorded from the current centre, so they also settle what the lists could not: tests leave and
come back by Coach Road and Shireoaks Common. fskdriving.co.uk/test-routes/worksop: no page (404). YouTube: the search
results could not be read from this machine, so no video is counted. Retford Road, Cheapside and Newcastle Avenue are in
the town centre, 3 km from the centre, beyond a scene the engine can build with the centre in it. Tranker Lane is cut in
two by the A57 on the map (no way through for a car).

## Route 3: Raymoth Lane and Valley Road (scene `worksop-route-3`, 8.1 km)

East, where routes 1 and 2 go south and north. Right out of the service road on to Coach Road, Shireoaks Common, ahead
at the A57 roundabout into Claylands Avenue, left at its end on to Gateford Road, right at the Raymoth Lane lights,
Raymoth Lane east, right into Valley Road (pulling up and moving off, then its zebra crossing), Stanley Street, James
Street, right at its end on to Gateford Road, left into Claylands Avenue, west along it, right at the A57 roundabout on
to Shireoaks Common, right into Coach Road and left into the service road. Route map:
`content/sources/pass2/worksop/worksop-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | The end of Claylands Avenue, left on to Gateford Road (53.319021, -1.132069) | A white car coming up Gateford Road from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 2 | Gateford Road, right at the Raymoth Lane lights into Raymoth Lane (53.324932, -1.133632) | Red | Mirrors, signal right, stop at the line; on green, look ahead and into Raymoth Lane, go |
| 3 | Raymoth Lane, right into Valley Road (53.325354, -1.128603) | A grey car coming along Raymoth Lane the other way | Mirrors, signal right, position; wait; look into Valley Road, go |
| 4 | Pull up on Valley Road, between Nene Walk and Raines Avenue (53.322867, -1.128407) | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past, on down Valley Road | Mirror and blind spot, wait; again, go |
| 6 | Valley Road, the zebra crossing by Raines Avenue (53.317791, -1.126454) | A pedestrian stepping on to the zebra | Interior mirror, slow down, stop; when they are across, check and go |
| 7 | The end of James Street, right on to Gateford Road (53.314652, -1.129531) | A blue car coming down Gateford Road from the right | Mirrors, signal right; look right, give way; look both ways again, go |
| 8 | Gateford Road, left into Claylands Avenue (53.318889, -1.131839) | A pedestrian walking across the mouth of Claylands Avenue | Mirrors, signal left; give way to them; check and go |

**The mix**: emerging left (1) and right (7), traffic lights with a right turn (2), a right turn across oncoming
traffic (3), the pull-up and move-off pair (4, 5), a zebra (6) and a left turn with someone crossing the side road (8).
**Not on route 3: a roundabout and a mini-roundabout** (routes 1 and 2 have the A57 roundabouts and the Sandy Lane
mini-roundabout; route 4 has three roundabouts). Route 3 drives through the A57 roundabout both ways.

**Known junctions**: 3 of 8: Gateford Road at Claylands Avenue (1, and 8 coming back) and the Gateford Road lights at
Raymoth Lane (2).

**Overlap**: 89% of 8.1 km on likely roads (Claylands Avenue 3.66 km both ways, Gateford Road 1.23, Coach Road 0.60,
Shireoaks Common 0.48, Raymoth Lane 0.37). Not named by any source: Valley Road (1.08 km), Stanley Street and James
Street, the way round the east and back.

**Different from routes 1 and 2**:
- **The end of Claylands Avenue**: route 1 turns right there (no challenge); route 3 turns left, with a challenge.
- **The Raymoth Lane lights**: route 2 drives through them south with no challenge; route 3 turns right there from the
  south, its first lights challenge with a turn.
- **Gateford Road at Claylands Avenue**: route 2's challenge 7 is the right turn in from the north across an oncoming
  car; route 3's challenge 8 is the left turn in from the south with someone crossing.
- Route 3's alone: Raymoth Lane east of the lights, Valley Road and its zebra, Stanley Street and James Street.

### Checker (route 3)

`node tools/centres/check_route.mjs worksop-3`: passes (8.1 km, 89% on likely roads, 3 of 8 at known junctions, spacing
met); not on the route: a roundabout and a mini-roundabout, as above.

### Drives (route 3)

`ROUTES=worksop-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (22
December, 906 s, rerun after moving challenge 8's direction past Claylands Lane): the rules; the way and every road user clear of the parked cars; driven with the right answers with
no traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no faults, 16 of 16 pauses
as depicted, nothing hit, nothing off the road, no red light run; closest scripted road user 2.35 m (the cyclist passing
the car at the kerb). Listed: "Worksop route 3" on the decision routes screen.

## Route 4: Shireoaks Row and Rhodesia (scene `worksop-route-4`, 6.8 km)

West and south, then back up the A57. Right out of the service road on to Coach Road, left at its end on to Shireoaks
Common, Shireoaks Row, left at its end on to Shireoaks Road, east under the A57 into Rhodesia (pulling up and moving
off), the third exit at the Shireoaks Road roundabout, Sandy Lane to the A57 roundabout, the third exit on to the A57
north, the first exit at the A57 roundabout at Shireoaks Common, left into Coach Road and left into the service road.
Route map: `content/sources/pass2/worksop/worksop-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | The end of Coach Road, left on to Shireoaks Common (53.325389, -1.156982) | A white car coming along Shireoaks Common from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 2 | The end of Shireoaks Row, left on to Shireoaks Road (53.322646, -1.170578) | A grey car coming along Thorpe Lane from the right, on into Shireoaks Road | Mirrors, signal left; look right, give way; look both ways again, go |
| 3 | Pull up on Shireoaks Road in Rhodesia, past Dormer Drive (53.314329, -1.148047) | A cyclist behind | Choose the straight clear of the side roads, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past, on along Shireoaks Road | Mirror and blind spot, wait; again, go |
| 5 | The Shireoaks Road roundabout, third exit on to Sandy Lane (53.311931, -1.141185) | A blue car coming round from Sandy Lane, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | The A57 roundabout at Sandy Lane, third exit on to the A57 north (53.310718, -1.142006) | A red car coming round from the A57 north, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | The A57 roundabout at Shireoaks Common from the A57 south, first exit (53.323423, -1.154791) | A black car coming round from Claylands Avenue, on the right, off on to Shireoaks Common ahead | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Shireoaks Common, left into Coach Road (53.325322, -1.156632) | A pedestrian walking across the mouth of Coach Road | Mirrors, signal left; give way to them; check and go |

**The mix**: emerging left (1, 2), the pull-up and move-off pair (3, 4), roundabouts (5, 6, 7) and a left turn with
someone crossing the side road (8). **Not on route 4: traffic lights, a crossing, a mini-roundabout, emerging right and
a right turn across oncoming traffic** (route 1 has the Babbage Way lights and crossing and the Sandy Lane
mini-roundabout; route 3 the Raymoth Lane lights, the Valley Road zebra, emerging right and the right turn into Valley
Road). West of the A57 the roads are country lanes and estate roads with no lights or crossings.

**Known junctions**: 3 of 8: the Shireoaks Road roundabout (5), the A57 roundabout at Sandy Lane (6; the checker
counts it by the Shireoaks Road roundabout, 200 m away) and the A57 roundabout at Shireoaks Common (7).

**Overlap**: 57% of 6.8 km on likely roads (Shireoaks Road 2.50 km, Shireoaks Common 1.15, Coach Road 0.60, Shireoaks
Row 0.27, Sandy Lane 0.24). Not on any source: the A57 between the two roundabouts (1.0 km, named only by its number on
the map).

**Different from routes 1 to 3**:
- **The end of Coach Road**: routes 1 to 3 turn right there towards the A57 with no challenge; route 4 turns left,
  with a challenge.
- **Shireoaks Row and Shireoaks Road**: route 1 drives them west and north back to the centre with no challenge; route 4
  drives them the other way, with challenges at the end of Shireoaks Row and in Rhodesia.
- **The Shireoaks Road roundabout**: route 1 goes ahead through it from Sandy Lane; route 4 comes in from Shireoaks Road
  and takes the third exit.
- **The A57 roundabout at Shireoaks Common**: route 1 comes in from Shireoaks Common, route 2 from Shireoaks Common and
  Claylands Avenue; route 4 comes in from the A57 south, the first route to.
- **Coach Road**: route 1's challenge 8 is the right turn in from the west across an oncoming car; route 4's is the
  left turn in from the A57 side, with someone crossing.
- Route 4's alone: the A57 roundabout at Sandy Lane and the A57 north from it.

### Checker (route 4)

`node tools/centres/check_route.mjs worksop-4`: passes (6.8 km, 57% on likely roads, 3 of 8 at known junctions,
spacing met); not on the route: lights, a mini-roundabout, emerging right, a right turn and a crossing, as above.

### Drives (route 4)

`ROUTES=worksop-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (22
December, 516 s, the second run): the rules; the way and every road user clear of the parked cars; driven with the right
answers with no traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no faults,
16 of 16 pauses as depicted, nothing hit, nothing off the road; closest scripted road user 2.39 m (the cyclist passing
the car at the kerb). Listed: "Worksop route 4" on the decision routes screen.

## Open items

- The address on gov.uk's centre finder; where tests start and finish at The Point.
- A source naming roads from the current centre (every list found is from Slack Walk).
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
