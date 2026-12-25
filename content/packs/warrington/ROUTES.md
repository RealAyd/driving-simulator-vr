# Warrington decision routes

Two "Decisions only" practice routes from the Warrington test centre at Warrington Borough Council Orford Day Centre,
Festival Avenue, Warrington WA2 9EP (DVSA's centre data as quoted on passrates.uk, checked 5 December 2026; gov.uk's
finder could not be reached from this machine). Two routes per centre (the owner's decision, 8 December
2026); together they carry the whole mix. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/warrington-evidence.json`, December 2026. Practice routes, not confirmed test routes. How they
were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** OpenStreetMap has "Warrington Driving Test Centre" (node 11232602453) at exactly the position we
were given, in the Orford Community Hub. Its car park is reached only from Capesthorne Road, by a short unnamed service
road (way 1024277754) and the car park's own road behind it (way 932331385, tagged private). Both were added to the
scene by a map fix (`osm-patches.json`: named "Driving Test Centre", the private tag dropped). Both routes start in the
car park facing the way out; route 1 turns left on to Capesthorne Road, route 2 right. Route 1 comes back by Park Road and finishes on
Capesthorne Road 80 m past the Park Road junction, about 120 m short of the way in: the route planner always runs a
route on 80 m past its last junction, and a turn into the car park would pass the start point again. Route 2 comes back through Poplars Island and finishes on
Capesthorne Road short of the way in, for the same reason. *To confirm:
where tests start and finish (the car park, or the kerb on Capesthorne Road).*

**Evidence.** 7 confirmed and 49 likely roads, from one free route list (Drive A Test, not first-hand), a driving
school's guide (Asia Driving School) and two weaker pages (RouteBuddy, Ashley Neal). Nothing first-hand was found. Two
junctions are named in reach: the test centre's way out on to Capesthorne Road and the Padgate Lane / Station Road /
Green Lane mini-roundabout.

## Route 1: Capesthorne Road and Padgate (scene `warrington-route-1`, 5.3 km)

Out of the test centre left on to Capesthorne Road, ahead at the Poplars Island roundabout, north-east along
Capesthorne Road (pulling up and moving off past Barrow Avenue, then the zebra crossing by Greenwood Crescent), right at
the Capesthorne Road roundabout on to Blackbrook Avenue, south through the lights and ahead at the Padgate roundabout,
on along Blackbrook Avenue and Station Road, right at the mini-roundabout into Padgate Lane, west along Padgate Lane,
right at the Orford Road lights, along Orford Road through the Birchwood Way lights, the second exit at the Hilden Place
roundabout on to Orford Green, through the Hallfields Road lights, School Road, right into Birtles Road, left into
Burton Road, left on to Park Road and right out of Park Road on to Capesthorne Road towards the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left out of the way out on to Capesthorne Road | An orange car coming along Capesthorne Road from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Capesthorne Road, past Barrow Avenue | Barrow Avenue behind, Avery Close ahead | Choose the straight past Barrow Avenue, mirrors, signal; handbrake, neutral, cancel signal |
| 3 | Move off | A cyclist coming along Capesthorne Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 4 | Capesthorne Road, the zebra crossing by Greenwood Crescent | A pedestrian stepping on from the car's side | Interior mirror, slow down; wait; look both ways, go |
| 5 | Station Road, right at the mini-roundabout into Padgate Lane | A green car coming along Padgate Lane from the right, over the mini-roundabout into Green Lane | Mirrors, signal right; look right, give way; look right, go |
| 6 | Padgate Lane, right at the Orford Road lights on to Orford Road | A grey car coming down Oakwood Avenue opposite, straight over on green | Mirrors, signal right, position; wait in the junction; look into Orford Road, go |
| 7 | Orford Road, second exit at the Hilden Place roundabout on to Orford Green (Smith Drive is the first) | A black car coming round from Hilden Road, on the right | Interior mirror, no signal until past Smith Drive; look right, give way; look right, go |
| 8 | Park Road, right on to Capesthorne Road | A blue car coming along Capesthorne Road from the right, in the near lane | Mirrors, signal right; look right, give way; look right and left, go |

**The mix** (rule 4): all of it. Traffic lights and a right turn across oncoming traffic (6), a roundabout (7), a
mini-roundabout (5), emerging left (1) and right (8), a pedestrian crossing (4) and the pull-up and move-off pair
(2, 3).

**Known junctions** (rule 3): the checker counts **2 of 8**: the way out (1) and the Padgate Lane mini-roundabout (5).
This is not met, and cannot be in this area: the evidence names only three junctions or features near the centre, and
the third, the Scotland Road bus gate, is in the town centre, out of reach, and a bus gate rather than a junction to
decide at. The other places the pages name are too vague to place (the Winwick Road roundabout and the Sankey Way
roundabout: each road has several, 2 to 3 km west, beyond the scene; "the A57 junctions"). The route lists name roads,
not turns, so no junction can be taken from them. Every other challenge is on a confirmed or likely road: the Orford
Road lights where Padgate Lane meets Orford Road (both in the evidence), the Hilden Place roundabout where Orford Road
meets Orford Green (both confirmed), and the end of Park Road on Capesthorne Road (both likely).

**Overlap** (rule 3): 93% of 5.3 km on confirmed or likely roads (Blackbrook Avenue 1.15 km, Capesthorne Road 1.07,
Padgate Lane 0.97, Orford Road 0.65, Orford Green 0.58, Birtles Road 0.19, Park Road 0.12). Not named: Burton Road
(0.13 km), Poplars Island and the car park's way out.

**Spacing** (rule 2): 300 m or more between challenges (the closest are 3 and 4, 332 m), the pull-up and move-off pair
apart.

## Route 1: checker

`node tools/centres/check_route.mjs warrington-1`:

```
warrington-1 (Warrington: Capesthorne Road and Padgate): 5.3 km
  On confirmed or likely roads: 93%
  1. leave-test-centre            emerging-left              0 m  at Test centre way out on to Capesthorne Road
  2. capesthorne-pull-up          pull-up                  468 m (+468)
  3. capesthorne-move-off         move-off                 528 m (+60)
  4. capesthorne-zebra            crossing                 860 m (+332)
  5. padgate-mini                 mini-roundabout         2290 m (+1430)  at Padgate Lane / Station Road / Green Lane mini-roundabout
  6. orford-road-lights           lights+right-turn       3290 m (+1000)
  7. hilden-roundabout            roundabout              3961 m (+671)
  8. park-road-emerge             emerging-right          5076 m (+1115)
  At known junctions: 2 of 8
  NOT MET: 2 of 8 at known junctions (at least 3)
