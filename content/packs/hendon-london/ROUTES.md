# Hendon (London) decision routes

Two "Decisions only" practice routes (two per centre, the owner's decision of 8 December 2026) from the Hendon test centre at
3 Aviation Drive, Beaufort Park, NW9 5TZ (the evidence file's address, checked 15 November 2026; the map's "DSA
Driving Test Centre" point is on Aviation Drive, off the Boulevard Drive / Caversham Road crossroads). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/hendon-london-evidence.json`, November 2026.
Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. The format:
`../ROUTE_FORMAT.md`.

**Start and finish.** Both routes start on Aviation Drive facing the crossroads and leave down Caversham Road to
Aerodrome Road, as every route in the old DVSA list leaves ("left" or "right" on to Aerodrome Road): route 1 left,
route 2 right. Route 1 comes back by Heritage Avenue and Boulevard Drive, route 2 by Aerodrome Road and Caversham Road;
both finish on Aviation Drive by the centre. *To confirm: that Caversham Road is
the way tests leave today.*

## Route 1: Greyhound Hill, The Burroughs and Watford Way (scene `hendon-london-route-1`, 4.5 km)

Out of the centre, Caversham Road, left on to Aerodrome Road, ahead at the Watford Way lights into Greyhound Hill
(over its zebra), Church End, right on to The Burroughs (pulling up and moving off), Watford Way north (by Station
Road), left at the lights into Aerodrome Road, right at the Grahame Park Way roundabout, Grahame Park Way, right into
Heritage Avenue, Boulevard Drive and back up Aviation Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Caversham Road, left on to Aerodrome Road | A blue car coming along Aerodrome Road from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Aerodrome Road at the Watford Way lights, ahead into Greyhound Hill | Red light | Interior mirror, slow down, no signal, wait at the line; on green, look along both carriageways, go |
| 3 | Church End, right on to The Burroughs | A blue van coming along Church Road from the left, going on down The Burroughs | Mirrors, signal right; look right and left, give way; look right, left and right, go |
| 4 | Pull up on The Burroughs, past Egerton Gardens | A cyclist behind | Choose past Egerton Gardens, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past, turning into Burroughs Gardens | Mirror and blind spot, wait; again, go |
| 6 | Watford Way at the Aerodrome Road lights, left turn over the pedestrian crossing in Aerodrome Road's mouth | Green; a pedestrian on the crossing | Mirrors, signal left; give way to the pedestrian; left mirror, look, go |
| 7 | Grahame Park Way roundabout from Aerodrome Road, third exit (right) | A black car coming round from Grahame Park Way | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Grahame Park Way, right into Heritage Avenue | A brown car coming the other way | Mirrors, signal right, position; wait for it; look into Heritage Avenue, go |

**The mix** (rule 4): lights (twice: ahead, and left with a pedestrian crossing), a large roundabout, emerging left
and right, a right turn across oncoming traffic, a pedestrian crossing, and the pull-up and move-off pair. **No
mini-roundabout**: none lies on these roads. The nearest (the Lanacre Avenue ones in Grahame Park, named in the
evidence, and Colindeep Lane's) are reached only by a second loop; with 8 challenges for 9 kinds, one kind has to go
or share a challenge, and the mini was the one left out (the Greyhound Hill zebra, driven over, is not a challenge:
the pedestrian crossing is at the Aerodrome Road lights instead).

**Known junctions**: the Aerodrome Road / Watford Way lights (2, 6) and the Grahame Park Way roundabout (7): 3 of 8.

**Overlap** (rule 3): 80% of 4.5 km on roads in the evidence file (Aerodrome Road 1.4 km, Watford Way 0.9 km, The
Burroughs 0.5 km, Greyhound Hill 0.4 km, Grahame Park Way, Church End). Not named anywhere: Caversham Road, Aviation
Drive, Boulevard Drive and Heritage Avenue (the centre's ways out and in).

## Route 1: checker output (`node tools/centres/check_route.mjs hendon-london-1`)

```
hendon-london-1 (Hendon route 1): 4.5 km
  On confirmed or likely roads: 80%
  1. leave-test-centre            emerging-left             20 m
  2. aerodrome-lights             lights                   420 m (+400)  at Aerodrome Road and Watford Way lights
  3. church-end-emerge            emerging-right          1200 m (+780)
  4. burroughs-pull-up            pull-up                 1520 m (+320)
  5. burroughs-move-off           move-off                1650 m (+130)
  6. aerodrome-left               lights+crossing         2650 m (+1000)  at Aerodrome Road and Watford Way lights
  7. gpw-roundabout               roundabout              3730 m (+1080)  at Aerodrome Road and Grahame Park Way roundabout
  8. heritage-right               right-turn              4040 m (+310)
  At known junctions: 3 of 8
  Mix: not on this route: mini-roundabout
```

## Route 1: found on the map

- **Five Ways Corner** (A1/A41) is a signal-controlled gyratory of one-way pieces: the engine does not see it as a
  roundabout. Left out, with the A1 beyond it.
- **Right from Aerodrome Road on to Watford Way southbound** is not a movement the junction offers (a slip from
  Greyhound Hill feeds that carriageway; the list never uses it): the route goes ahead into Greyhound Hill and comes
  back up Watford Way.
- **The Watford Way / The Burroughs / Station Road junction** is a set of slips the planner drives through by Station
  Road: driven, not used for a challenge.
- **The Aerodrome Road / Watford Way lights**: the link across the central reservation is a short unnamed way; it was
  named Aerodrome Road in the downloaded data (`osm-patches.json`) so the planner can go ahead into Greyhound Hill.
- **Lismore Boulevard's stub** off Aerodrome Road west of Heritage Avenue is 10 m long and leads only to a private road;
  background traffic turned into it and stood across its mouth. Dropped in the downloaded data.
- **Bristol Avenue's link on to Grahame Park Way** is mapped as one lane beside a contraflow bus lane; drawn 3.2 m wide,
  a car could not turn out of it without crossing the kerb. Given its two lanes in the downloaded data (found on the
  second route, since dropped; kept so the scene is the one the route was driven on).
- **The evidence file's junction positions** were the middle of a named road; the two the route uses were set to the
  junctions themselves.
- **Church End / The Burroughs**: whether Church End gives way to The Burroughs is taken from the map's layout (a side
  road on to a primary road); not surveyed.

## Route 2: Colindale Avenue, Montrose Avenue and Lanacre Avenue (scene `hendon-london-route-2`, 5.3 km)

Out of the centre, Caversham Road, right on to Aerodrome Road, left (first exit) at the Grahame Park Way roundabout into
Colindale Avenue, over its signal crossing and its zebra, right at the lights on to The Hyde, Burnt Oak Broadway, right
into Montrose Avenue (pulling up and moving off), right at the Montrose Avenue mini-roundabout into Lanacre Avenue, ahead
at the Heywood Avenue mini-roundabout, Lanacre Avenue round by Quakers Course, Bristol Avenue down to Grahame Park Way,
left (first exit) at the roundabout on to Aerodrome Road, left into Caversham Road and back up Aviation Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: Caversham Road, right on to Aerodrome Road | A orange car coming along Aerodrome Road from the right; then a blue car from the left, from Watford Way | Look right, signal right, give way; look left, give way; look right and left, go |
| 2 | Colindale Avenue signal crossing, past Booth Road | Red; a pedestrian stepping out from the left | Interior mirror, slow down; wait at the line; on green, check the crossing both ways, go |
| 3 | Colindale Avenue at the lights at The Hyde, turn right | Red; a pedestrian crossing the mouth of Colindale Avenue from the left | Mirrors, signal right, slow down; wait at the line; on green, right mirror and a look into The Hyde, go |
| 4 | Burnt Oak Broadway, right into Montrose Avenue | A grey car coming down Burnt Oak Broadway the other way, going ahead | Mirrors, signal right; wait in the mouth of the junction; look into Montrose Avenue, go |
| 5 | Pull up on Montrose Avenue, past Playfield Road and The Greenway | A cyclist behind | Choose a place on the straight, mirrors, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Lanacre Avenue at the Heywood Avenue mini-roundabout, ahead | A green car coming along Lanacre Avenue the other way, going round in front into Heywood Avenue | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Grahame Park Way roundabout, first exit on to Aerodrome Road | A black car coming round from Colindale Avenue, on its way to Aerodrome Road | Mirrors, signal left; look right, give way; look right again, go |

**The mix** (rule 4): lights (3, and the crossing's lights in 2), a large roundabout (8) and a mini-roundabout (7; the
one route 1 lacks), emerging right (1), a right turn across oncoming traffic (4, and right at the lights in 3), a
pedestrian crossing (2) and the pull-up and move-off pair (5, 6). **No emerging left on this route**: route 1 has it
(leaving the centre left). The one on this loop, Bristol Avenue's end on to Grahame Park Way, is a right turn through a
link across the central reservation, 120 m short of the roundabout, which is the challenge there.

**Known junctions: 2 of 8** (the Lanacre Avenue mini-roundabout, 7, and the Grahame Park Way roundabout, 8). **The rule
of 3 is not met, and the area cannot meet it** (rule 3, the owner's decision): of the evidence's known junctions in
reach, the Aerodrome Road / Watford Way lights are route 1's (twice), Five Ways Corner is a gyratory the engine cannot
drive (route 1, below), and the rest (Apex Corner, the Hale Lane, Bunns Lane and Brent Street mini-roundabouts, the
Deans Lane and Haley Road roundabouts, Queensbury Circle) are 2 to 4 km out. The Grahame Park Way roundabout is used
from Grahame Park Way here (route 1 comes to it from Aerodrome Road), so the two routes do not share a scenario.

**Overlap** (rule 3): 73% of 5.3 km on roads in the evidence file (Aerodrome Road 1.05 km, Lanacre Avenue 0.98,
Colindale Avenue 0.85, Montrose Avenue 0.82, The Hyde as Edgware Road 0.46, Grahame Park Way). Not named: Caversham
Road and Aviation Drive (the centre's way out and in), Bristol Avenue (0.25 km, the way from Lanacre Avenue down to
Grahame Park Way) and the A5's short unnamed pieces at The Hyde.

**The two routes together.** They leave in different directions on to Aerodrome Road (route 1 left, east to Watford
Way; route 2 right, west to Colindale and Burnt Oak) and share only the centre's way out and Aerodrome Road between
Caversham Road and Heritage Avenue. 16 different scenarios; between them every kind in the mix, the mini-roundabout
(route 1's gap) now on route 2. Known junctions used by the two: the Aerodrome Road / Watford Way lights, the Grahame
Park Way roundabout (from two arms) and the Lanacre Avenue mini-roundabout.

### Route 2: checker output (`node tools/centres/check_route.mjs hendon-london-2`)

```
hendon-london-2 (Hendon route 2): 5.3 km
  On confirmed or likely roads: 73%
  1. leave-test-centre            emerging-right             0 m
  2. colindale-crossing           lights+crossing          881 m (+881)
  3. hyde-lights                  lights+right-turn       1500 m (+619)
  4. montrose-right               right-turn              2201 m (+701)
  5. montrose-pull-up             pull-up                 2630 m (+429)
  6. montrose-move-off            move-off                2701 m (+71)
  7. heywood-mini                 mini-roundabout         3462 m (+760)  at Lanacre Avenue mini-roundabout
  8. gpw-roundabout               roundabout              4481 m (+1019)  at Aerodrome Road and Grahame Park Way roundabout
  At known junctions: 2 of 8
  Mix: not on this route: emerging-left
  NOT MET: 2 of 8 at known junctions (at least 3)
```

The one rule not met is the known junctions, explained above.

### Route 2: drives

`CENTRE=hendon-london ROUTES=hendon-london-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, the right answers without traffic, traffic patterns 4 and 14, and Skip
ahead). Background traffic is kept off Lanacre Avenue and Bristol Avenue from the Heywood Avenue mini-roundabout to
Grahame Park Way, and off Caversham Road on the way back (`HOW_WE_BUILT_IT.md`).

### Route 2: found on the map

- **The lights at The Hyde** are one set with the Grove Park junction 40 m north: turning right, the car passes The
  Hyde's own stop lines on the way out. The whole set is held for the car while the challenge is in hand.
- **Bristol Avenue's link** across Grahame Park Way's central reservation (given two lanes for the dropped second route
  in November, the fix kept since): turning right out of it on to the westbound carriageway, the car's line cut the
  inside corner on to the footway. It is kept 1.5 m wide through the link (a `shift`).
- **The Lanacre Avenue mini-roundabouts.** The evidence names "Lanacre Avenue mini-roundabout" at the middle of the road;
  Lanacre Avenue has three (Montrose Avenue, Heywood Avenue, Quakers Course). The challenge is at Heywood Avenue, the
  nearest to the evidence's point; the car also turns right at the Montrose Avenue one and right at Quakers Course,
  without a challenge.

## Open items

- Which way out tests use today (Caversham Road assumed), and whether Church End is still used.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture screenshotted and checked; then staging and the owner's drive.
- The sources to add to `public/legal/credits.html` (`#route-sources`): drivingtesttips.biz, intensivelessons.co.uk
  and the Mill Hill Driving Test blog.
- Route 2: a first-hand source for Montrose Avenue, Lanacre Avenue and Colindale Avenue as test roads today (the
  evidence's list is about 2010).
