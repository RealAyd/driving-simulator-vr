# Sidcup decision routes

Four "Decisions only" practice routes from the Sidcup (London) test centre at 2 Crayside, Five Arches Business Estate,
Maidstone Road, Sidcup DA14 5AG (DVSA's centre data as quoted on passrates.uk, matched by drivingtesttips.biz's centre
page; gov.uk's centre finder refused this machine: *to recheck on the gov.uk centre finder*). Two routes per centre (the
owner's decision, 8 December 2026; `../ROUTE2_BUILD_BRIEF.md`). Built from OpenStreetMap data and the published
evidence in `content/sources/pass2/sidcup-london-evidence.json`, December 2026. Practice routes, not confirmed test
routes. How it was chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The postcode's point is the position we were given, and OpenStreetMap has a building tagged DA14
5AG (way 535431725) about 50 m from it on the estate. The estate's roads are unnamed service ways: the estate road (way
7954471), a one-way way out to Maidstone Road (way 189950831) and a one-way way in beside it (way 37248795). All three
are named "Driving Test Centre" in `osm-patches.json` and added to the scene by their ids. The route starts on the
estate road, facing the way out, and turns left on to Maidstone Road. It comes back along Foots Cray High Street and
Maidstone Road, turns left into the way in and finishes on the estate road about 85 m short of the start: the route
planner always runs a route on 80 m past its last junction. *To confirm: which unit the centre is in, and where tests
start and finish.*

**Evidence.** Every road and junction in the evidence file is *likely*: one route-list publisher (drivingtesttips.biz,
routes 1 to 13). Its lists start and end at an older centre by St Johns Road in the middle of Sidcup, about 1.4 km
north-west, so by the rules they count for roads further out only, never for how a route leaves and returns. The roads
round the new site were "further out" then and are on the lists. Nothing first-hand names a road (one learner's account
describes the kinds of road only; the searches returned nothing from this machine).

