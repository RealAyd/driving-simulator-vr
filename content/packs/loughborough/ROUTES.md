# Loughborough decision routes

Two "Decisions only" practice routes from the Loughborough test centre at the Ark Business Centre, Gordon Road,
Loughborough LE11 1JP, by the station. The address is the evidence file's, checked 15 November 2026 from three
listings and DVSA open data; gov.uk was not reachable. The map's "Loughborough Driving Test Centre" point is on the
service loop at the end of Gordon Road. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/loughborough-evidence.json`, November 2026. Practice routes, not confirmed test routes. How
they were chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**Start and finish.** The route starts on the centre's service loop, facing its way out to Gordon Road, and finishes
on Gordon Road at the way in. Gordon Road meets Station Boulevard (the A6004 between the Meadow Lane lights and the
station) at a plain T junction; the route turns right out of it, towards the station. *To confirm: how examiners
leave and come back. The evidence predates the move to Gordon Road.*

## Route 1: the station, Park Road and Epinal Way (scene `loughborough-route-1`, 8.1 km)

Out of the centre, right on to Station Boulevard, right at the station lights into Nottingham Road, then Queen's Road,
King Street, Leicester Road, Southfield Road and Royland Road. Left at the Park Road mini-roundabout, along Park Road
(pulling up and moving off), right at the Park Road roundabout on to Epinal Way, ahead at the Beacon Road roundabout,
and right at the Forest Road roundabout. Back by Forest Road, Woodgate, Leicester Road, King Street, Queen's Road,
Nottingham Road and Station Boulevard to Gordon Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: end of Gordon Road, right on to Station Boulevard | A orange car coming along Station Boulevard from the station, on the right; then a blue car out of the Meadow Lane lights, from the left | Look right, signal right, give way; look left, give way; look right and left, go |
| 2 | The station lights, right into Nottingham Road | Red; a pedestrian still crossing Station Boulevard in front of the car as it turns green | Mirrors, signal right, slow down, stop; on green, give way until they are across; look into Nottingham Road, go |
| 3 | Park Road mini-roundabout, left into Park Road | A red car coming up Beacon Road from the right, going round into Park Road | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on Park Road, past Charnwood Road | | Choose well past Charnwood Road, mirrors, signal; handbrake, neutral, cancel signal |
| 5 | Move off | A cyclist coming along Park Road from behind, on to Herrick Road | Mirror and blind spot, wait; again, go |
| 6 | Park Road roundabout, right (third exit) on to Epinal Way | A brown car coming round from Epinal Way, on the right, going to Ling Road | Mirrors, signal right, position; look right, give way; look right again, go |
| 7 | Beacon Road roundabout, ahead (second exit) on Epinal Way, 40 mph | A cyclist coming round from Beacon Road, on the right | Interior mirror, no signal; look right, give way; look right again, go |
| 8 | Forest Road roundabout, right (third exit) on to Forest Road | A black car coming round from Forest Road, on the right | Mirrors, signal right, position; look right, give way; look right again, go |

**The mix.** Lights (with a right turn), a mini-roundabout, three large roundabouts, emerging right, and the pull-up
and move-off pair. **Not on this route:**
- emerging left;
- a right turn across oncoming traffic;
- a pedestrian crossing.

Route 2 has all three (below). The three
large roundabouts in a row are deliberate: they are the only known junctions within reach (below). Each is a different
decision:
- right turn, with a car coming round;
- ahead at 40 mph, with a cyclist coming round;
- right turn, with a car just joining from the arm before.

**Overlap** (rule 3): 73% of 8.1 km is on roads the evidence names.
- Named (lengths in km): Epinal Way 0.9, Park Road 0.9, Queen's Road 0.85, Forest Road 0.8, Nottingham Road 0.6,
  Leicester Road 0.6, Southfield Road 0.4, Woodgate 0.35, King Street, and the roundabouts themselves.
- Not named:
  - Station Boulevard (0.9 km), built after the route lists were written;
  - Gordon Road;
  - the A6004 between Queen's Road and King Street (New King Street and Wharncliffe Road on the map, 0.8 km out and
    back);
  - Royland Road.

**3 of 8 challenges at known junctions**, as the checker places them: the Park Road roundabout (6), the Beacon Road
roundabout (7) and the Forest Road roundabout (8, the evidence's "Epinal Way roundabouts"). Every known junction in
the evidence is a roundabout, recorded at the position of a road rather than of the junction. Within a scene that also
holds the centre, only these three can be placed on a roundabout, and the route uses all three.

## Route 1: checker result

`node tools/centres/check_route.mjs loughborough-1` passes:

```
loughborough-1 (Loughborough route 1): 8.1 km
  On confirmed or likely roads: 73%
  1. leave-test-centre   emerging-right        0 m
  2. station-lights      lights+right-turn   440 m (+440)
  3. park-road-mini      mini-roundabout    2680 m (+2240)
  4. park-road-pull-up   pull-up            3235 m (+555)
  5. park-road-move-off  move-off           3300 m (+65)
  6. park-roundabout     roundabout         3605 m (+305)  at Park Road roundabout
  7. beacon-roundabout   roundabout         4050 m (+445)  at Beacon Road roundabout
  8. forest-roundabout   roundabout+lights  4560 m (+510)  at Epinal Way roundabouts
  At known junctions: 3 of 8