```

Everything else is met. The one unmet rule is the area's, as above.

## Route 1: choices

- **Why this route.** The centre's only way out is on to Capesthorne Road, and the evidence's roads ring it:
  Capesthorne Road north-east to Blackbrook Avenue, Blackbrook Avenue and Station Road south to Padgate, Padgate Lane
  west to Orford Road, Orford Road and Orford Green back west, and School Road and Park Road home. Out by the north-east
  and back from the south-west drives each once.
- **Left out, right in.** Leaving, the hazard comes from the right in the lane the car joins; coming home out of Park
  Road it comes from the right in the lane the car crosses. Povey Road, which the lists name, also meets Capesthorne
  Road, but out of it the turn is left: Park Road, 45 m south, gives the emerging right turn the mix needs.
- **The lights.** The Orford Road lights are a small junction: the stop line is 10 m from the middle. The car waits just
  past the crossing, a little left of the middle of the road (a 0.6 m shift), so the grey car going straight over from
  Oakwood Avenue passes it 2.6 m from its middle. The whole set is held green (`lightsAll`).
- **The pull-up.** Capesthorne Road between Barrow Avenue and Avery Close: a straight 30 mph stretch with no cars parked
  in the scene; the car stops 87 m past Barrow Avenue, and the cyclist passes 2.7 m from its middle.
- **Left out.** Festival Avenue (a cul-de-sac the way out does not reach), Long Lane and the A49 Winwick Road to the
  west (a second route), Birchwood Way beyond its lights, and the town-centre roads.

## Route 1: found on the map

- **The way out** is a service road with no name, and the car park behind it is tagged private: both fixed in
  `osm-patches.json` so the scene keeps them.
- **The end of Park Road** on Capesthorne Road has no give way tag on the map; the challenge is authored as an emerging
  turn at the edge of Capesthorne Road all the same.
- **Oakwood Avenue** is one way into the Orford Road lights, so it is where the oncoming car comes from.
- **The Hilden Place roundabout** is a large gyratory (two lanes, about 70 m across) with Hilden Road leaving at the
  north and coming back in at the east.
- **Cars parked** along Capesthorne Road by the way out, on Burton Road and on Park Road; the car's line passes them.

## Route 1: drives

`ROUTES=warrington-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), 18 minutes on a shared machine, on the engine at commit 927949b. Without traffic: a pass with no faults,
every pause as depicted (the car within 0.2 m of each pause point, each road user within 0.4 m of its point), nothing
hit, nothing off the road, no red light run, the closest scripted road user 2.6 m (the grey car going straight over at
the Orford Road lights, past the car waiting to turn).

Fixed before the full run (`HOW_WE_BUILT_IT.md` section 5): a wheel over the pavement on the left turn out of the car
park's mouth, and the grey car's clearance at the lights.

## Route 2: Long Lane and Poplars Avenue (scene `warrington-route-2`, 3.1 km)