**Evidence read for routes 3 and 4 (21 December 2026, the owner's standard point 1).** routepov.com/centres/sidcup: 30 GPS
traces of real tests from this centre (7.1 to 15 miles, about 26 minutes, updated 15 September 2026); the roads they use
most: Maidstone Road 30 of 30, Foots Cray High Street 24, High Street 19, Main Road 15, Sidcup By-pass 15, Cray Road 14,
Crittall's Corner 14, Station Road 14 (single traces not read). First-hand evidence from the current site: Sidcup's High
Street counts as a likely road for route 3. fskdriving.co.uk/test-routes/sidcup: no page (404). YouTube: the search
results could not be read from this machine, so no video is counted.

## Route 1: Ruxley Corner and Rectory Lane (scene `sidcup-london-route-1`, 6.0 km)

Out of the test centre's way out left on to Maidstone Road, first exit at the Ruxley Corner roundabout on to North Cray
Road (a 40 mph dual carriageway, over its signal crossing), left into St James Way, right into Ellenborough Road and
round it, pulling up and moving off past Harvill Road, then Palm Avenue and right at its end on to Maidstone Road, along
Foots Cray High Street, right at the Foots Cray lights into Rectory Lane, left at the mini-roundabout by The Drive into
Knoll Road, left at its end on to Sidcup Hill, over the zebra crossing, ahead at the Foots Cray lights and along Foots
Cray High Street to the way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, left out of the way out on to Maidstone Road | An orange car coming along Maidstone Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Ruxley Corner roundabout, first exit on to North Cray Road | A black car coming round from Edgington Way, from the right | Mirrors, signal left; look right, give way; look right again, go |
| 3 | Pull up on Ellenborough Road, past Harvill Road | Harvill Road's mouth; cars parked further down | Choose the straight past the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming down Ellenborough Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Palm Avenue, right on to Maidstone Road | A blue car coming along Maidstone Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Foots Cray High Street at the Foots Cray lights, right into Rectory Lane (traffic lights) | Green; a grey car coming down Sidcup Hill opposite, straight over | Mirrors, signal right, position; wait in the junction; look into Rectory Lane, go |
| 7 | Rectory Lane at the mini-roundabout by The Drive, left into Knoll Road | A green car coming down The Drive, from the right, turning right round it | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Sidcup Hill, the zebra crossing by Middleton Avenue | A pedestrian stepping on from the car's side | Interior mirror, slow down, wait; check both ways, go |

**The mix** (rule 4), all of it: traffic lights and a right turn across oncoming traffic (6), a large roundabout (2), a
mini-roundabout (7), emerging left (1) and right (5), a pedestrian crossing (8) and the pull-up and move-off pair (3,
4).

**Known junctions** (rule 3): the checker counts 4 of 8: Ruxley Corner (2), the end of Palm Avenue (5), the Foots Cray
lights (6) and the Rectory Lane / Knoll Road / The Drive mini-roundabout (7). Also on the route, driven: North Cray Road
and St James Way, the end of Knoll Road on Sidcup Hill, and the Foots Cray lights again on the way back. Not used:
Crittall's Corner, Edgington Way and Sevenoaks Way to the south, and Bexley Lane and Hurst Road to the north, which a
second route could take.

**Overlap** (rule 3): 94% of 6.0 km on likely roads (Rectory Lane 1.15 km, North Cray Road 0.96, Maidstone Road 0.79,
Ellenborough Road 0.64, Sidcup Hill 0.61, Knoll Road 0.42, Foots Cray High Street 0.36, St James Way 0.36). Not named:
the test centre's own roads and the roundabout's ring.

**Not copied.** One stretch runs in the order the lists run it: North Cray Road, St James Way, Ellenborough Road, Palm
Avenue and the right turn at its end, about 1.5 km. The map allows no other: the North Cray estate joins North Cray
Road only at St James Way and Maidstone Road only at Palm Avenue. Nothing else follows a list, and no list starts where
this route does.

## Route 1: checker

`node tools/centres/check_route.mjs sidcup-london-1`: passes (6.0 km, 94% on likely roads, 4 of 8 at known junctions,
spacing met, the whole mix).

## Route 1: choices

- **Why this route.** The way out is fixed by the map. Left leads to Ruxley Corner, the lists' roundabout, then the one
  way through the North Cray estate gives a quiet street for the pull-up and an emerging right turn on to a main road.
  West of the centre the Foots Cray lights give a right turn across oncoming traffic on green, Rectory Lane leads to the
  mini-roundabout the lists use, and Knoll Road and Sidcup Hill bring the car back over a zebra without repeating a
  road until the lights.
- **The pull-up.** Ellenborough Road has cars parked on the car's side above Harvill Road and again further down; the
  pull-up is on the clear stretch 30 m past Harvill Road, so the cyclist has room to pass (2.3 m from the car's middle).
- **Left out.** The Sidcup By-pass (A20) and Crittall's Corner, which most lists use and the publisher's centre page
  expects (a dual carriageway is on the route as North Cray Road instead, and a country lane as Rectory Lane); the
  zebra on Maidstone Road beside the centre (driven over on the way back, 20 m before the way in); the signal crossing
  on North Cray Road (driven).

## Route 2: Crittall's Corner and Midfield Way (scene `sidcup-london-route-2`, 4.5 km)

Out of the test centre's way out right on to Maidstone Road, along Foots Cray High Street, left at the Foots Cray
lights into Cray Road, the second exit at Crittall's Corner on to Sevenoaks Way, over its signal crossing, right into
Midfield Way, pulling up and moving off past the bus stop, right at the Bostall Road mini-roundabout, right at the next
one into Valley Road, round Valley Road to Midfield Way and left on to Sevenoaks Way, Crittall's Corner again (first
exit, Edgington Way), Edgington Way to Ruxley Corner, the first exit on to Maidstone Road, and right into the test
centre's way in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right out of the way out on to Maidstone Road | An orange car coming along Maidstone Road from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Foots Cray High Street at the Foots Cray lights, left into Cray Road (traffic lights) | Red, then green | Mirrors, signal left, slow down; wait at the line; on green look right and check the left mirror, go |
| 3 | Crittall's Corner, second exit (ahead) on to Sevenoaks Way | A black car coming round off the Sidcup By-pass slip road, from the right, going off on Edgington Way | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | Sevenoaks Way, the signal crossing by Kemnal Technology College | Lights red, a pedestrian crossing from the island on the right | Interior mirror, stop; on green interior mirror, go |
| 5 | Pull up on Midfield Way, past the bus stop | | Choose past the bus stop, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | A cyclist coming along Midfield Way behind, past the car | Mirror and blind spot, wait; again, go |
| 7 | Ruxley Corner from Edgington Way, first exit on to Maidstone Road | A green car coming round from Sandy Lane, from the right | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Maidstone Road, right into the test centre | A grey car coming the other way along Maidstone Road from Foots Cray | Mirrors, signal right; wait; check the way in, turn |

**The mix**: traffic lights (2, and 4), a pedestrian crossing (4, a signal crossing), a roundabout (3, 7), emerging
right (1), a right turn across oncoming traffic (8) and the pull-up and move-off pair (5, 6). **Not on this route as a
challenge**: a mini-roundabout (the car drives round both Bostall Road mini-roundabouts; route 1 has the one by The
Drive as a challenge, and here the first is 290 m past the Midfield Way turn, too close for the spacing after the
signal crossing and the pull-up) and emerging left (route 1 has it, leaving the test centre).

**Known junctions** (rule 3): the checker counts 3 of 8: the Foots Cray lights (2), Ruxley Corner (7), and the right
turn into the test centre (8), which it places at the Palm Avenue / Maidstone Road junction because the direction is
given 60 m from it (the turn itself is at the test centre, not a known junction). Crittall's Corner (3), which four of
the source's lists name, is the second known junction a challenge is at: the checker misses it because the challenge
stops at the give way line 65 m from the roundabout's middle (it counts within 60 m). Honestly counted, 3 of 8 (2, 3,
7).