```

## Route 1: drive results

`ROUTES=loughborough-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: see `HOW_WE_BUILT_IT.md` section 5.

## Route 1: found on the map

- The centre's service loop (way 4337258) is a service road. It is added to the scene by its id.
- Station Boulevard (A6004) is newer than the route lists: none of them name it.
- No map fixes were needed (no `osm-patches.json`).

## Route 2: Belton Road, Derby Road and Belton Road West (scene `loughborough-route-2`, 5.0 km)

Out of the centre, left on to Station Boulevard, left at the North Road lights into Meadow Lane, right at the Belton
Road lights, Belton Road (pulling up and moving off), right at the Derby Road lights, Derby Road, round the Bishop
Meadow roundabout (with lights) into Bishop Meadow Road, right at its mini-roundabout on to Belton Road West, Belton
Road West Extension, Belton Road over its zebra crossing, Meadow Lane, right at the North Road lights on to Station
Boulevard and right into Gordon Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: end of Gordon Road, left on to Station Boulevard | A white car coming along Station Boulevard from the station, on the right, in the lane joined | Look right, signal left, give way; look right and left, go |
| 2 | Meadow Lane at the Belton Road lights, right into Belton Road | Green; a pedestrian still crossing the start of Belton Road, into the lane the car turns into | Mirrors, signal right, slow down; look right, give way at the line; look into Belton Road again, go |
| 3 | Pull up on Belton Road, short of Stanford Hill | A white van behind | Choose clear of Stanford Hill, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The van coming past, turning into Stanford Hill | Mirrors, wait; mirror and blind spot, go |
| 5 | Belton Road at the Derby Road lights, right on to Derby Road | Green; a silver car coming out of Alan Moss Road, ahead | Mirrors, signal right, position; wait in the junction; look into Derby Road, go |
| 6 | Bishop Meadow Road mini-roundabout, right on to Belton Road West | A green car coming along Belton Road West from the right, turning across into Bishop Meadow Road | Mirrors, signal right; look right, give way; look right and ahead, go |
| 7 | Belton Road zebra crossing by Bottleacre Lane | A pedestrian stepping on from the left | Interior mirror, slow down; stop and give way; look both ways, go |
| 8 | Station Boulevard, right into Gordon Road, back to the test centre | A blue car coming the other way from the station | Mirrors, signal right, position; wait; look into Gordon Road, go |

The mix: lights (twice, both right turns), a mini-roundabout, emerging left, right turns across oncoming traffic, a
zebra, and the pull-up and move-off pair. **No large roundabout and no emerging right on this route**: route 1 has
them. The Bishop Meadow roundabout is on the way, but it is signal-controlled on its ring, so it is driven through,
not used as a challenge (and the mini-roundabout 250 m on would be too close to it).