Out of the test centre right on to Capesthorne Road, Povey Road and School Road, right out of School Road on to Long
Lane, through the Beatty Avenue lights and the signal crossing, right into Fisher Avenue, left on to Sandy Lane, right
(third exit) at the Northway roundabout on to Howson Road (pulling up and moving off), right on to Poplars Avenue over its
zebra and its signal crossing, and through the Poplars Island roundabout on to Capesthorne Road towards the test centre
(finishing there, as route 1 does).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right on to Capesthorne Road | A blue car coming down Capesthorne Road from the left, from Poplars Island | Mirrors, signal right; look both ways, give way; look both ways again, go |
| 2 | School Road, right on to Long Lane | A pedestrian crossing Long Lane where the car turns in | Mirrors, signal right; wait; look right and left, go |
| 3 | Long Lane, right into Fisher Avenue | A white van coming along Long Lane the other way, going ahead | Mirrors, signal right; wait; look into Fisher Avenue, go |
| 4 | Northway roundabout, right (third exit) on to Howson Road | A black car coming round from Howson Road, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Pull up on Howson Road, in a gap between the parked cars | A grey car behind | Choose a gap clear of the parked cars, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The grey car coming past | Mirrors, wait; mirror and blind spot, go |
| 7 | Poplars Avenue zebra crossing | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 8 | Poplars Avenue signal crossing by Poplars Island | Red; a pedestrian crossing from the left | Interior mirror, then stop; on green, the interior mirror, then go |

**Who has priority there** is not on the map (no give way line on either road), so the question is one that is right whoever has it: turning in, wait for the person crossing the road the car turns into (2).

**The mix**: traffic lights at a pedestrian crossing (8), a zebra crossing (7), a roundabout (4), emerging right (1, 2),
a right turn across oncoming traffic (3), and the pull-up and move-off pair (5, 6). **No mini-roundabout or emerging
left on this route** (route 1 has the Padgate Lane mini-roundabout and the left turn out of the test centre): the west
side of the area has no mini-roundabout in reach, and the centre's way out is the one emerging turn either way.

**Known junctions**: the checker counts **1 of 8** (the way out). Not met, and it cannot be here, as for route 1: the
evidence names only the way out and the Padgate Lane mini-roundabout (route 1's) near the centre. Every challenge is on
a road the evidence names or its junction with one: Long Lane, Fisher Avenue, Sandy Lane, Northway (the roundabout),
Howson Road, Capesthorne Road; Poplars Avenue is not in the evidence file.

**Overlap** (rule 3): 68% of 3.1 km on confirmed or likely roads (Fisher Avenue 0.51 km, Howson Road 0.49, Long Lane
0.48, Capesthorne Road 0.29, School Road 0.18, Povey Road and the Northway roundabout). Not named: Poplars Avenue (0.83
km), the car park and Poplars Island.

**The two routes together**: route 1 goes north-east and east (Blackbrook Avenue, Padgate, Orford Road), route 2 west
(Long Lane, Fisher Avenue, the Northway roundabout, Poplars Avenue). They share the car park's mouth and Capesthorne
Road by it. 16 different scenarios.

## Route 2: checker

`node tools/centres/check_route.mjs warrington-2`: 3.1 km, 68% on confirmed or likely roads, spacing met (the closest
pair 302 m); not in the mix: mini-roundabout and emerging left, as above. One rule not met: 1 of 8 at known junctions
(the area's, as above).

## Route 2: choices

- **Why this loop.** Route 1 keeps east; the evidence's roads west of the centre (Long Lane, Fisher Avenue, Sandy Lane,
  Northway, Howson Road) make a short loop back by Poplars Avenue, which carries both its crossings.
- **Not Northway from Long Lane.** Long Lane meets the Northway dual carriageway in a knot of one-way pieces; the line
  into it crossed the pavement. Fisher Avenue, a plain T-junction 30 m past the Long Lane signal crossing, takes the
  right turn instead; that crossing is held green while the turn is in hand.
- **The pull-up.** Howson Road between the cars parked along it: an 85 m gap, the car stopping in the middle of it.
  Howson Road is kept free of background traffic from there to Poplars Avenue: there is no room to meet a car.

## Route 2: found on the map

- **The scene** is 1.7 km square round the loop, west of the test centre, with route 1's map fixes for the car park.
- **The blue car** leaving comes down Capesthorne Road in its lane (the road's centreline moved 1.5 m into it): the
  planner would not plan that short way for it.
- **The grey car** passing the car at the kerb on Howson Road keeps to its lane and moves out to 0.9 m right of the
  middle of the road round the car, then back.

## Route 2: drives

`CENTRE=warrington ROUTES=warrington-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead). The first run passed all but Skip ahead: after the move-off, a background car met the car face to face on
Howson Road between the parked cars and neither could pass. Howson Road is now kept quiet from the pull-up to Poplars
Avenue (`quietUntil`), then all 6 pass.

## Open items

- Recheck the address on gov.uk's finder when it can be reached; one listing gave a Winwick Road address (WA2 7NE).
- Where tests start and finish at the Orford Community Hub.
- A first-hand source (instructor video, learner account); and a third named junction in reach, for rule 3.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