**Overlap** (rule 3): 75% of 4.5 km on likely roads (Sevenoaks Way 0.78 km, Edgington Way 0.69, Cray Road 0.67,
Maidstone Road 0.54, Valley Road 0.29, Midfield Way 0.24, Foots Cray High Street, Bostall Road). Not named: the test
centre's own roads (0.32 km), the two roundabouts' rings (0.31 km) and The Avenue between the mini-roundabouts.

**The two routes together**: route 2 leaves the other way (right, west) and comes back the other way (from Ruxley
Corner, right into the way in, where route 1 comes from Foots Cray and turns left). They share Maidstone Road beside
the centre and the Foots Cray lights (driven through on route 1, a challenge on route 2 from a different approach and
turn), and Ruxley Corner (route 1 from Maidstone Road to North Cray Road, route 2 from Edgington Way to Maidstone Road).
16 different scenarios.

**Not copied.** No stretch runs in a list's order beyond what the roads force: the lists use Cray Road, Crittall's
Corner, Sevenoaks Way, Midfield Way, Bostall Road and Valley Road in several orders, from the old centre in the middle
of Sidcup.

## Route 2: checker

`node tools/centres/check_route.mjs sidcup-london-2`: passes.

```
sidcup-london-2 (Sidcup: Crittall's Corner and Midfield Way): 4.5 km
  On confirmed or likely roads: 75%
  1. leave-test-centre            emerging-right             0 m
  2. foots-cray-lights            lights                   441 m (+441)  at Foots Cray lights
  3. crittalls-roundabout         roundabout              1126 m (+685)
  4. sevenoaks-crossing           lights+crossing         1440 m (+314)
  5. midfield-pull-up             pull-up                 1812 m (+372)
  6. midfield-move-off            move-off                1895 m (+83)
  7. ruxley-roundabout            roundabout              3985 m (+2090)  at Ruxley Corner roundabout
  8. centre-right                 right-turn              4302 m (+317)  at Palm Avenue / Maidstone Road junction
  At known junctions: 3 of 8
  Mix: not on this route: mini-roundabout, emerging-left
```

## Route 2: choices

- **Why this route.** Right out of the way out is the other way from route 1, towards Foots Cray; the lights there
  lead south down Cray Road to Crittall's Corner, the lists' other big roundabout, which route 1 does not reach. South
  of it Sevenoaks Way gives a signal crossing, and Midfield Way a quiet bus-route straight for the pull-up with a bus
  stop to choose past. Valley Road brings the car back to Sevenoaks Way, and Edgington Way to Ruxley Corner from the
  other side, so the route comes home from the east and turns right into the centre.
- **Crittall's Corner** is a roundabout with the Sidcup By-pass (A20) passing over it and lights only where the
  by-pass's westbound slip road joins the ring: the car's way in from Cray Road and its way round the east and south
  sides have none. The black car is set off just past the slip road's lights. On the way back the car goes round the
  west side, through those lights, to Edgington Way, without a challenge.