**Overlap**: 64% of 5.0 km on roads the evidence names (Belton Road 2.0 km, Derby Road 0.9, Meadow Lane 0.3).
Not named: Belton Road West and its Extension (1.0 km), Station Boulevard, Gordon Road; Bishop Meadow Road (0.2 km)
is named by the route lists but not matched to the map in the evidence file. **0 of 8 challenges at known junctions:
NOT MET**, and this route cannot meet it (below).

**The two routes together**: they leave in opposite directions from the end of Gordon Road (route 1 south-east by
the station and the town to the south, route 2 west along Belton Road and Derby Road) and share only Gordon Road and
the Station Boulevard approach to it. 16 different scenarios. The known junctions that suit a scenario and lie within
reach are three, all used by route 1.

**Kerb shift on a road driven both ways.** The pull-up on Belton Road is shifted 0.35 m to the kerb, and Belton Road is
driven out and back. The runner places a route's points at the nearest point on the whole path, so a shifted stop could
snap to the other pass. Here it does not: all six drive tests stop the car at the pull-up as depicted. It is left as it
was (November), to be rechecked once the engine places points along the right pass.

### Route 2: checker

`node tools/centres/check_route.mjs loughborough-2`:

```
loughborough-2 (Loughborough route 2): 5.0 km
  On confirmed or likely roads: 64%
  1. leave-test-centre            emerging-left              0 m
  2. belton-road-lights           lights+right-turn        323 m (+323)
  3. belton-pull-up               pull-up                  641 m (+319)
  4. belton-move-off              move-off                 706 m (+65)
  5. derby-road-lights            lights+right-turn       1451 m (+745)
  6. bishop-meadow-mini           mini-roundabout         2652 m (+1200)
  7. belton-zebra                 crossing                4302 m (+1650)
  8. gordon-road-right            right-turn              4801 m (+499)
  At known junctions: 0 of 8
  Mix: not on this route: roundabout, emerging-right
  NOT MET: 0 of 8 at known junctions (at least 3)
```

The one rule not met is the known junctions, which the area cannot meet for a second route (next).

### Why route 2 cannot reach 3 known junctions

Every known junction in the evidence is a roundabout, recorded at the position of a road rather than of the junction.
Within a scene that also holds the centre, three can be placed on a roundabout (Forest Road, Beacon Road, Park Road,
2.2 to 2.5 km south), and route 1 uses all three; a second route through them would repeat route 1's scenarios. The
named roundabouts to the west ("Warwick Way roundabout", "Derby Road roundabout") are recorded 300 m and more from any
roundabout, so they cannot be matched; the likely ones, Warwick Way Roundabout and Bishop Meadow Roundabout on Derby
Road, are 2 km and 1.8 km west, and Bishop Meadow is signal-controlled on its ring. With better positions in the
evidence file (the junction nodes picked), route 2 could take the Warwick Way roundabout instead of the Bishop Meadow
Road mini-roundabout; that is for the next review.

### Route 2: history and drives

Route 2 was built in November 2026 with route 1 and set aside when the owner chose one route per centre (commit
5a0eaa1 and after); on the owner's decision of 8 December 2026 (two routes per centre) it is restored, with its scene as
it was. Changed on the way back: the Belton Road lights are now one decision at the line (green, the pedestrian still
crossing the mouth of Belton Road) and one after, as the owner's rule of one decision before and one after asks (it had
a red light first, a third stop); the briefing in today's words.

`CENTRE=loughborough ROUTES=loughborough-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: all 6 pass (the
authoring rules, the way clear of parked cars, the right answers without traffic, traffic patterns 4 and 14, and Skip
ahead). Background traffic is kept off the one-way square at the North Road lights going out and, with Meadow Lane,
coming back (`HOW_WE_BUILT_IT.md`).

## Open items

- How examiners leave and come back to Gordon Road.
- The evidence file's roundabout positions: pick the junction nodes, so that "Warwick Way roundabout", "Derby Road
  roundabout" and "Forest Road roundabout" can be matched. Record Station Boulevard if a source written after the move
  names it.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture screenshotted and checked; then staging and the owner's drive.
- Route 2: a source written after the move to Gordon Road for Belton Road and Derby Road.