- **Left out.** The Sidcup By-pass itself (70 mph), the Midfield Way right turn as a challenge (the dual carriageway's
  two halves meet at a single point on the map just north of it, so the car waiting to turn stands on the line the
  oncoming traffic takes: driven, not a challenge), and the Maidstone Road zebra beside the way out (driven over 25 m
  after the first challenge).

## Found on the map

- **The centre's roads** are unnamed service ways, named "Driving Test Centre" in `osm-patches.json` and added to the
  scene by their ids; the way out and the way in are separate one-way arms meeting Maidstone Road side by side.
- **The road at the way out is Maidstone Road** (it becomes Foots Cray High Street about 150 m west).
- **The North Cray estate has one way through** (above); the Chambers Avenue link to North Cray Road is a service road
  and was not used.
- **Rectory Lane is a single track for 760 m** up to Bexley Lane (`lanes=1` on the map, 3.2 m wide in the scene): the
  car meets nothing on it, because background traffic is kept out while it is there.
- **The first scene was too small to the east** for the St James Way junction: it was rebuilt centred 85 m further
  east.

- **Route 2: Crittall's Corner** has the Sidcup By-pass on a bridge over it and lights only where the by-pass's
  westbound slip road joins the ring; the car's way in from Cray Road and round the east and south sides has none.
- **Route 2: Sevenoaks Way's two halves** meet at one point on the map just north of Midfield Way, so for about 60 m the
  two directions' lanes overlap: the right turn into Midfield Way is driven, not a challenge, and the way back past it
  is kept quiet.
- **Route 2: Cray Road's last 120 m before Crittall's Corner** is a one-lane one-way piece: the line is kept 2.2 m left
  there so the car stays on it; and into the 2.8 m way in, 0.75 m right.

## Drives

`ROUTES=sidcup-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: all 6 pass (the
authoring rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with
Skip ahead), 12 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its point,
nothing hit, nothing off the road, no red light run, the closest scripted road user over 2.2 m.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): with traffic, the car stood face to face with a background car on
Rectory Lane's single track (now kept quiet from the lights until the car is out of it), and its front swung within a
hand's width of a car waiting at the end of St James Way as it turned in off North Cray Road (that junction is now kept
quiet until the car is round the corner). While those two stretches are kept quiet, Skip ahead is not offered on them
(North Cray Road and Rectory Lane). Tested on the engine at commit 0ba9fb2; to be driven again on the latest traffic
engine after merging.

Route 2: `ROUTES=sidcup-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the authoring
rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14, and with Skip
ahead), 4.5 minutes. Fixed on the way (`HOW_WE_BUILT_IT.md`, route 2): three places the car left the carriageway (Cray
Road before Crittall's Corner, the left turn out of Midfield Way, the right turn into the way in), and, with traffic, a
car out of Cornwall Drive meeting the car and the car standing for good at the Midfield Way junction: the way back from
the move-off to Crittall's Corner is kept quiet, and Skip ahead is not offered on it.

## Route 3: Sidcup Hill and Watery Lane (scene `sidcup-london-route-3`, 5.1 km)

West, through Sidcup itself. Right out of the way out on to Maidstone Road, ahead at the Foots Cray lights and up Sidcup
Hill, along the High Street over the Church Road mini-roundabout, left at the Elm Road lights, down Elm Road and
Chislehurst Road over its signal crossing, left into Frognal Avenue, along Watery Lane (pulling up and moving off), Cray
Road north, right at the Foots Cray lights and Maidstone Road back to the way in. Route map:
`content/sources/pass2/sidcup-london/sidcup-london-route-3.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, right out of the way out on to Maidstone Road (51.417146, 0.122169) | A white van coming along Maidstone Road from the left, in the lane the car joins | Mirrors, signal right; look both ways, give way; look both ways again, go |
| 2 | Foots Cray High Street, ahead at the Foots Cray lights up Sidcup Hill (51.418506, 0.118358) | Red | Interior mirror, slow down, stop at the line; on green, look both ways, go |
| 3 | The High Street, ahead at the Church Road mini-roundabout (51.425040, 0.105399) | A blue car coming the other way, turning right round it into Church Road | Interior mirror, no signal; look right, give way; look right again, go |
| 4 | The High Street, left at the Elm Road lights (51.426421, 0.101262) | Red | Mirrors, signal left, stop at the line; on green, check the crossing and the left side, go |
| 5 | Chislehurst Road, the signal crossing by Frognal Avenue (51.420722, 0.099415) | Red; a pedestrian crossing from the island into the car's lane | Interior mirror, slow down, wait at the line; check both ways, go |
| 6 | Pull up on Watery Lane, between Frognal Place and Townshend Close (51.416368, 0.105389) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past, on along Watery Lane | Mirror and blind spot, wait; again, go |
| 8 | Cray Road, right at the Foots Cray lights on to Foots Cray High Street (51.418452, 0.117786) | Red | Mirrors, signal right, stop at the line; on green, look both ways and across to Sidcup Hill, go |

**The mix**: traffic lights (2, 4, 8), a right turn at lights (8), a pedestrian crossing at lights (5), a mini-roundabout
(3), emerging right (1) and the pull-up and move-off pair (6, 7). **Not on route 3: a roundabout and emerging left**
(routes 1 and 2 have both: Ruxley Corner, Crittall's Corner, and left out of the way out).

**Known junctions**: 2 of 8 by the checker: the Foots Cray lights, met twice from two different arms (2 ahead from Foots
Cray High Street, 8 right from Cray Road). Route 1 turns right there from Foots Cray High Street, route 2 left.

**Overlap**: 58% of 5.1 km on likely roads (Sidcup Hill 1.00 km, Cray Road 0.60, the High Street 0.45, Chislehurst Road
0.40, Foots Cray High Street 0.36, Elm Road, Maidstone Road). Not named by any source: Watery Lane (0.81 km) and Frognal
Avenue (0.49 km), the one way from Chislehurst Road back to Cray Road short of the Sidcup By-pass (the By-pass and its
Frognal Corner junction are at the scene's edge).

**Different from routes 1 and 2**:
- **Leaving**: route 2 also turns right out of the way out, with a car from the right; route 3's van comes from the left,
  in the lane the car joins. Route 1 turns left.
- **The Foots Cray lights**: routes 1 and 2 turn right and left there from Foots Cray High Street; route 3 goes ahead up
  Sidcup Hill (2) and comes back to them from Cray Road (8).
- **Sidcup Hill**: route 1 comes down it from Knoll Road with a zebra challenge; route 3 drives up it to the High Street,
  its zebras driven through.
- **Cray Road**: route 2 drives it south to Crittall's Corner; route 3 drives its northern half north to the lights.
- Route 3's alone: the High Street and its Church Road mini-roundabout, the Elm Road lights, Elm Road, Chislehurst Road,
  Frognal Avenue and Watery Lane.

### Checker (route 3)

`node tools/centres/check_route.mjs sidcup-london-3`: passes (5.1 km, 58% on likely roads, 2 of 8 at known junctions,
spacing met); not on the route: a roundabout and emerging left, as above.

### Drives (route 3)

`ROUTES=sidcup-london-3 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (21
December, 526 s): the rules; the way and every road user clear of the parked cars; driven with the right answers with no
traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no faults, every pause as
depicted, nothing hit, nothing off the road, no red light run; the closest scripted road user the cyclist passing the car
pulled up (2.5 m). Fixed on the way: turning off Chislehurst Road into Frognal Avenue (one lane, 3 m) the car's line ran
over the kerb on the corner and then the footway; moved 1.3 m left through the turn.

## Route 4: Rectory Lane and Bexley Lane (scene `sidcup-london-route-4`, 6.6 km)

North, through the estates between Foots Cray and Albany Park. Right out of the way out on to Maidstone Road, right at the
Foots Cray lights into Rectory Lane, right into Bexley Lane and up it over its zebra crossing by Heatherside Road, right
into Longmead Drive, Kimberley Drive to its roundabout, the third exit on to Maylands Drive, left into Royal Road, left on
to Bexley Lane, back down Bexley Lane and along Rectory Lane (pulling up and moving off), left at the Foots Cray lights
and Maidstone Road back to the way in. Route map: `content/sources/pass2/sidcup-london/sidcup-london-route-4.png`.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Foots Cray High Street, right at the Foots Cray lights into Rectory Lane (51.418573, 0.118223) | Red | Mirrors, signal right, stop at the line; on green, look across to Sidcup Hill and into Rectory Lane, go |
| 2 | Rectory Lane, right into Bexley Lane (51.425100, 0.113735) | A grey car coming along Rectory Lane the other way | Mirrors, signal right, position; give way; check Bexley Lane, go |
| 3 | Bexley Lane, the zebra crossing by Heatherside Road (51.431275, 0.120453) | A pedestrian stepping on from the car's side | Interior mirror, slow down; give way; look both ways along it, go |
| 4 | Kimberley Drive at its roundabout, third exit on to Maylands Drive (51.431940, 0.127384) | A blue car coming round from Maylands Drive on the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | The end of Royal Road, left on to Bexley Lane (51.431991, 0.120892) | A red car coming down Bexley Lane from the right, in the lane the car joins | Mirrors, signal left; look right, give way; look both ways again, go |
| 6 | Pull up on Rectory Lane, south-east of Bexley Lane (51.424164, 0.115585) | A cyclist behind | Choose the straight clear of the junctions, mirrors, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past, on along Rectory Lane | Mirror and blind spot, wait; again, go |
| 8 | Rectory Lane, left at the Foots Cray lights on to Foots Cray High Street (51.418804, 0.118184) | Red | Mirrors, signal left, stop at the line; on green, check the crossing and the left side, go |

**The mix**: traffic lights (1, 8), right turns (1 at lights, 2 into a side road), a zebra crossing (3), a roundabout
(4), emerging left (5) and the pull-up and move-off pair (6, 7). **Not on route 4: a mini-roundabout and emerging right**
(route 3 has both: the Church Road mini-roundabout and right out of the way out).

**Known junctions**: 2 of 8 by the checker: the Foots Cray lights, met from two arms (1 right from Foots Cray High Street,
8 left from Rectory Lane). Route 1 also turns right there into Rectory Lane; route 4 is the first to come back out of
Rectory Lane there.

**Overlap**: 90% of 6.6 km on likely roads (Rectory Lane 2.12 km, Bexley Lane 2.08, Longmead Drive 0.44, Foots Cray High
Street 0.36, Maylands Drive 0.30, Maidstone Road). Not named by any source: Kimberley Drive (0.31 km) and Royal Road.

**Different from routes 1 to 3**:
- **Leaving**: right out of the way out as routes 2 and 3, but not a challenge on route 4.
- **The Foots Cray lights**: route 4 turns right into Rectory Lane (as route 1) and comes back left out of it (no route
  before).
- **Rectory Lane**: route 1 drives it to the Knoll Road mini-roundabout; route 4 turns off it into Bexley Lane.
- Route 4's alone: Bexley Lane and its zebra, Longmead Drive, Kimberley Drive and its roundabout, Maylands Drive and Royal
  Road; pulling up on Rectory Lane.

### Checker (route 4)

`node tools/centres/check_route.mjs sidcup-london-4`: passes (6.6 km, 90% on likely roads, 2 of 8 at known junctions,
spacing met); not on the route: a mini-roundabout and emerging right, as above.

### Drives (route 4)

`ROUTES=sidcup-london-4 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 passed (21
December, 779 s): the rules; the way and every road user clear of the parked cars; driven with the right answers with no
traffic, with traffic patterns 4 and 14, and with Skip ahead. Without traffic: a pass with no faults, every pause as
depicted, nothing hit, nothing off the road, no red light run; the closest scripted road user the grey car passing the
car waiting to turn into Bexley Lane (2.3 m). Fixed on the way (`HOW_WE_BUILT_IT.md`): five corners and bends where the
line left the carriageway, the Kimberley Drive splitter islands, the pull-up moved off Longmead Drive's parked cars, and
Rectory Lane's narrow bends kept clear of oncoming traffic while the car is on them. Listed: "Sidcup route 4" on the
decision routes screen.

## Open items

- The address on gov.uk's centre finder; which unit the centre is in, and where tests start and finish.
- A source for the current site (the lists predate the move), and a first-hand one.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Both routes played in the app and every paused picture checked; then staging and the owner's drive.
- Route 2: whether tests use Crittall's Corner and the Midfield Way estate from the current site.
